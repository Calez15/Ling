/*
 * LING sync — Cloudflare Worker + KV
 *
 * Presence keys:
 *   touch:{userId}   -> timestamp (ms) for a personal auto identity
 *   room:{roomCode}  -> timestamp (ms) shared by everyone in that room
 *   lastTouch / last -> legacy single-user keys, migrated once to a user identity
 *
 * Module keys:
 *   user:{userId}:{module}
 *   room:{roomCode}:{module}
 *
 * Allowed modules:
 *   chat, stickers, wallet, moments, letters, wheel, status
 *
 * Required binding: LING_KV
 * Optional variable: ALLOWED_ORIGIN (default "*")
 *
 * Presence API:
 *   GET  ?userId=...    or ?roomCode=...
 *   PUT  ?userId=...    or ?roomCode=...
 *   body: { "last": 1720000000000 }
 *
 * Module API:
 *   GET  ?module=letters&userId=...       or ?module=letters&roomCode=...
 *   PUT  ?module=letters&userId=...       or ?module=letters&roomCode=...
 *   body: { "data": { ... }, "updatedAt": 1720000000000 }
 *
 * The Worker never lists keys and never returns another identity's value.
 */

const USER_RE = /^[a-z0-9_-]{6,64}$/i;
const ROOM_RE = /^[\p{L}\p{N}_-]{2,32}$/u;
const MODULES = new Set(["chat", "stickers", "wallet", "moments", "letters", "wheel", "status"]);
const PRESENCE_WRITE_LIMIT = 10;
const MODULE_WRITE_LIMIT = 60;
const WRITE_WINDOW_MS = 60 * 1000;
const MODULE_MAX_BYTES = 4 * 1024 * 1024;
const writeBuckets = new Map();

function corsHeaders(env) {
  return {
    "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
    "Access-Control-Allow-Methods": "GET, PUT, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function send(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...headers,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

function readIdentity(url, module) {
  const roomCode = String(url.searchParams.get("roomCode") || "").trim();
  const userId = String(url.searchParams.get("userId") || "").trim();
  const suffix = module ? `:${module}` : "";

  if (roomCode) {
    if (!ROOM_RE.test(roomCode)) {
      return { error: "Invalid roomCode", status: 400 };
    }
    return {
      mode: "room",
      value: roomCode,
      key: `room:${roomCode}${suffix}`
    };
  }

  if (userId) {
    if (!USER_RE.test(userId)) {
      return { error: "Invalid userId", status: 400 };
    }
    return {
      mode: "user",
      value: userId,
      key: module ? `user:${userId}${suffix}` : `touch:${userId}`
    };
  }

  return { error: "Missing userId or roomCode", status: 400 };
}

function canWrite(key, limit) {
  const now = Date.now();
  const previous = (writeBuckets.get(key) || []).filter((time) => now - time < WRITE_WINDOW_MS);
  if (previous.length >= limit) {
    writeBuckets.set(key, previous);
    return false;
  }
  previous.push(now);
  writeBuckets.set(key, previous);
  return true;
}

async function migrateLegacy(env, key) {
  const legacyTouch = Number(await env.LING_KV.get("lastTouch")) || 0;
  const legacyLast = Number(await env.LING_KV.get("last")) || 0;
  const legacy = legacyTouch || legacyLast;
  if (!legacy) return 0;
  await env.LING_KV.put(key, String(legacy));
  await env.LING_KV.delete("lastTouch");
  await env.LING_KV.delete("last");
  return legacy;
}

async function readModule(env, identity, module) {
  const raw = await env.LING_KV.get(identity.key);
  if (!raw) {
    return { module, data: null, updatedAt: 0, mode: identity.mode };
  }
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && parsed.data && typeof parsed.data === "object") {
      return {
        module,
        data: parsed.data,
        updatedAt: Number(parsed.updatedAt) || 0,
        mode: identity.mode
      };
    }
  } catch (error) {
    /* Fall through to a clean empty result. */
  }
  return { module, data: null, updatedAt: 0, mode: identity.mode };
}

export default {
  async fetch(request, env) {
    const headers = corsHeaders(env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (!env || !env.LING_KV) {
      return send({ error: "Missing LING_KV binding" }, 500, headers);
    }

    const url = new URL(request.url);
    const module = String(url.searchParams.get("module") || "").trim();
    if (module && !MODULES.has(module)) {
      return send({ error: "Unknown module" }, 400, headers);
    }

    const identity = readIdentity(url, module);
    if (identity.error) {
      return send({ error: identity.error }, identity.status, headers);
    }

    try {
      if (module) {
        if (request.method === "GET") {
          return send(await readModule(env, identity, module), 200, headers);
        }

        if (request.method === "PUT" || request.method === "POST") {
          let body;
          try {
            body = await request.json();
          } catch (error) {
            return send({ error: "Invalid JSON" }, 400, headers);
          }

          if (!body || !body.data || typeof body.data !== "object" || Array.isArray(body.data)) {
            return send({ error: "Invalid module data" }, 400, headers);
          }

          const updatedAt = Math.floor(Number(body.updatedAt)) || Date.now();
          if (updatedAt < 1577836800000) {
            return send({ error: "updatedAt is too old" }, 400, headers);
          }

          const payload = JSON.stringify({ data: body.data, updatedAt });
          if (new TextEncoder().encode(payload).length > MODULE_MAX_BYTES) {
            return send({ error: "Module data is too large" }, 413, headers);
          }

          const existing = await readModule(env, identity, module);
          if (existing.updatedAt > updatedAt) {
            return send({ ...existing, unchanged: true }, 200, headers);
          }

          if (!canWrite(identity.key, MODULE_WRITE_LIMIT)) {
            return send({ error: "Too many writes", retryAfter: 60 }, 429, headers);
          }

          await env.LING_KV.put(identity.key, payload);
          return send({ module, data: body.data, updatedAt, mode: identity.mode }, 200, headers);
        }

        return send({ error: "Method not allowed" }, 405, headers);
      }

      if (request.method === "GET") {
        const raw = await env.LING_KV.get(identity.key);
        let last = Number(raw) || 0;

        // Migrate the old global single-user timestamp once, into a personal identity.
        if (!last && identity.mode === "user") {
          last = await migrateLegacy(env, identity.key);
        }

        return send({ last, mode: identity.mode }, 200, headers);
      }

      if (request.method === "PUT" || request.method === "POST") {
        let body;
        try {
          body = await request.json();
        } catch (error) {
          return send({ error: "Invalid JSON" }, 400, headers);
        }

        const last = Math.floor(Number(body && body.last));
        const now = Date.now();
        if (!Number.isFinite(last) || last <= 0) {
          return send({ error: "Invalid last" }, 400, headers);
        }
        if (last < 1577836800000) {
          return send({ error: "Timestamp is too old" }, 400, headers);
        }
        if (last > now + 5 * 60 * 1000) {
          return send({ error: "Timestamp is too far in the future" }, 400, headers);
        }

        const existing = Number(await env.LING_KV.get(identity.key)) || 0;
        if (last <= existing) {
          return send({ last: existing, mode: identity.mode, unchanged: true }, 200, headers);
        }

        if (!canWrite(identity.key, PRESENCE_WRITE_LIMIT)) {
          return send({ error: "Too many writes", retryAfter: 60 }, 429, headers);
        }

        await env.LING_KV.put(identity.key, String(last));
        return send({ last, mode: identity.mode }, 200, headers);
      }

      return send({ error: "Method not allowed" }, 405, headers);
    } catch (error) {
      return send({ error: "Server error" }, 500, headers);
    }
  }
};
