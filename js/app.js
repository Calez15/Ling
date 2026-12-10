(function () {
  "use strict";

  const VERSION = 2;
  const STORAGE_KEY = "ling.state.v2";
  const THEME_KEY = "ling.theme";
  const DB_NAME = "ling-room";
  const DB_STORE = "state";
  const DEFAULT_FONT = '"Segoe UI Variable", "Segoe UI", "PingFang SC", "Microsoft YaHei UI", "Noto Sans SC", sans-serif';
  const LEGACY_DEFAULT_FONT = '"Songti SC", "STSong", "SimSun", "Noto Serif SC", serif';
  const PRESENCE_ROOM_RE = /^[\p{L}\p{N}_-]{2,32}$/u;
  const PRESENCE_USER_RE = /^[a-z0-9_-]{6,64}$/i;
  const FAVORITE_SHARE_CHANCE = 5;
  const STICKER_SHARE_CHANCE = 5;
  const PARTNER_PACKET_CHANCE = 3;
  const PARTNER_PACKET_DAILY_LIMIT_CENTS = 2000000;
  const PARTNER_PACKET_MIN_CENTS = 10000;
  const PARTNER_PACKET_NORMAL_MAX_YUAN = 2000;
  const PARTNER_SPECIAL_PACKET_YUAN = [520, 999, 1314, 5200, 9999, 13140];
  const ACTIVE_MESSAGE_SKIP_CHANCE = 50;
  const PARTNER_GIFT_CHANCE = 3;

  const WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
  const MONTHS = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"];
  const MONTH_EN = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const NUMERALS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const svg = (body, viewBox = "0 0 24 24", extra = "") =>
    `<svg viewBox="${viewBox}" fill="none" ${extra}>${body}</svg>`;

  const icons = {
    chevron: svg('<path d="M14.5 5.5 8 12l6.5 6.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>'),
    chevronRight: svg('<path d="m9.5 5.5 6.5 6.5-6.5 6.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>', "0 0 24 24", 'class="settings-row-chevron"'),
    close: svg('<path d="m6.5 6.5 11 11m0-11-11 11" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    dots: svg('<circle cx="5.5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.35" fill="currentColor"/><circle cx="18.5" cy="12" r="1.2" fill="currentColor"/>'),
    plus: svg('<path d="M12 5.5v13M5.5 12h13" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>'),
    trash: svg('<path d="M5.5 7.5h13M9.2 7.5V5.8c0-.7.5-1.3 1.3-1.3h3c.8 0 1.3.6 1.3 1.3v1.7M8 7.5l.7 11c.05.8.7 1.4 1.5 1.4h3.6c.8 0 1.45-.6 1.5-1.4l.7-11" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>'),
    edit: svg('<path d="m14.8 5.2 4 4M6 18l1-4.1L16.7 4.2a1.4 1.4 0 0 1 2 0l1.1 1.1a1.4 1.4 0 0 1 0 2L10.1 17 6 18Z" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>'),
    copy: svg('<rect x="8.5" y="8.5" width="10.2" height="11" rx="2" stroke="currentColor" stroke-width="1.2"/><path d="M15.5 8.5V6.8c0-.9-.7-1.6-1.6-1.6H6.8c-.9 0-1.6.7-1.6 1.6v7.1c0 .9.7 1.6 1.6 1.6h1.7" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    move: svg('<path d="M12 4.5v15M4.5 12h15M12 4.5 9.5 7M12 4.5 14.5 7M12 19.5 9.5 17M12 19.5l2.5-2.5M4.5 12 7 9.5M4.5 12 7 14.5M19.5 12 17 9.5M19.5 12 17 14.5" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>'),
    eyeOff: svg('<path d="M4 4.5 20 20M9.9 5.4A8.6 8.6 0 0 1 12 5c5 0 8.5 4.2 9.5 7-.35.9-1 2.1-2.1 3.2M6.4 7.1C4.6 8.4 3.3 10.2 2.5 12c1 2.8 4.5 7 9.5 7 1.2 0 2.3-.25 3.3-.68M9.9 9.9a3 3 0 0 0 4.2 4.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>'),
    eye: svg('<path d="M2.8 12S6 5.3 12 5.3 21.2 12 21.2 12 18 18.7 12 18.7 2.8 12 2.8 12Z" stroke="currentColor" stroke-width="1.2"/><circle cx="12" cy="12" r="2.8" stroke="currentColor" stroke-width="1.2"/>'),
    lock: svg('<rect x="5.5" y="10.2" width="13" height="9.3" rx="2.4" stroke="currentColor" stroke-width="1.2"/><path d="M8.6 10.2V7.9a3.4 3.4 0 0 1 6.8 0v2.3M12 14.3v2.1" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    card: svg('<rect x="5.5" y="4.5" width="13" height="15" rx="2.2" stroke="currentColor" stroke-width="1.2"/><path d="M8.5 9h7M8.5 12.5h5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    chat: svg('<path d="M4.5 6.5h15A1.5 1.5 0 0 1 21 8v8a1.5 1.5 0 0 1-1.5 1.5h-8.2l-4.3 3v-3H4.5A1.5 1.5 0 0 1 3 16V8a1.5 1.5 0 0 1 1.5-1.5Z" stroke="currentColor" stroke-width="1.2"/><path d="M7.5 10.3h9M7.5 13.4h5.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    people: svg('<circle cx="9.2" cy="9.2" r="3.2" stroke="currentColor" stroke-width="1.2"/><path d="M3.8 18.8c.6-3.1 2.7-4.9 5.4-4.9s4.8 1.8 5.4 4.9M15 6.4a3.2 3.2 0 0 1 0 5.6M17 13.7c1.7.5 2.8 2 3.2 4.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    sun: svg('<circle cx="12" cy="12" r="3.5" stroke="currentColor" stroke-width="1.2"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    moon: svg('<path d="M19.4 14.4A7.8 7.8 0 0 1 9.6 4.6 8.2 8.2 0 1 0 19.4 14.4Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>'),
    auto: svg('<circle cx="12" cy="12" r="7.8" stroke="currentColor" stroke-width="1.2"/><path d="M12 4.2a7.8 7.8 0 0 1 0 15.6Z" fill="currentColor" opacity=".8"/>'),
    sliders: svg('<path d="M4.5 8h15M4.5 12h15M4.5 16h15" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><circle cx="9" cy="8" r="1.8" fill="var(--card)" stroke="currentColor" stroke-width="1.2"/><circle cx="15" cy="12" r="1.8" fill="var(--card)" stroke="currentColor" stroke-width="1.2"/><circle cx="11" cy="16" r="1.8" fill="var(--accent)" stroke="var(--accent)" stroke-width="1.2"/>'),
    palette: svg('<path d="M12 3.2a8.8 8.8 0 1 0 0 17.6c1.3 0 1.8-.8 1.8-1.7 0-.9-.7-1.4-.7-2.3 0-1 .8-1.8 1.9-1.8h1.4A4.6 4.6 0 0 0 21 10.4C20.5 6.2 16.7 3.2 12 3.2Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><circle cx="7.8" cy="9" r=".9" fill="currentColor"/><circle cx="10.4" cy="6.5" r=".9" fill="currentColor"/><circle cx="14.4" cy="6.9" r=".9" fill="currentColor"/>'),
    volume: svg('<path d="M4.5 9.3h3l4-3.3v12l-4-3.3h-3V9.3Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M15 9a4.2 4.2 0 0 1 0 6M17.5 6.8a7.2 7.2 0 0 1 0 10.4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    download: svg('<path d="M12 3.8v10.4M8.2 10.6 12 14.4l3.8-3.8M5 18.7h14" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>'),
    upload: svg('<path d="M12 20.2V9.8M8.2 13.6 12 9.8l3.8 3.8M5 5.3h14" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>'),
    camera: svg('<path d="M4.5 7.5h3l1.2-2h6.6l1.2 2h3A1.5 1.5 0 0 1 21 9v8.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5V9a1.5 1.5 0 0 1 1.5-1.5Z" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.2" stroke="currentColor" stroke-width="1.15"/>'),
    bell: svg('<path d="M6.2 17h11.6l-1.4-2.2V10a4.4 4.4 0 0 0-8.8 0v4.8L6.2 17Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M10 19.3c.3.8 1 1.3 2 1.3s1.7-.5 2-1.3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    spark: svg('<path d="M12 3.5c.5 4.5 2.5 6.5 7 7-4.5.5-6.5 2.5-7 7-.5-4.5-2.5-6.5-7-7 4.5-.5 6.5-2.5 7-7Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>'),
    wave: svg('<path d="M4.5 10.3v3.4M8 7.2v9.6M11.5 4.7v14.6M15 8.1v7.8M18.5 10.5v3" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>'),
    clock: svg('<circle cx="12" cy="12" r="7.2" stroke="currentColor" stroke-width="1.2"/><path d="M12 8.2v4.1l2.8 1.7" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    calendar: svg('<rect x="4.2" y="5.5" width="15.6" height="14" rx="2.4" stroke="currentColor" stroke-width="1.2"/><path d="M7.5 3.8v3.4M16.5 3.8v3.4M4.2 9.4h15.6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><circle cx="12" cy="14.2" r="1.6" fill="currentColor"/>'),
    note: svg('<path d="M6 5.2h9.2a2.4 2.4 0 0 1 2.4 2.4v11.2H8.4A2.4 2.4 0 0 1 6 16.4V5.2Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M9 9h6M9 12.4h6M9 15.8h4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    pin: svg('<path d="m14.6 4.8 4.6 4.6-2.3 2.3.7 3.6-3.4-1-3.1 3.1-1.2-1.2 3.1-3.1-1-3.4 2.6-4.9Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>'),
    play: svg('<path d="m9 7.2 8 4.8-8 4.8V7.2Z" fill="currentColor"/>'),
    pause: svg('<rect x="8" y="6.2" width="3.2" height="11.6" rx="1.2" fill="currentColor"/><rect x="13.8" y="6.2" width="3.2" height="11.6" rx="1.2" fill="currentColor"/>'),
    phone: svg('<path d="M6.8 4.4 8.5 6.1c.5.5.5 1.2.2 1.8l-1 1.6c1.2 2.3 3.1 4.2 5.4 5.4l1.6-1c.6-.4 1.3-.3 1.8.2l1.7 1.7c.6.6.6 1.5.1 2.1l-1.3 1.5c-.7.8-1.7 1.1-2.7.8-4.9-1.6-8.7-5.4-10.3-10.3-.3-1 0-2 .8-2.7l1.5-1.3c.6-.5 1.5-.5 2.1.1Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>'),
    phoneMiss: svg('<path d="M6.8 4.4 8.5 6.1c.5.5.5 1.2.2 1.8l-1 1.6c1.2 2.3 3.1 4.2 5.4 5.4l1.6-1c.6-.4 1.3-.3 1.8.2l1.7 1.7c.6.6.6 1.5.1 2.1l-1.3 1.5c-.7.8-1.7 1.1-2.7.8-4.9-1.6-8.7-5.4-10.3-10.3-.3-1 0-2 .8-2.7l1.5-1.3c.6-.5 1.5-.5 2.1.1Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="m14.5 4.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    mic: svg('<rect x="9.2" y="3.4" width="5.6" height="10.2" rx="2.8" stroke="currentColor" stroke-width="1.2"/><path d="M6.1 11.2a5.9 5.9 0 0 0 11.8 0M12 17.1v3.3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    micOff: svg('<rect x="9.2" y="3.4" width="5.6" height="10.2" rx="2.8" stroke="currentColor" stroke-width="1.2"/><path d="M6.1 11.2a5.9 5.9 0 0 0 11.8 0M12 17.1v3.3M4.5 4.5l15 15" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'),
    expand: svg('<path d="M9 4.5H4.5V9M15 4.5h4.5V9M9 19.5H4.5V15M15 19.5h4.5V15" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>'),
    shrink: svg('<path d="M4.5 9H9V4.5M19.5 9H15V4.5M4.5 15H9v4.5M19.5 15H15v4.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>'),
    check: svg('<path d="m5 12.2 4.2 4.2L19 6.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
    undo: svg('<path d="M8.5 5.8 4.2 10l4.3 4.2M4.6 10h9.2a5.4 5.4 0 0 1 0 10.8h-3.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>'),
    folder: svg('<path d="M3.5 7.2c0-.9.7-1.6 1.6-1.6h4l1.6 1.8h8.2c.9 0 1.6.7 1.6 1.6v8.4c0 .9-.7 1.6-1.6 1.6H5.1c-.9 0-1.6-.7-1.6-1.6V7.2Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>'),
    heart: svg('<path d="M12 20.2S4.4 15.6 4.4 9.9A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.6 2.5c0 5.7-7.6 10.3-7.6 10.3Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>'),
    book: svg('<path d="M5.2 5.5h5.3c.8 0 1.5.7 1.5 1.5v11.5H6.7c-.8 0-1.5-.7-1.5-1.5V5.5ZM26.8 5.5h-5.3c-.8 0-1.5.7-1.5 1.5v11.5h5.3c.8 0 1.5-.7 1.5-1.5V5.5Z" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>')
  };

  const BUILTIN_STICKERS = (() => {
    const faces = [
      { id: "smile", name: "微笑", eyes: '<circle cx="25" cy="30" r="2" fill="#2b2824"/><circle cx="39" cy="30" r="2" fill="#2b2824"/>', mouth: '<path d="M24 39c2.3 4 6 6 8 6s5.7-2 8-6" stroke="#2b2824" stroke-width="1.8" stroke-linecap="round"/>' },
      { id: "laugh", name: "大笑", eyes: '<path d="M21.5 29.5c1.2-2.4 5.3-2.4 6.5 0M36 29.5c1.2-2.4 5.3-2.4 6.5 0" stroke="#2b2824" stroke-width="1.8" stroke-linecap="round"/>', mouth: '<path d="M22.5 37c1.5 6 5.4 9.4 9.5 9.4s8-3.4 9.5-9.4Z" fill="#b95d46" opacity=".28"/><path d="M22.5 37c1.5 6 5.4 9.4 9.5 9.4s8-3.4 9.5-9.4" stroke="#2b2824" stroke-width="1.8" stroke-linejoin="round"/>' },
      { id: "cry", name: "哭", eyes: '<path d="M21.5 28.5c1.6-1.8 5.4-1.8 7 0M35.5 28.5c1.6-1.8 5.4-1.8 7 0" stroke="#2b2824" stroke-width="1.7" stroke-linecap="round"/><path d="M24 33.7c-.8 3.1-.3 6.3 1.4 8.1 1.5 1.6 3.8.4 3.3-1.7-.7-3.2-2.7-5.6-4.7-6.4ZM42 33.7c.8 3.1.3 6.3-1.4 8.1-1.5 1.6-3.8.4-3.3-1.7.7-3.2 2.7-5.6 4.7-6.4Z" fill="#7aa6b8" opacity=".65"/>', mouth: '<path d="M27.5 43c2.8-3 6.2-3 9 0" stroke="#2b2824" stroke-width="1.8" stroke-linecap="round"/>' },
      { id: "angry", name: "生气", eyes: '<path d="m21.5 27.3 6.3 3M42.5 27.3l-6.3 3" stroke="#2b2824" stroke-width="2" stroke-linecap="round"/><circle cx="25" cy="33" r="1.5" fill="#2b2824"/><circle cx="39" cy="33" r="1.5" fill="#2b2824"/>', mouth: '<path d="M26 43c3.7-2.8 8.3-2.8 12 0" stroke="#2b2824" stroke-width="1.8" stroke-linecap="round"/><path d="M18 22c1-2 3-3 5-3M46 22c-1-2-3-3-5-3" stroke="#b95d46" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>' },
      { id: "shy", name: "害羞", eyes: '<path d="M22 31c1.4-1.6 4.6-1.6 6 0M36 31c1.4-1.6 4.6-1.6 6 0" stroke="#2b2824" stroke-width="1.7" stroke-linecap="round"/>', mouth: '<path d="M28.5 40c1.4 1.2 5.6 1.2 7 0" stroke="#2b2824" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="20.6" cy="37.5" rx="3.2" ry="1.8" fill="#b95d46" opacity=".35"/><ellipse cx="43.4" cy="37.5" rx="3.2" ry="1.8" fill="#b95d46" opacity=".35"/>' },
      { id: "think", name: "想一想", eyes: '<circle cx="25" cy="31" r="1.7" fill="#2b2824"/><path d="M36 31h6" stroke="#2b2824" stroke-width="1.8" stroke-linecap="round"/>', mouth: '<path d="M27 42h7" stroke="#2b2824" stroke-width="1.8" stroke-linecap="round"/><path d="M47 19c.5 3.2 1.8 4.5 5 5-3.2.5-4.5 1.8-5 5-.5-3.2-1.8-4.5-5-5 3.2-.5 4.5-1.8 5-5Z" fill="#b95d46" opacity=".75"/>' },
      { id: "wow", name: "惊讶", eyes: '<ellipse cx="25" cy="30.5" rx="2.8" ry="3.4" fill="#fffaf0" stroke="#2b2824" stroke-width="1.4"/><ellipse cx="39" cy="30.5" rx="2.8" ry="3.4" fill="#fffaf0" stroke="#2b2824" stroke-width="1.4"/><circle cx="25" cy="31" r="1.3" fill="#2b2824"/><circle cx="39" cy="31" r="1.3" fill="#2b2824"/>', mouth: '<ellipse cx="32" cy="42" rx="4" ry="5" fill="#b95d46" opacity=".28"/><ellipse cx="32" cy="42" rx="4" ry="5" stroke="#2b2824" stroke-width="1.6"/>' },
      { id: "sleep", name: "困了", eyes: '<path d="M21.5 31h7M36 31h6.5" stroke="#2b2824" stroke-width="1.9" stroke-linecap="round"/>', mouth: '<path d="M28 41c2 2 6 2 8 0" stroke="#2b2824" stroke-width="1.6" stroke-linecap="round"/><path d="M46 18h4l-4 4h4M45 25h3l-3 3h3" stroke="#b95d46" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>' },
      { id: "love", name: "喜欢", eyes: '<path d="M25.5 33.5c-4.6-4.5-8.5 2.8 0 7.4 8.5-4.6 4.6-11.9 0-7.4ZM39 33.5c-4.6-4.5-8.5 2.8 0 7.4 8.5-4.6 4.6-11.9 0-7.4Z" fill="#b95d46" transform="translate(0 -4) scale(.7) translate(9 16)"/>', mouth: '<path d="M27 42c2.5 3 7.5 3 10 0" stroke="#2b2824" stroke-width="1.8" stroke-linecap="round"/>' },
      { id: "blank", name: "无语", eyes: '<circle cx="25" cy="31" r="1.6" fill="#2b2824"/><circle cx="39" cy="31" r="1.6" fill="#2b2824"/>', mouth: '<path d="M27 42h10" stroke="#2b2824" stroke-width="1.8" stroke-linecap="round"/><path d="M43 18h9" stroke="#8b857a" stroke-width="1.4" stroke-linecap="round"/>' },
      { id: "wink", name: "眨眼", eyes: '<path d="M21.5 31c1.4-1.6 4.6-1.6 6 0" stroke="#2b2824" stroke-width="1.8" stroke-linecap="round"/><circle cx="39" cy="30.5" r="1.8" fill="#2b2824"/>', mouth: '<path d="M25 40c2.2 4 6 5.2 8.6 5.2 2.8 0 5.2-1.8 6.4-4.2" stroke="#2b2824" stroke-width="1.8" stroke-linecap="round"/><path d="M31 45c2 .8 4 .6 5.6 0-1.4 3.3-4.4 3.3-5.6 0Z" fill="#b95d46" opacity=".55"/>' },
      { id: "pat", name: "拍拍", eyes: '<path d="M21.5 30c1.4-1.4 4.6-1.4 6 0M36 30c1.4-1.4 4.6-1.4 6 0" stroke="#2b2824" stroke-width="1.7" stroke-linecap="round"/>', mouth: '<path d="M27 39c2.6 2.6 7.4 2.6 10 0" stroke="#2b2824" stroke-width="1.8" stroke-linecap="round"/><path d="M43.5 44c2.7-1.6 5.2-1 6.2.6 1 1.8-.2 3.6-2.2 3.6h-5.2c-2.2 0-3.4-2.1-2-3.8l.9-1.1c.5-.6 1.4-.5 1.8.1Z" fill="#f7f0e2" stroke="#b95d46" stroke-width="1.2"/>' }
    ];
    return faces.map((face) => {
      const body = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
          <rect x="3" y="3" width="58" height="58" rx="18" fill="#f7f0e2" stroke="#2b2824" stroke-width="1.2"/>
          <circle cx="32" cy="34" r="18.5" fill="#fffaf0" stroke="#2b2824" stroke-width="1.25"/>
          <path d="M20 23c4-5 20-5 24 0" stroke="#2b2824" stroke-width="1.15" stroke-linecap="round" opacity=".35"/>
          ${face.eyes}${face.mouth}
          <circle cx="49" cy="13" r="2.2" fill="#b95d46" opacity=".7"/>
        </svg>`;
      const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(body)}`;
      return { id: `builtin_${face.id}`, name: face.name, kind: "builtin", src };
    });
  })();

  const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || 0));
  const rand = (min, max) => Math.random() * (max - min) + min;
  const randInt = (min, max) => Math.floor(rand(Math.ceil(min), Math.floor(max) + 1));
  const uid = (prefix = "") => {
    const raw = window.crypto && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 12)
      : Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    return prefix + raw;
  };
  const escapeHTML = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
  const escapeAttr = escapeHTML;
  const colorToHex = (value, fallback) => {
    const text = String(value || "").trim();
    if (/^#[0-9a-f]{6}$/i.test(text)) return text;
    if (/^#[0-9a-f]{3}$/i.test(text)) {
      return `#${text[1]}${text[1]}${text[2]}${text[2]}${text[3]}${text[3]}`;
    }
    return fallback;
  };
  const deepMerge = (base, patch) => {
    if (!patch || typeof patch !== "object") return base;
    const result = Array.isArray(base) ? base.slice() : Object.assign({}, base);
    Object.keys(patch).forEach((key) => {
      const next = patch[key];
      if (Array.isArray(next)) {
        result[key] = next.slice();
      } else if (next && typeof next === "object") {
        result[key] = deepMerge(base && base[key] && typeof base[key] === "object" ? base[key] : {}, next);
      } else if (next !== undefined) {
        result[key] = next;
      }
    });
    return result;
  };
  const debounce = (fn, wait = 160) => {
    let timer = 0;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  };
  const pick = (list) => list && list.length ? list[randInt(0, list.length - 1)] : null;
  const sample = (list, count) => {
    const copy = list.slice();
    const out = [];
    while (copy.length && out.length < count) {
      out.push(copy.splice(randInt(0, copy.length - 1), 1)[0]);
    }
    return out;
  };
  const shuffle = (list) => {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = randInt(0, i);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const normalizeText = (text) => String(text == null ? "" : text).replace(/\s+/g, " ").trim();
  const dateKey = (date) => {
    const d = new Date(date);
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  };
  // 日历使用补零的本地日期键（YYYY-MM-DD），避免 11-6 与 11-06 混用。
  const calendarKeyOf = (date) => {
    const d = new Date(date);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  };
  const calendarDateOf = (key) => {
    const [year, month, day] = String(key || "").split("-").map(Number);
    return new Date(year, (month || 1) - 1, day || 1, 12, 0, 0, 0);
  };
  const calendarIsKey = (key) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(key || ""))) return false;
    const date = calendarDateOf(key);
    return !Number.isNaN(date.getTime()) && calendarKeyOf(date) === key;
  };
  // 使用 UTC 日期做差，避免夏令时或时区切换导致“差一天”。
  const calendarDiffDays = (fromKey, toKey) => {
    const from = String(fromKey || "").split("-").map(Number);
    const to = String(toKey || "").split("-").map(Number);
    const fromUtc = Date.UTC(from[0], (from[1] || 1) - 1, from[2] || 1);
    const toUtc = Date.UTC(to[0], (to[1] || 1) - 1, to[2] || 1);
    return Math.round((toUtc - fromUtc) / 86400000);
  };
  const calendarAddDays = (key, days) => {
    const date = calendarDateOf(key);
    date.setDate(date.getDate() + Number(days || 0));
    return calendarKeyOf(date);
  };
  const calendarTodayKey = () => calendarKeyOf(new Date());
  const pad2 = (num) => String(num).padStart(2, "0");
  const timeText = (ts) => {
    const d = new Date(ts);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  };
  const dayText = (ts) => {
    const d = new Date(ts);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    if (dateKey(d) === dateKey(today)) return "今天";
    if (dateKey(d) === dateKey(yesterday)) return "昨天";
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  };
  const homeDateText = () => {
    const d = new Date();
    const day = d.getDate();
    let dayLabel = "";
    if (day <= 10) dayLabel = day === 10 ? "十" : NUMERALS[day];
    else if (day < 20) dayLabel = "十" + NUMERALS[day - 10];
    else if (day === 20) dayLabel = "二十";
    else if (day < 30) dayLabel = "二十" + NUMERALS[day - 20];
    else if (day === 30) dayLabel = "三十";
    else dayLabel = "三十" + NUMERALS[day - 30];
    return `${MONTHS[d.getMonth()]}月${dayLabel}日 · ${WEEKDAYS[d.getDay()]}`;
  };

  function chineseNumber(value) {
    const n = Math.max(0, Math.min(99, Math.floor(Number(value) || 0)));
    if (n < 10) return NUMERALS[n];
    if (n === 10) return "十";
    if (n < 20) return `十${NUMERALS[n - 10]}`;
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return `${NUMERALS[tens]}十${ones ? NUMERALS[ones] : ""}`;
  }

  function chineseDate(ts = Date.now()) {
    const d = new Date(ts);
    const year = String(d.getFullYear()).split("").map((char) => char === "0" ? "〇" : NUMERALS[Number(char)] || char).join("");
    return `${year}年${chineseNumber(d.getMonth() + 1)}月${chineseNumber(d.getDate())}日`;
  }

  function moneyText(cents) {
    const value = Math.max(0, Math.round(Number(cents) || 0)) / 100;
    return `¥${value.toFixed(2).replace(/\.00$/, "")}`;
  }

  function walletBalanceCents() {
    return (state.wallet.ledger || []).reduce((sum, entry) => {
      const amount = Math.abs(Math.round(Number(entry.amountCents) || 0));
      return sum + (entry.direction === "out" ? -amount : amount);
    }, 0);
  }

  function addLedgerEntry(source, amountCents, direction, refId, note) {
    const entry = {
      id: uid("wallet_"),
      at: Date.now(),
      amountCents: Math.max(1, Math.round(Number(amountCents) || 0)),
      direction: direction === "out" ? "out" : "in",
      source: String(source || "adjustment"),
      refId: refId || null,
      note: String(note || "")
    };
    state.wallet.ledger.push(entry);
    state.wallet.ledger = state.wallet.ledger.slice(-1200);
    markModule("wallet");
    return entry;
  }

  function walletSourceLabel(source) {
    const labels = {
      initial: "初始余额",
      redpacket_received: "领取红包",
      redpacket_sent: "发出红包",
      transfer_received: "收到转赠",
      transfer_sent: "转赠对方",
      checkin: "签到",
      task: "任务",
      admin: "管理调整",
      refund: "退回",
      shop: "商城购物",
      proxy_pay: "帮对方代付",
      adjustment: "调整"
    };
    return labels[source] || "余额变动";
  }

  function messagePreview(message) {
    if (!message) return "";
    if (message.type === "sticker") return `[表情] ${(message.sticker && message.sticker.name) || ""}`.trim();
    if (message.type === "image") return "[图片]";
    if (message.type === "voice") return `[语音] ${Math.max(1, Math.round(Number(message.voice && message.voice.duration) || 1))}"`;
    if (message.type === "redpacket") {
      const packet = state.redPackets.find((item) => item.id === message.redPacketId);
      return packet ? `[红包] ${packet.blessing || "恭喜发财"}` : "[红包]";
    }
    if (message.type === "transfer") return `[转账] ${moneyText(message.transfer.amountCents)}`;
    if (message.type === "question" && message.question) return `[提问] ${message.question.text}`;
    if (message.type === "weather") {
      const advice = String(message.text || "").trim();
      return `[天气] ${advice || (message.weather && message.weather.city) || ""}`.trim();
    }
    if (message.type === "gift") {
      const gift = message.gift || {};
      const first = gift.items && gift.items[0];
      const total = gift.items && gift.items.length
        ? gift.items.reduce((sum, item) => sum + (Number(item.qty) || 1), 0)
        : 1;
      const prefix = gift.mode === "proxy" ? "[代付]" : "[礼物]";
      return `${prefix} ${(first && first.name) || gift.name || ""}${total > 1 ? ` ×${total}` : ""}`.trim();
    }
    return message.text || "";
  }

  async function compressImageFile(file, maxSize = 1280, targetBytes = 620000) {
    const original = await readFileAsDataURL(file);
    if (!original.startsWith("data:image/")) throw new Error("not-image");
    const image = await loadImageElement(original);
    const attempts = [
      { size: maxSize, quality: 0.84 },
      { size: Math.round(maxSize * 0.82), quality: 0.76 },
      { size: Math.round(maxSize * 0.66), quality: 0.68 },
      { size: Math.round(maxSize * 0.5), quality: 0.58 }
    ];
    let result = "";
    let width = image.width;
    let height = image.height;
    for (const attempt of attempts) {
      const ratio = Math.min(1, attempt.size / Math.max(image.width, image.height));
      width = Math.max(1, Math.round(image.width * ratio));
      height = Math.max(1, Math.round(image.height * ratio));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0, width, height);
      result = canvas.toDataURL("image/webp", attempt.quality);
      if (result.length <= targetBytes) break;
    }
    return { src: result, width, height };
  }

  function createDefaultStatusCards(now = Date.now()) {
    return [
      { id: uid("status_"), text: "在窗边看雨。", createdAt: now - 6 },
      { id: uid("status_"), text: "刚刚泡好一杯茶。", createdAt: now - 5 },
      { id: uid("status_"), text: "正在读一本旧书。", createdAt: now - 4 },
      { id: uid("status_"), text: "有一点困。", createdAt: now - 3 },
      { id: uid("status_"), text: "在想你。", createdAt: now - 2 },
      { id: uid("status_"), text: "安静地听着歌。", createdAt: now - 1 }
    ];
  }

  /* ————— 字卡用途（分组不再混用） ————— */

  const CARD_PURPOSES = {
    chat: "聊天回复",
    pat: "拍一拍",
    mood: "心情",
    motto: "格言",
    status: "实时状态",
    did: "今天做了什么"
  };

  const CARD_PURPOSE_NAMES = {
    pat: "拍一拍",
    mood: "心情",
    motto: "格言",
    status: "状态",
    did: "今天做了什么"
  };

  function cardGroupPurpose(groupId) {
    if (!groupId) return "chat";
    const group = state.cards.groups.find((item) => item.id === groupId);
    return group && CARD_PURPOSES[group.purpose] ? group.purpose : "chat";
  }

  function cardsForPurpose(purpose) {
    const groupIds = new Set(state.cards.groups
      .filter((group) => (CARD_PURPOSES[group.purpose] ? group.purpose : "chat") === purpose)
      .map((group) => group.id));
    const mutedGroups = new Set(state.cards.groups.filter((group) => group.muted).map((group) => group.id));
    return state.cards.items.filter((card) => {
      if (card.muted) return false;
      if (card.groupId && mutedGroups.has(card.groupId)) return false;
      if (!String(card.text || "").trim()) return false;
      if (!card.groupId) return purpose === "chat";
      return groupIds.has(card.groupId);
    });
  }

  function statusCardPool() {
    return cardsForPurpose("status").map((card) => ({
      id: card.id,
      text: card.text,
      createdAt: card.createdAt
    }));
  }

  function patCardPool() {
    return cardsForPurpose("pat");
  }

  function moodCardPool() {
    return cardsForPurpose("mood");
  }

  function didCardPool() {
    return cardsForPurpose("did");
  }

  function mottoCardPool() {
    return cardsForPurpose("motto");
  }

  function ensureCardGroupByPurpose(purpose, name, texts = []) {
    let group = state.cards.groups.find((item) => item.purpose === purpose);
    if (!group) {
      group = { id: uid("group_"), name: name || CARD_PURPOSE_NAMES[purpose] || "分组", muted: false, purpose };
      state.cards.groups.push(group);
    }
    const existing = new Set(state.cards.items
      .filter((card) => card.groupId === group.id)
      .map((card) => normalizeText(card.text)));
    texts.forEach((text, index) => {
      if (!String(text || "").trim() || existing.has(normalizeText(text))) return;
      state.cards.items.push({
        id: uid("card_"),
        groupId: group.id,
        text: String(text).slice(0, 4000),
        muted: false,
        createdAt: Date.now() + index
      });
    });
    return group;
  }

  /* ————— 角色资料（微信号 / 地区 / ID） ————— */

  const REGION_POOLS = [
    ["格陵兰", "冰岛", "京都"],
    ["上海", "杭州", "成都"],
    ["里斯本", "大阪", "清迈"],
    ["柏林", "温哥华", "墨尔本"]
  ];

  function defaultWechatId(name, index = 0) {
    const slug = String(name || "z").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 10) || "z";
    return `${slug}_${String(206 + index * 7).padStart(3, "0")}`;
  }

  function migrateLegacyBrandValue(value) {
    let text = String(value || "").trim();
    if (/^LING-\d{4}$/i.test(text)) text = text.replace(/^LING-/i, "Z-");
    if (/^ling_\d{3}$/i.test(text)) text = text.replace(/^ling_/i, "z_");
    return text;
  }

  function normalizePersonProfile(person, index = 0) {
    if (!person || typeof person !== "object") return person;
    const now = Date.now();
    person.wechatId = migrateLegacyBrandValue(String(person.wechatId || defaultWechatId(person.name, index)).slice(0, 40));
    person.accountId = migrateLegacyBrandValue(String(person.accountId || `Z-${String(index + 1).padStart(4, "0")}`).slice(0, 40));
    const rawRegions = Array.isArray(person.regions)
      ? person.regions
      : String(person.regions || "").split(/[,，、;；\s]+/);
    const regions = rawRegions.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 12);
    const pool = REGION_POOLS[index % REGION_POOLS.length] || REGION_POOLS[0];
    person.regions = regions.length ? regions : pool.slice();
    person.region = String(person.region || "").trim();
    if (!person.regions.includes(person.region)) person.region = person.regions[0];
    person.regionUpdatedAt = Number(person.regionUpdatedAt) || now;
    person.regionNextAt = Number(person.regionNextAt) || (now + randInt(45 * 60000, 150 * 60000));
    person.mood = String(person.mood || "").slice(0, 80);
    person.moodUpdatedAt = Number(person.moodUpdatedAt) || now;
    person.moodNextAt = Number(person.moodNextAt) || 0;
    return person;
  }

  function maybeRotateRoleRegions() {
    const now = Date.now();
    let changed = false;
    const people = [state.profile.partner, ...(state.profile.group.members || [])];
    people.forEach((person) => {
      if (!person || !Array.isArray(person.regions) || person.regions.length < 2) return;
      if (!person.regionNextAt) {
        person.regionNextAt = now + randInt(45 * 60000, 150 * 60000);
        changed = true;
        return;
      }
      if (now < person.regionNextAt) return;
      const alternatives = person.regions.filter((region) => region !== person.region);
      person.region = pick(alternatives.length ? alternatives : person.regions);
      person.regionUpdatedAt = now;
      person.regionNextAt = now + randInt(45 * 60000, 150 * 60000);
      changed = true;
    });
    if (changed) {
      saveState();
      if (currentApp === "profile") renderProfileApp();
      if (currentApp === "roles") renderRoles();
    }
  }

  function maybeRotateMoods() {
    const now = Date.now();
    const pool = moodCardPool();
    if (!pool.length) return;
    let changed = false;
    const people = [
      ...(partnerIsVisible() ? [state.profile.partner] : []),
      ...(state.profile.group.members || [])
    ];
    people.forEach((person) => {
      if (!person) return;
      if (!person.moodNextAt) {
        person.mood = String(person.mood || pick(pool).text).slice(0, 80);
        person.moodUpdatedAt = now;
        person.moodNextAt = now + randInt(30 * 60000, 120 * 60000);
        changed = true;
        return;
      }
      if (now < person.moodNextAt) return;
      const alternatives = pool.filter((card) => card.text !== person.mood);
      person.mood = String(pick(alternatives.length ? alternatives : pool).text).slice(0, 80);
      person.moodUpdatedAt = now;
      person.moodNextAt = now + randInt(30 * 60000, 120 * 60000);
      changed = true;
    });
    if (changed) {
      saveState();
      if (currentApp === "chat") renderChatHead();
      if (currentApp === "profile") renderProfileApp();
    }
  }

  function personById(id) {
    if (id === "user") return state.profile.user;
    if (!id || id === "partner") return state.profile.partner;
    return state.profile.group.members.find((member) => member.id === id) || state.profile.partner;
  }

  function partnerIsVisible(partner = state.profile.partner) {
    if (!partner || typeof partner !== "object") return false;
    return Boolean(String(partner.name || "").trim() || partner.avatar);
  }

  function personProfileLabel(person) {
    return person && person.name ? person.name : "对方";
  }

  function ensurePersonEditable(person, index = 0) {
    normalizePersonProfile(person, index);
    return person;
  }

  /* ————— 商城目录 ————— */

  const SHOP_CATEGORIES = [
    { id: "clothes", label: "衣服", icon: "🧥" },
    { id: "shoes", label: "鞋子", icon: "👟" },
    { id: "bags", label: "包", icon: "👜" },
    { id: "scarf", label: "围巾", icon: "🧣" },
    { id: "hat", label: "帽子", icon: "🧢" },
    { id: "bath", label: "洗漱", icon: "🧴" },
    { id: "jewelry", label: "首饰", icon: "💍" },
    { id: "food", label: "食物", icon: "🍰" },
    { id: "electronics", label: "电子", icon: "🎧" },
    { id: "contraception", label: "计生", icon: "🛡️" },
    { id: "intimacy", label: "情趣", icon: "🌹" }
  ];

  const SHOP_ITEMS = [
    { id: "shop_knit", name: "柔软针织衫", category: "clothes", icon: "🧶", priceCents: 16800 },
    { id: "shop_shirt", name: "白衬衫", category: "clothes", icon: "👔", priceCents: 9900 },
    { id: "shop_coat", name: "长风衣", category: "clothes", icon: "🧥", priceCents: 29900 },
    { id: "shop_canvas", name: "帆布鞋", category: "shoes", icon: "👟", priceCents: 12900 },
    { id: "shop_leather", name: "小皮鞋", category: "shoes", icon: "👞", priceCents: 21900 },
    { id: "shop_tote", name: "帆布托特包", category: "bags", icon: "👜", priceCents: 15900 },
    { id: "shop_handbag", name: "皮质手袋", category: "bags", icon: "👜", priceCents: 39900 },
    { id: "shop_scarf", name: "羊绒围巾", category: "scarf", icon: "🧣", priceCents: 13900 },
    { id: "shop_beanie", name: "针织帽", category: "hat", icon: "🧢", priceCents: 6900 },
    { id: "shop_bodywash", name: "香氛沐浴露", category: "bath", icon: "🧴", priceCents: 5900 },
    { id: "shop_brush", name: "牙刷套装", category: "bath", icon: "🪥", priceCents: 3900 },
    { id: "shop_necklace", name: "银质项链", category: "jewelry", icon: "📿", priceCents: 25900 },
    { id: "shop_pearl_necklace", name: "珍珠项链", category: "jewelry", icon: "🫧", priceCents: 32900 },
    { id: "shop_earring", name: "珍珠耳环", category: "jewelry", icon: "💧", priceCents: 19900 },
    { id: "shop_ring", name: "素银戒指", category: "jewelry", icon: "💍", priceCents: 15900 },
    { id: "shop_ring_stone", name: "月光石戒指", category: "jewelry", icon: "💎", priceCents: 26900 },
    { id: "shop_bracelet", name: "珍珠手链", category: "jewelry", icon: "📿", priceCents: 18900 },
    { id: "shop_bangle", name: "银质手环", category: "jewelry", icon: "🔗", priceCents: 22900 },
    { id: "shop_anklet", name: "细银脚链", category: "jewelry", icon: "⛓️", priceCents: 12900 },
    { id: "shop_cake", name: "草莓蛋糕", category: "food", icon: "🍰", priceCents: 8800 },
    { id: "shop_coffee", name: "手冲咖啡", category: "food", icon: "☕", priceCents: 3200 },
    { id: "shop_chocolate", name: "巧克力", category: "food", icon: "🍫", priceCents: 4500 },
    { id: "shop_earbuds", name: "无线耳机", category: "electronics", icon: "🎧", priceCents: 39900 },
    { id: "shop_lamp", name: "小夜灯", category: "electronics", icon: "💡", priceCents: 7900 },
    { id: "shop_condom", name: "安全套", category: "contraception", icon: "🛡️", priceCents: 3900 },
    { id: "shop_lube", name: "润滑剂", category: "contraception", icon: "🧴", priceCents: 4900 },
    { id: "shop_oil", name: "香薰按摩油", category: "intimacy", icon: "🌹", priceCents: 8900 },
    { id: "shop_mask", name: "丝质眼罩", category: "intimacy", icon: "🎭", priceCents: 5900 }
  ];

  function shopItemById(id) {
    return SHOP_ITEMS.find((item) => item.id === id) || null;
  }

  const GIFT_MODES = ["in", "out", "receipt", "proxy", "intimate"];

  function normalizeQuestionOptions(options) {
    return (Array.isArray(options) ? options : [])
      .map((option, index) => ({
        key: String.fromCharCode(65 + index),
        text: String((option && option.text) || option || "").trim().slice(0, 100)
      }))
      .filter((option) => option.text)
      .slice(0, 8);
  }

  function normalizeQuestionPayload(raw) {
    if (!raw || typeof raw !== "object") return null;
    const text = String(raw.text || "").trim().slice(0, 300);
    const options = normalizeQuestionOptions(raw.options);
    if (!text || options.length < 2) return null;
    const answerKey = options.some((option) => option.key === raw.answerKey) ? String(raw.answerKey) : null;
    const answerOption = answerKey ? options.find((option) => option.key === answerKey) : null;
    return {
      id: raw.id ? String(raw.id).slice(0, 80) : "",
      text,
      options,
      asker: raw.asker === "other" ? "other" : "user",
      status: ["pending", "answered", "declined"].includes(raw.status) ? raw.status : "pending",
      answerKey,
      answerText: answerOption ? answerOption.text : "",
      answerAt: Number(raw.answerAt) || 0,
      answeredAt: Number(raw.answeredAt) || 0
    };
  }

  function normalizeWeatherMessagePayload(raw) {
    if (!raw || typeof raw !== "object") return null;
    return {
      city: String(raw.city || "").slice(0, 60),
      code: Number(raw.code) || 0,
      temp: Number(raw.temp) || 0,
      max: Number(raw.max) || 0,
      min: Number(raw.min) || 0,
      precip: Number(raw.precip) || 0,
      date: String(raw.date || "").slice(0, 10)
    };
  }

  function normalizeGiftPayload(raw) {
    if (!raw || typeof raw !== "object") return null;
    const items = [];
    const byItem = new Map();
    (Array.isArray(raw.items) ? raw.items : []).forEach((entry) => {
      const item = shopItemById(entry && (entry.id || entry.itemId));
      if (!item) return;
      const qty = clamp(Number(entry.qty) || 1, 1, 99);
      if (byItem.has(item.id)) {
        byItem.get(item.id).qty = clamp(byItem.get(item.id).qty + qty, 1, 99);
        return;
      }
      const row = { id: item.id, name: item.name, icon: item.icon, qty };
      byItem.set(item.id, row);
      items.push(row);
    });
    const single = shopItemById(raw.itemId);
    if (!items.length && single) items.push({ id: single.id, name: single.name, icon: single.icon, qty: 1 });
    if (!items.length && !String(raw.name || "").trim()) return null;
    const first = items[0] || null;
    const mode = GIFT_MODES.includes(raw.mode) ? raw.mode : "in";
    return {
      id: raw.id ? String(raw.id).slice(0, 80) : "",
      mode,
      direction: raw.direction === "in" ? "in" : raw.direction === "out" ? "out" : "",
      items,
      itemId: first ? first.id : String(raw.itemId || "").slice(0, 80),
      name: String((first && first.name) || raw.name || "礼物").slice(0, 80),
      icon: String((first && first.icon) || raw.icon || "🎁").slice(0, 8),
      fromName: String(raw.fromName || "").slice(0, 40),
      noteText: String(raw.noteText || "").slice(0, 80),
      status: ["pending", "accepted", "declined", "paid"].includes(raw.status) ? raw.status : "",
      amountCents: Math.max(0, Math.round(Number(raw.amountCents) || 0)),
      orderId: raw.orderId ? String(raw.orderId).slice(0, 80) : null,
      recipient: raw.recipient === "partner" ? "partner" : "user",
      deliverAt: Number(raw.deliverAt) || 0,
      createdAt: Number(raw.createdAt) || 0
    };
  }

  function createDefaultState() {
    const now = Date.now();
    return {
      version: VERSION,
      profile: {
        user: { name: "我", avatar: null, signature: "在自己的房间里，慢慢生活。" },
        partner: {
          name: "",
          avatar: null
        },
        showName: true,
        showAvatar: true,
        group: {
          enabled: false,
          name: "",
          members: []
        }
      },
      settings: {
        theme: "auto",
        fontSize: 16,
        systemFont: DEFAULT_FONT,
        bubbleFont: "",
        fontCSS: "",
        bubbleRadius: 18,
        bubblePreset: "mono",
        bubble: {
          leftBg: "#fbf8f1",
          rightBg: "#191816",
          leftInk: "#191816",
          rightInk: "#f8f5ee",
          radius: 18,
          borderWidth: 1,
          borderColor: "#d9d3c7",
          shadow: true,
          maxWidth: 78,
          leftImage: null,
          rightImage: null,
          leftCSS: "",
          rightCSS: "",
          globalCSS: ""
        },
        chatBackground: {
          type: "none",
          image: null,
          gradientFrom: "#f3f0e9",
          gradientTo: "#ddd5c6",
          gradientAngle: 155,
          solid: "#f3f0e9",
          blur: 0,
          opacity: 92,
          tile: "cover",
          overlay: 0
        },
        fullscreenMode: false,
        focusMode: false,
        bootLock: {
          enabled: false,
          question: "",
          password: ""
        },
        replyMin: 2,
        replyMax: 7,
        readDelay: 2,
        activeEnabled: false,
        activeMin: 20,
        activeMax: 60,
        noReplyEnabled: false,
        noReplyChance: 15,
        cardGlitchEnabled: false,
        cardGlitchChance: 20,
        cardGlitchCount: 2,
        partnerRecallEnabled: false,
        partnerRecallChance: 18,
        quoteEnabled: true,
        combineEnabled: true,
        enterToSend: false,
        combineMin: 2,
        combineMax: 3,
        callIncomingEnabled: false,
        callIncomingChance: 35,
        callIncomingMin: 20,
        callIncomingMax: 60,
        callRingTimeout: 20,
        callRemoteHangup: 12,
        callRingEnabled: true,
        callRingSound: null,
        callRingName: "",
        keepAlive: true,
        themeCSS: "",
        presenceEndpoint: "",
        presenceRoom: "",
        callBackground: {
          preset: "night",
          image: null,
          video: null,
          blur: 0,
          brightness: 100,
          overlay: 35
        },
        typingText: "正在输入",
        showTimestamp: false,
        showRead: true,
        readStyle: "text",
        readText: "已读",
        homeLayout: {
          clock: { x: 4, y: 69 },
          date: { x: 5, y: 84 },
          weather: { x: 62, y: 83 }
        },
        themeBackground: {
          type: "none",
          preset: "orbit",
          image: null,
          transparency: 0,
          blur: 0,
          overlay: 38
        },
        iconGlass: true,
        iconOpacity: 55,
        iconFrost: 16,
        iconCSS: "",
        notifications: false,
        inAppNotify: true,
        besideArrivalNotify: true,
        soundEnabled: true,
        soundRandom: true,
        soundIndex: 0,
        sounds: [],
        background: null
      },
      cards: {
        groups: [
          { id: "group_whisper", name: "呢喃", muted: false, purpose: "chat" },
          { id: "group_daily", name: "日常", muted: false, purpose: "chat" },
          { id: "group_pat", name: "拍一拍", muted: false, purpose: "pat" },
          { id: "group_mood", name: "心情", muted: false, purpose: "mood" },
          { id: "group_motto", name: "格言", muted: false, purpose: "motto" },
          { id: "group_status", name: "状态", muted: false, purpose: "status" },
          { id: "group_did", name: "今天做了什么", muted: false, purpose: "did" }
        ],
        items: [
          { id: "card_seed_1", groupId: "group_whisper", text: "今天也辛苦了。", muted: false, createdAt: now - 9000 },
          { id: "card_seed_2", groupId: "group_whisper", text: "晚风很好，像你说话的样子。", muted: false, createdAt: now - 8800 },
          { id: "card_seed_3", groupId: "group_whisper", text: "再坐一会儿吧，不急着走。", muted: false, createdAt: now - 8600 },
          { id: "card_seed_4", groupId: "group_daily", text: "在忙吗？", muted: false, createdAt: now - 8400 },
          { id: "card_seed_5", groupId: "group_daily", text: "刚刚忽然想到你。", muted: false, createdAt: now - 8200 },
          { id: "card_seed_6", groupId: "group_daily", text: "记得吃饭。", muted: false, createdAt: now - 8000 },
          { id: "card_pat_1", groupId: "group_pat", text: "{actor} 拍了拍 {target}", muted: false, createdAt: now - 7000 },
          { id: "card_pat_2", groupId: "group_pat", text: "{actor} 拍了拍 {target} 的头，说「在呢」", muted: false, createdAt: now - 6800 },
          { id: "card_pat_3", groupId: "group_pat", text: "{actor} 拍了拍 {target} 的肩膀，轻轻的", muted: false, createdAt: now - 6600 },
          { id: "card_pat_4", groupId: "group_pat", text: "{actor} 戳了戳 {target}，把一小块温柔递过去", muted: false, createdAt: now - 6400 },
          { id: "card_mood_1", groupId: "group_mood", text: "心情很好，像晒过太阳。", muted: false, createdAt: now - 6300 },
          { id: "card_mood_2", groupId: "group_mood", text: "有一点想你。", muted: false, createdAt: now - 6200 },
          { id: "card_mood_3", groupId: "group_mood", text: "安静，适合听雨。", muted: false, createdAt: now - 6100 },
          { id: "card_mood_4", groupId: "group_mood", text: "微微困，但还不想睡。", muted: false, createdAt: now - 6000 },
          { id: "card_mood_5", groupId: "group_mood", text: "在等一条消息。", muted: false, createdAt: now - 5900 },
          { id: "card_mood_6", groupId: "group_mood", text: "今天意外地顺。", muted: false, createdAt: now - 5800 },
          { id: "card_motto_1", groupId: "group_motto", text: "光落在你身上，也落在我这里。", muted: false, createdAt: now - 5700 },
          { id: "card_motto_2", groupId: "group_motto", text: "把喜欢的东西放在看得见的地方。", muted: false, createdAt: now - 5600 },
          { id: "card_motto_3", groupId: "group_motto", text: "世界很吵，先听自己。", muted: false, createdAt: now - 5500 },
          { id: "card_motto_4", groupId: "group_motto", text: "安静地喜欢，长久地陪伴。", muted: false, createdAt: now - 5400 },
          { id: "card_status_1", groupId: "group_status", text: "在窗边看雨。", muted: false, createdAt: now - 6000 },
          { id: "card_status_2", groupId: "group_status", text: "刚刚泡好一杯茶。", muted: false, createdAt: now - 5800 },
          { id: "card_status_3", groupId: "group_status", text: "正在读一本旧书。", muted: false, createdAt: now - 5600 },
          { id: "card_status_4", groupId: "group_status", text: "有一点困。", muted: false, createdAt: now - 5400 },
          { id: "card_status_5", groupId: "group_status", text: "在想你。", muted: false, createdAt: now - 5200 },
          { id: "card_status_6", groupId: "group_status", text: "安静地听着歌。", muted: false, createdAt: now - 5000 },
          { id: "card_did_1", groupId: "group_did", text: "在家附近走了很久，买了一杯热咖啡。", muted: false, createdAt: now - 4800 },
          { id: "card_did_2", groupId: "group_did", text: "把房间收拾了一遍，窗台擦得很干净。", muted: false, createdAt: now - 4700 },
          { id: "card_did_3", groupId: "group_did", text: "看了一部旧电影，中途睡着了。", muted: false, createdAt: now - 4600 },
          { id: "card_did_4", groupId: "group_did", text: "去了超市，顺手买了你喜欢的橘子。", muted: false, createdAt: now - 4500 },
          { id: "card_did_5", groupId: "group_did", text: "工作到很晚，回家路上听了会儿歌。", muted: false, createdAt: now - 4400 },
          { id: "card_did_6", groupId: "group_did", text: "洗了床单，阳台上有太阳的味道。", muted: false, createdAt: now - 4300 },
          { id: "card_did_7", groupId: "group_did", text: "给自己煮了面，味道一般。", muted: false, createdAt: now - 4200 },
          { id: "card_did_8", groupId: "group_did", text: "路过花店，站了一会儿。", muted: false, createdAt: now - 4100 },
          { id: "card_did_9", groupId: "group_did", text: "在楼下坐了很久，看人来人往。", muted: false, createdAt: now - 4000 },
          { id: "card_did_10", groupId: "group_did", text: "整理旧照片，翻到一张很久以前的。", muted: false, createdAt: now - 3900 },
          { id: "card_did_11", groupId: "group_did", text: "下午下雨，把窗户关小了一点。", muted: false, createdAt: now - 3800 },
          { id: "card_did_12", groupId: "group_did", text: "去便利店买了牛奶，店员说晚安。", muted: false, createdAt: now - 3700 }
        ],
        sort: "newest",
        purposeSeeded: true,
        purposeVersion: 6
      },
      messages: [],
      calls: [],
      redPackets: [],
      partnerActivity: {
        lastPacketAt: 0,
        lastTransferAt: 0,
        packetDay: "",
        packetDayCents: 0
      },
      stickers: {
        custom: []
      },
      wallet: {
        ledger: [
          {
            id: "wallet_initial",
            at: now,
            amountCents: 200000,
            direction: "in",
            source: "initial",
            refId: null,
            note: "初始余额"
          }
        ]
      },
      moments: [],
      momentsMeta: {
        seededPartner: false,
        lastPartnerAt: 0,
        nextPartnerAt: 0,
        background: ""
      },
      calendar: {
        periods: [],
        todos: [],
        countdowns: [],
        moods: [],
        settings: {
          cycleLength: 28,
          periodLength: 5,
          lastPromptDate: "",
          snoozedUntil: 0
        }
      },
      letters: [],
      letterConfig: {
        replyMinHours: 8,
        replyMaxHours: 10,
        proactiveMinHours: 18,
        proactiveMaxHours: 42,
        proactiveChance: 35,
        nextProactiveAt: 0
      },
      wheelHistory: [],
      chatStaging: {},
      besideLogs: {
        sense: [],
        arrival: []
      },
      control: {
        enabled: false,
        surveillanceEnabled: false,
        characterId: "partner",
        lastReplyAt: 0,
        focusUntil: 0,
        lockPending: false,
        lockStage: "hold",
        lockProgress: 0,
        lockTarget: 4,
        lockAt: 0,
        lastLockAt: 0,
        lastLockCheckAt: 0,
        lastSurveillanceAt: 0,
        events: []
      },
      statusCards: [],
      statusState: {
        current: "",
        cardId: null,
        updatedAt: 0
      },
      moduleUpdatedAt: {
        chat: 0,
        stickers: 0,
        wallet: 0,
        moments: 0,
        letters: 0,
        wheel: 0,
        status: 0
      },
      moduleScope: "",
      weather: {
        city: {
          name: "北京",
          admin1: "北京市",
          admin2: "北京市",
          admin3: "",
          admin4: "",
          country: "中国",
          latitude: 39.9042,
          longitude: 116.4074,
          feature: "PPLC",
          population: 0
        },
        data: null,
        alerts: { date: "", rain: false, haze: false, cooling: false, warming: false },
        updatedAt: 0
      },
      shop: {
        orders: [],
        gifts: [],
        cart: [],
        wishlist: { user: [], partner: [] },
        nextPartnerGiftAt: 0,
        nextPartnerWishAt: 0,
        lifeWear: 2,
        lastPartnerPayAt: 0,
        nextPartnerCabinetAt: 0,
        seeded: false
      },
      warehouse: [],
      partnerCabinet: [],
      music: { tracks: [], currentId: null, playing: false, volume: 0.8 },
      widgets: [],
      notes: { items: [], album: [] },
      phone: { favorites: [], diary: [] },
      questions: { library: [], askChance: 0.05, nextAskAt: 0 },
      homeIconPages: {},
      homePageCount: 4,
      presence: { last: 0, identity: "", firstLoginAt: 0, lastLoginAt: 0, lastLoginDate: "", loginDays: 0, streak: 0, loginLog: [] },
      chatPins: [],
      unread: 0
    };
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== "object") return base;
    const next = deepMerge(base, raw);
    next.version = VERSION;
    next.profile.user = Object.assign({ name: "我", avatar: null, signature: "在自己的房间里，慢慢生活。" }, next.profile.user || {});
    next.profile.partner = Object.assign({ name: "", avatar: null }, next.profile.partner || {});
    next.profile.user.name = String(next.profile.user.name || "我").slice(0, 40);
    next.profile.user.signature = String(next.profile.user.signature || "").slice(0, 60);
    next.profile.user.wechatId = migrateLegacyBrandValue(String(next.profile.user.wechatId || defaultWechatId("z", 0)).slice(0, 40));
    next.profile.user.accountId = migrateLegacyBrandValue(String(next.profile.user.accountId || "Z-0000").slice(0, 40));
    next.profile.user.region = String(next.profile.user.region || "北京").slice(0, 40);
    next.profile.user.regions = Array.isArray(next.profile.user.regions) && next.profile.user.regions.length
      ? next.profile.user.regions.slice(0, 12)
      : [next.profile.user.region, "上海", "杭州"];
    next.profile.user.mood = String(next.profile.user.mood || "心情平静").slice(0, 80);
    next.profile.partner.name = String(next.profile.partner.name || "").slice(0, 40);
    if (partnerIsVisible(next.profile.partner)) normalizePersonProfile(next.profile.partner, 0);
    next.profile.group.name = String(next.profile.group.name || "").slice(0, 40);
    if (next.profile.group.name === "夜航"
      && !next.profile.group.enabled
      && !(Array.isArray(next.profile.group.memberIds) && next.profile.group.memberIds.length)) {
      next.profile.group.name = "";
    }
    next.profile.group.members = Array.isArray(next.profile.group.members) ? next.profile.group.members : [];
    next.profile.group.members = next.profile.group.members
      .filter((member) => member && typeof member === "object")
      .map((member) => ({
        id: member.id || uid("member_"),
        name: String(member.name || "未命名").slice(0, 40),
        avatar: member.avatar || null,
        wechatId: member.wechatId,
        accountId: member.accountId,
        region: member.region,
        regions: member.regions,
        regionUpdatedAt: member.regionUpdatedAt,
        regionNextAt: member.regionNextAt,
        mood: member.mood,
        moodUpdatedAt: member.moodUpdatedAt,
        moodNextAt: member.moodNextAt
      }));
    next.profile.group.members.forEach((member, index) => normalizePersonProfile(member, index + 1));
    // 只迁移仍保持系统初始名称的默认角色，用户改过的名字和头像保持不动。
    if (next.profile.partner.name === "林深") next.profile.partner.name = "角色1";
    const partnerIsDefault = next.profile.partner.name === "角色1";
    if (partnerIsDefault && next.profile.partner.wechatId === "linshen_206") {
      next.profile.partner.wechatId = "role_001";
    }
    const defaultMembers = [
      { id: "member_linshen", names: ["林深", "角色1", "角色2"], wechats: ["linshen_206", "role_001", "role_002"] },
      { id: "member_qinghe", names: ["青禾", "角色2", "角色3"], wechats: ["qinghe_317", "role_002", "role_003"] },
      { id: "member_ache", names: ["阿彻", "角色3", "角色4"], wechats: ["ache_428", "role_003", "role_004"] }
    ];
    const startIndex = partnerIsDefault ? 2 : 1;
    let roleIndex = startIndex;
    defaultMembers.forEach((rule) => {
      const member = next.profile.group.members.find((item) => item.id === rule.id);
      if (!member || !rule.names.includes(member.name)) return;
      member.name = `角色${roleIndex}`;
      if (rule.wechats.includes(member.wechatId)) member.wechatId = `role_00${roleIndex}`;
      roleIndex += 1;
    });
    const memberIdSet = new Set(next.profile.group.members.map((member) => member.id));
    next.profile.group.memberIds = Array.isArray(next.profile.group.memberIds)
      ? next.profile.group.memberIds.map(String).filter((id) => memberIdSet.has(id)).slice(0, 12)
      : [];
    next.settings.theme = ["auto", "light", "dark"].includes(next.settings.theme) ? next.settings.theme : "auto";
    if (!next.settings.systemFont || next.settings.systemFont === LEGACY_DEFAULT_FONT) {
      next.settings.systemFont = DEFAULT_FONT;
    }
    next.settings.readStyle = ["text", "shape"].includes(next.settings.readStyle) ? next.settings.readStyle : "text";
    const homeLayout = next.settings.homeLayout && typeof next.settings.homeLayout === "object" ? next.settings.homeLayout : {};
    const layoutPoint = (value, fallback) => ({
      x: clamp(value && value.x != null ? value.x : fallback.x, 0, 100),
      y: clamp(value && value.y != null ? value.y : fallback.y, 0, 100)
    });
    next.settings.homeLayout = {
      clock: layoutPoint(homeLayout.clock, { x: 4, y: 69 }),
      date: layoutPoint(homeLayout.date, { x: 5, y: 84 }),
      weather: layoutPoint(homeLayout.weather, { x: 62, y: 83 })
    };
    const themeBackground = next.settings.themeBackground && typeof next.settings.themeBackground === "object"
      ? next.settings.themeBackground
      : {};
    next.settings.themeBackground = {
      type: ["none", "preset", "image"].includes(themeBackground.type) ? themeBackground.type : "none",
      preset: ["orbit", "rain", "topography", "silence"].includes(themeBackground.preset) ? themeBackground.preset : "orbit",
      image: typeof themeBackground.image === "string" && themeBackground.image ? themeBackground.image : null,
      transparency: clamp(themeBackground.transparency == null ? 0 : themeBackground.transparency, 0, 85),
      blur: clamp(themeBackground.blur == null ? 0 : themeBackground.blur, 0, 30),
      overlay: clamp(themeBackground.overlay == null ? 38 : themeBackground.overlay, 0, 85)
    };
    next.settings.iconGlass = next.settings.iconGlass !== false;
    next.settings.iconOpacity = clamp(next.settings.iconOpacity == null ? 55 : next.settings.iconOpacity, 0, 95);
    next.settings.iconFrost = clamp(next.settings.iconFrost == null ? 16 : next.settings.iconFrost, 0, 30);
    next.settings.iconCSS = String(next.settings.iconCSS || "").slice(0, 20000);
    next.settings.fontSize = clamp(next.settings.fontSize || 16, 12, 22);
    next.settings.replyMin = clamp(next.settings.replyMin || 2, 1, 120);
    next.settings.replyMax = clamp(next.settings.replyMax || 7, next.settings.replyMin, 180);
    next.settings.readDelay = clamp(next.settings.readDelay || 2, 1, 120);
    next.settings.combineMin = clamp(next.settings.combineMin || 2, 2, 6);
    next.settings.combineMax = clamp(next.settings.combineMax || 3, next.settings.combineMin, 6);
    next.settings.combineEnabled = next.settings.combineEnabled !== false;
    next.settings.enterToSend = next.settings.enterToSend === true;
    delete next.settings.multilineEnabled;
    next.settings.activeMin = clamp(next.settings.activeMin || 20, 1, 1440);
    next.settings.activeMax = clamp(next.settings.activeMax || 60, next.settings.activeMin, 1440);
    next.settings.noReplyChance = clamp(next.settings.noReplyChance || 0, 0, 100);
    next.settings.cardGlitchEnabled = next.settings.cardGlitchEnabled === true;
    next.settings.cardGlitchChance = clamp(next.settings.cardGlitchChance == null ? 20 : next.settings.cardGlitchChance, 0, 100);
    next.settings.cardGlitchCount = clamp(next.settings.cardGlitchCount == null ? 2 : next.settings.cardGlitchCount, 1, 8);
    next.settings.partnerRecallEnabled = next.settings.partnerRecallEnabled === true;
    next.settings.partnerRecallChance = clamp(next.settings.partnerRecallChance == null ? 18 : next.settings.partnerRecallChance, 0, 100);
    next.settings.bubbleRadius = clamp(next.settings.bubbleRadius || 18, 4, 28);
    next.settings.bubblePreset = ["classic", "mono", "card", "plain", "custom"].includes(next.settings.bubblePreset)
      ? next.settings.bubblePreset
      : "mono";
    const bubble = next.settings.bubble || {};
    next.settings.bubble = {
      leftBg: String(bubble.leftBg || "#fbf8f1").slice(0, 80),
      rightBg: String(bubble.rightBg || "#191816").slice(0, 80),
      leftInk: String(bubble.leftInk || "#191816").slice(0, 80),
      rightInk: String(bubble.rightInk || "#f8f5ee").slice(0, 80),
      radius: clamp(bubble.radius == null ? 18 : bubble.radius, 0, 28),
      borderWidth: clamp(bubble.borderWidth == null ? 1 : bubble.borderWidth, 0, 4),
      borderColor: String(bubble.borderColor || "rgba(25,24,22,0.12)").slice(0, 80),
      shadow: bubble.shadow !== false,
      maxWidth: clamp(bubble.maxWidth || 78, 55, 92),
      leftImage: typeof bubble.leftImage === "string" && bubble.leftImage ? bubble.leftImage : null,
      rightImage: typeof bubble.rightImage === "string" && bubble.rightImage ? bubble.rightImage : null,
      leftCSS: String(bubble.leftCSS || "").slice(0, 4000),
      rightCSS: String(bubble.rightCSS || "").slice(0, 4000),
      globalCSS: String(bubble.globalCSS || "").slice(0, 8000)
    };
    const chatBg = next.settings.chatBackground || {};
    next.settings.chatBackground = {
      type: ["none", "image", "gradient", "solid"].includes(chatBg.type) ? chatBg.type : "none",
      image: typeof chatBg.image === "string" && chatBg.image ? chatBg.image : null,
      gradientFrom: String(chatBg.gradientFrom || "#f3f0e9").slice(0, 80),
      gradientTo: String(chatBg.gradientTo || "#ddd5c6").slice(0, 80),
      gradientAngle: clamp(chatBg.gradientAngle == null ? 155 : chatBg.gradientAngle, 0, 360),
      solid: String(chatBg.solid || "#f3f0e9").slice(0, 80),
      blur: clamp(chatBg.blur, 0, 20),
      opacity: clamp(chatBg.opacity == null ? 92 : chatBg.opacity, 10, 100),
      tile: ["cover", "repeat", "repeat-x", "repeat-y"].includes(chatBg.tile) ? chatBg.tile : "cover",
      overlay: clamp(chatBg.overlay, 0, 85)
    };
    if (next.settings.background && next.settings.chatBackground.type === "none") {
      next.settings.chatBackground.type = "image";
      next.settings.chatBackground.image = next.settings.background;
    }
    delete next.settings.background;
    next.settings.fullscreenMode = !!next.settings.fullscreenMode;
    next.settings.focusMode = !!next.settings.focusMode;
    const bootLockRaw = next.settings.bootLock && typeof next.settings.bootLock === "object" ? next.settings.bootLock : {};
    next.settings.bootLock = {
      enabled: !!bootLockRaw.enabled,
      question: String(bootLockRaw.question || "").slice(0, 80),
      password: String(bootLockRaw.password || "").slice(0, 80)
    };
    next.settings.sounds = Array.isArray(next.settings.sounds) ? next.settings.sounds
      .filter((sound) => sound && sound.data)
      .map((sound) => ({ id: sound.id || uid("sound_"), name: String(sound.name || "音效").slice(0, 80), data: sound.data })) : [];
    next.settings.callIncomingChance = clamp(next.settings.callIncomingChance, 0, 100);
    next.settings.callIncomingMin = clamp(next.settings.callIncomingMin || 20, 1, 1440);
    next.settings.callIncomingMax = clamp(next.settings.callIncomingMax || 60, next.settings.callIncomingMin, 1440);
    next.settings.callRingTimeout = clamp(next.settings.callRingTimeout || 20, 5, 120);
    next.settings.callRemoteHangup = clamp(next.settings.callRemoteHangup, 0, 100);
    next.settings.callRingEnabled = next.settings.callRingEnabled !== false;
    next.settings.inAppNotify = next.settings.inAppNotify !== false;
    next.settings.besideArrivalNotify = next.settings.besideArrivalNotify !== false;
    next.settings.callRingSound = typeof next.settings.callRingSound === "string" && next.settings.callRingSound
      ? next.settings.callRingSound
      : null;
    next.settings.callRingName = String(next.settings.callRingName || "").slice(0, 120);
    next.settings.keepAlive = next.settings.keepAlive !== false;
    next.settings.themeCSS = String(next.settings.themeCSS || "").slice(0, 20000);
    next.settings.presenceEndpoint = String(next.settings.presenceEndpoint || "").slice(0, 500);
    next.settings.presenceRoom = String(next.settings.presenceRoom || "").trim().slice(0, 32);
    if (next.settings.presenceRoom && !PRESENCE_ROOM_RE.test(next.settings.presenceRoom)) {
      next.settings.presenceRoom = "";
    }
    const callBg = next.settings.callBackground || {};
    next.settings.callBackground = {
      preset: ["night", "light", "frost", "ink", "dusk", "dune"].includes(callBg.preset) ? callBg.preset : "night",
      image: typeof callBg.image === "string" && callBg.image ? callBg.image : null,
      video: typeof callBg.video === "string" && callBg.video ? callBg.video : null,
      blur: clamp(callBg.blur, 0, 20),
      brightness: clamp(callBg.brightness || 100, 55, 140),
      overlay: clamp(callBg.overlay, 0, 85)
    };
    const rawCardGroups = raw && raw.cards && Array.isArray(raw.cards.groups) ? raw.cards.groups : [];
    const droppedCardGroupIds = new Set(rawCardGroups
      .filter((group) => group && group.purpose === "letter" && group.id)
      .map((group) => group.id));
    next.cards.groups = Array.isArray(next.cards.groups) ? next.cards.groups
      .filter((group) => group && typeof group === "object" && !droppedCardGroupIds.has(group.id))
      .map((group) => ({
        id: group.id || uid("group_"),
        name: String(group.name || "未命名").slice(0, 40),
        muted: !!group.muted,
        purpose: CARD_PURPOSES[group.purpose] ? group.purpose : "chat"
      })) : [];
    next.cards.items = Array.isArray(next.cards.items) ? next.cards.items
      .filter((card) => card && typeof card === "object" && String(card.text || "").trim())
      .filter((card) => !card.groupId || !droppedCardGroupIds.has(card.groupId))
      .map((card) => ({
        id: card.id || uid("card_"),
        groupId: card.groupId || null,
        text: String(card.text).slice(0, 4000),
        muted: !!card.muted,
        createdAt: Number(card.createdAt) || Date.now()
      })) : [];
    const groupIds = new Set(next.cards.groups.map((group) => group.id));
    next.cards.items.forEach((card) => {
      if (card.groupId && !groupIds.has(card.groupId)) card.groupId = null;
    });
    next.cards.sort = ["newest", "oldest", "alpha"].includes(next.cards.sort) ? next.cards.sort : "newest";
    next.cards.purposeSeeded = !!next.cards.purposeSeeded;
    next.cards.purposeVersion = Number(raw.cards && raw.cards.purposeVersion) || 0;
    const memberIds = new Set(next.profile.group.members.map((member) => member.id));
    const messageTypes = ["text", "sticker", "image", "voice", "redpacket", "transfer", "gift", "pat", "system", "question", "weather"];
    next.messages = Array.isArray(next.messages) ? next.messages
      .filter((message) => message && typeof message === "object")
      .map((message) => {
        const type = messageTypes.includes(message.type) ? message.type : "text";
        return {
          id: message.id || uid("msg_"),
          role: type === "pat" || type === "system" ? "system" : message.role === "user" ? "user" : "other",
          type,
          threadId: String(message.threadId || (message.memberId ? "group" : "partner")).slice(0, 80),
          text: String(message.text || "").slice(0, 8000),
          ts: Number(message.ts) || Date.now(),
          memberId: message.memberId && memberIds.has(message.memberId) ? message.memberId : null,
          read: !!message.read,
          updatedAt: Number(message.updatedAt) || Number(message.ts) || Date.now(),
          deletedAt: Number(message.deletedAt) || 0,
          recalledAt: Number(message.recalledAt) || 0,
          recallAt: Number(message.recallAt) || 0,
          quote: message.quote && String(message.quote.text || "").trim()
            ? { text: String(message.quote.text).slice(0, 500), name: String(message.quote.name || "").slice(0, 40) }
            : null,
          image: message.image && typeof message.image.src === "string"
            ? {
                src: message.image.src.slice(0, 1600000),
                width: clamp(message.image.width, 0, 10000),
                height: clamp(message.image.height, 0, 10000)
              }
            : null,
          sticker: message.sticker && typeof message.sticker.src === "string"
            ? {
                id: String(message.sticker.id || "").slice(0, 80),
                kind: message.sticker.kind === "custom" ? "custom" : "builtin",
                name: String(message.sticker.name || "表情").slice(0, 40),
                src: message.sticker.src.slice(0, 1200000)
              }
            : null,
          voice: message.voice && typeof message.voice.src === "string"
            ? {
                src: message.voice.src.slice(0, 2600000),
                duration: clamp(message.voice.duration, 1, 60),
                mime: String(message.voice.mime || "audio/webm").slice(0, 40)
              }
            : null,
          redPacketId: message.redPacketId ? String(message.redPacketId).slice(0, 80) : null,
          transfer: message.transfer && typeof message.transfer === "object"
            ? {
                amountCents: Math.max(0, Math.round(Number(message.transfer.amountCents) || 0)),
                note: String(message.transfer.note || "").slice(0, 80),
                direction: message.transfer.direction === "in" ? "in" : "out"
              }
            : null,
          gift: normalizeGiftPayload(message.gift),
          question: normalizeQuestionPayload(message.question),
          weather: normalizeWeatherMessagePayload(message.weather),
          system: type === "pat"
            ? {
                action: "pat",
                actor: String((message.system && message.system.actor) || "").slice(0, 40),
                target: String((message.system && message.system.target) || "").slice(0, 40)
              }
            : null
        };
      })
      .filter((message) => {
        if (message.deletedAt) return true;
        if (message.type === "text") return !!message.text.trim();
        if (message.type === "sticker") return !!(message.sticker && message.sticker.src);
        if (message.type === "image") return !!(message.image && message.image.src);
        if (message.type === "voice") return !!(message.voice && message.voice.src);
        if (message.type === "redpacket") return !!message.redPacketId;
        if (message.type === "transfer") return !!(message.transfer && message.transfer.amountCents > 0);
        if (message.type === "gift") return !!(message.gift && (message.gift.items.length || message.gift.name));
        if (message.type === "question") return !!message.question;
        if (message.type === "weather") return !!message.weather;
        if (message.type === "pat" || message.type === "system") return !!message.text.trim();
        return false;
      })
      .sort((a, b) => a.ts - b.ts)
      .slice(-1200) : [];
    next.unread = clamp(next.unread || 0, 0, 999);
    const redPacketStatuses = ["unclaimed", "claimed", "expired"];
    next.redPackets = Array.isArray(next.redPackets) ? next.redPackets
      .filter((packet) => packet && Number(packet.amountCents) > 0)
      .map((packet) => ({
        id: packet.id || uid("rp_"),
        messageId: packet.messageId ? String(packet.messageId) : null,
        fromRole: packet.fromRole === "other" ? "other" : "user",
        amountCents: Math.max(1, Math.round(Number(packet.amountCents) || 0)),
        blessing: String(packet.blessing || "恭喜发财").slice(0, 80),
        status: redPacketStatuses.includes(packet.status) ? packet.status : "unclaimed",
        claimedBy: packet.claimedBy === "user" || packet.claimedBy === "other" ? packet.claimedBy : null,
        createdAt: Number(packet.createdAt) || Date.now(),
        claimedAt: Number(packet.claimedAt) || 0,
        updatedAt: Number(packet.updatedAt) || Number(packet.createdAt) || Date.now(),
        deletedAt: Number(packet.deletedAt) || 0
      }))
      .slice(-300) : [];
    const legacyWelcomePackets = next.redPackets.filter((packet) =>
      packet.status === "unclaimed"
      && packet.fromRole === "other"
      && packet.amountCents === 8888
      && packet.blessing === "初次见面，一点心意。"
      && packet.createdAt < Date.parse("2026-12-01T00:00:00+08:00")
    );
    if (legacyWelcomePackets.length) {
      const packetIds = new Set(legacyWelcomePackets.map((packet) => packet.id));
      const messageIds = new Set(legacyWelcomePackets.map((packet) => packet.messageId).filter(Boolean));
      next.redPackets = next.redPackets.filter((packet) => !packetIds.has(packet.id));
      next.messages = next.messages.filter((message) =>
        !messageIds.has(message.id) && !packetIds.has(message.redPacketId)
      );
    }
    if (next.settings && "welcomePacketPurged" in next.settings) {
      delete next.settings.welcomePacketPurged;
    }
    const partnerActivity = next.partnerActivity || {};
    const packetDay = String(partnerActivity.packetDay || "");
    next.partnerActivity = {
      lastPacketAt: Number(partnerActivity.lastPacketAt) || 0,
      lastTransferAt: Number(partnerActivity.lastTransferAt) || 0,
      packetDay: /^\d{4}-\d{2}-\d{2}$/.test(packetDay) ? packetDay : "",
      packetDayCents: clamp(Number(partnerActivity.packetDayCents) || 0, 0, PARTNER_PACKET_DAILY_LIMIT_CENTS)
    };
    if (!next.stickers || typeof next.stickers !== "object" || Array.isArray(next.stickers)) {
      next.stickers = { custom: [] };
    }
    next.stickers.custom = Array.isArray(next.stickers.custom) ? next.stickers.custom
      .filter((sticker) => sticker && typeof sticker.src === "string" && sticker.src.startsWith("data:image/"))
      .map((sticker) => ({
        id: sticker.id || uid("sticker_"),
        name: String(sticker.name || "自定义表情").slice(0, 40),
        src: sticker.src.slice(0, 900000),
        createdAt: Number(sticker.createdAt) || Date.now()
      }))
      .slice(-80) : [];
    const ledgerSeen = new Set();
    if (!next.wallet || typeof next.wallet !== "object" || Array.isArray(next.wallet)) {
      next.wallet = { ledger: [] };
    }
    next.wallet.ledger = Array.isArray(next.wallet.ledger) ? next.wallet.ledger
      .filter((entry) => entry && Math.abs(Number(entry.amountCents)) > 0)
      .map((entry) => {
        let id = entry.id || uid("wallet_");
        if (ledgerSeen.has(id)) id = uid("wallet_");
        ledgerSeen.add(id);
        return {
          id,
          at: Number(entry.at) || Date.now(),
          amountCents: Math.abs(Math.round(Number(entry.amountCents) || 0)),
          direction: entry.direction === "out" ? "out" : "in",
          source: String(entry.source || "adjustment").slice(0, 40),
          refId: entry.refId ? String(entry.refId).slice(0, 80) : null,
          note: String(entry.note || "").slice(0, 120)
        };
      })
      .sort((a, b) => a.at - b.at)
      .slice(-1200) : [];
    next.moments = Array.isArray(next.moments) ? next.moments
      .filter((post) => post && typeof post === "object")
      .map((post) => {
        const cardText = String((post.cardSnapshot && post.cardSnapshot.text) || "").trim();
        const images = Array.isArray(post.images) ? post.images
          .filter((image) => image && typeof image.src === "string" && image.src.startsWith("data:image/"))
          .slice(0, 9)
          .map((image) => ({
            src: image.src.slice(0, 1600000),
            width: clamp(image.width, 0, 10000),
            height: clamp(image.height, 0, 10000)
          })) : [];
        return {
          id: post.id || uid("moment_"),
          author: post.author === "other" ? "other" : "user",
          text: String(post.text || post.note || "").slice(0, 6000),
          images,
          cardSnapshot: cardText ? {
            cardId: String((post.cardSnapshot && post.cardSnapshot.cardId) || "").slice(0, 80),
            text: cardText.slice(0, 4000),
            groupName: String((post.cardSnapshot && post.cardSnapshot.groupName) || "").slice(0, 40)
          } : null,
          createdAt: Number(post.createdAt) || Date.now(),
          updatedAt: Number(post.updatedAt) || Number(post.createdAt) || Date.now(),
          deletedAt: Number(post.deletedAt) || 0,
          partnerReactAt: Number(post.partnerReactAt) || 0,
          partnerReactedAt: Number(post.partnerReactedAt) || 0,
          partnerCommentAt: Number(post.partnerCommentAt) || 0,
          partnerCommentedAt: Number(post.partnerCommentedAt) || 0,
          likeList: Array.isArray(post.likes) ? post.likes
            .filter((like) => like && (like.byId || like.byName))
            .map((like) => ({
              id: like.id || uid("like_"),
              byId: String(like.byId || "self").slice(0, 80),
              byName: String(like.byName || "我").slice(0, 40),
              at: Number(like.at) || Date.now()
            })) : [],
          comments: Array.isArray(post.comments) ? post.comments
            .filter((comment) => comment && comment.type)
            .map((comment) => ({
              id: comment.id || uid("comment_"),
              byId: String(comment.byId || "self").slice(0, 80),
              byName: String(comment.byName || "我").slice(0, 40),
              at: Number(comment.at) || Date.now(),
              type: ["text", "image", "sticker"].includes(comment.type) ? comment.type : "text",
              text: String(comment.text || "").slice(0, 1200),
              replyTo: String(comment.replyTo || "").slice(0, 80),
              replyToName: String(comment.replyToName || "").slice(0, 40),
              replyAt: Number(comment.replyAt) || 0,
              repliedAt: Number(comment.repliedAt) || 0,
              image: comment.image && typeof comment.image.src === "string"
                ? {
                    src: comment.image.src.slice(0, 900000),
                    width: clamp(comment.image.width, 0, 10000),
                    height: clamp(comment.image.height, 0, 10000)
                  }
                : null,
              sticker: comment.sticker && typeof comment.sticker.src === "string"
                ? {
                    id: String(comment.sticker.id || "").slice(0, 80),
                    kind: comment.sticker.kind === "custom" ? "custom" : "builtin",
                    name: String(comment.sticker.name || "表情").slice(0, 40),
                    src: comment.sticker.src.slice(0, 1200000)
                  }
                : null
            }))
            .filter((comment) => {
              if (comment.type === "text") return !!comment.text.trim();
              if (comment.type === "image") return !!(comment.image && comment.image.src);
              return !!(comment.sticker && comment.sticker.src);
            }) : []
        };
      })
      .filter((post) => post.text.trim() || post.cardSnapshot || post.images.length)
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 400) : [];
    const momentsMeta = next.momentsMeta && typeof next.momentsMeta === "object" ? next.momentsMeta : {};
    next.momentsMeta = {
      seededPartner: !!momentsMeta.seededPartner,
      lastPartnerAt: Number(momentsMeta.lastPartnerAt) || 0,
      nextPartnerAt: Number(momentsMeta.nextPartnerAt) || 0,
      background: typeof momentsMeta.background === "string" && momentsMeta.background.startsWith("data:image/")
        ? momentsMeta.background.slice(0, 3000000)
        : ""
    };
    const calendarRaw = next.calendar && typeof next.calendar === "object" ? next.calendar : {};
    const calendarSettingsRaw = calendarRaw.settings && typeof calendarRaw.settings === "object" ? calendarRaw.settings : {};
    // 经期记录只保留合法的本地日期；结束日期必须不早于开始日期。
    const periodMap = new Map();
    (Array.isArray(calendarRaw.periods) ? calendarRaw.periods : []).forEach((period) => {
      if (!period || !calendarIsKey(period.start)) return;
      const start = String(period.start);
      const end = calendarIsKey(period.end) && String(period.end) >= start ? String(period.end) : null;
      const item = {
        id: period.id || uid("period_"),
        start,
        end,
        createdAt: Number(period.createdAt) || Date.now(),
        updatedAt: Number(period.updatedAt) || Number(period.createdAt) || Date.now(),
        deletedAt: Number(period.deletedAt) || 0
      };
      const existing = periodMap.get(start);
      if (!existing || existing.updatedAt <= item.updatedAt) periodMap.set(start, item);
    });
    next.calendar = {
      periods: Array.from(periodMap.values())
        .filter((period) => !period.deletedAt)
        .sort((a, b) => a.start.localeCompare(b.start))
        .slice(-200),
      todos: (Array.isArray(calendarRaw.todos) ? calendarRaw.todos : [])
        .filter((todo) => todo && calendarIsKey(todo.date) && String(todo.text || "").trim())
        .map((todo) => ({
          id: todo.id || uid("todo_"),
          date: String(todo.date),
          text: String(todo.text).trim().slice(0, 200),
          priority: ["high", "normal", "low"].includes(todo.priority) ? todo.priority : "normal",
          done: !!todo.done,
          createdAt: Number(todo.createdAt) || Date.now(),
          updatedAt: Number(todo.updatedAt) || Number(todo.createdAt) || Date.now(),
          deletedAt: Number(todo.deletedAt) || 0
        }))
        .filter((todo) => !todo.deletedAt)
        .slice(-2000),
      countdowns: (Array.isArray(calendarRaw.countdowns) ? calendarRaw.countdowns : [])
        .filter((item) => item && calendarIsKey(item.date) && String(item.title || "").trim())
        .map((item) => ({
          id: item.id || uid("countdown_"),
          date: String(item.date),
          title: String(item.title).trim().slice(0, 60),
          createdAt: Number(item.createdAt) || Date.now(),
          updatedAt: Number(item.updatedAt) || Number(item.createdAt) || Date.now(),
          deletedAt: Number(item.deletedAt) || 0
        }))
        .filter((item) => !item.deletedAt)
        .slice(-500),
      moods: (() => {
        const moodMap = new Map();
        (Array.isArray(calendarRaw.moods) ? calendarRaw.moods : []).forEach((item) => {
          if (!item || !calendarIsKey(item.date)) return;
          const mood = ["happy", "calm", "tired", "low", "angry", "love"].includes(item.mood) ? item.mood : "";
          if (!mood) return;
          const entry = {
            id: item.id || uid("mood_"),
            date: String(item.date),
            mood,
            note: String(item.note || "").trim().slice(0, 160),
            createdAt: Number(item.createdAt) || Date.now(),
            updatedAt: Number(item.updatedAt) || Number(item.createdAt) || Date.now()
          };
          const existing = moodMap.get(entry.date);
          if (!existing || existing.updatedAt <= entry.updatedAt) moodMap.set(entry.date, entry);
        });
        return Array.from(moodMap.values()).sort((a, b) => a.date.localeCompare(b.date)).slice(-1000);
      })(),
      settings: {
        cycleLength: clamp(calendarSettingsRaw.cycleLength || 28, 20, 45),
        periodLength: clamp(calendarSettingsRaw.periodLength || 5, 2, 12),
        lastPromptDate: calendarIsKey(calendarSettingsRaw.lastPromptDate) ? String(calendarSettingsRaw.lastPromptDate) : "",
        snoozedUntil: Number(calendarSettingsRaw.snoozedUntil) || 0
      }
    };
    if (!next.letterConfig || typeof next.letterConfig !== "object" || Array.isArray(next.letterConfig)) {
      next.letterConfig = {};
    }
    next.letterConfig = {
      replyMinHours: clamp(next.letterConfig.replyMinHours || 8, 1, 720),
      replyMaxHours: clamp(next.letterConfig.replyMaxHours || 10, next.letterConfig.replyMinHours || 8, 720),
      proactiveMinHours: clamp(next.letterConfig.proactiveMinHours || 18, 1, 720),
      proactiveMaxHours: clamp(next.letterConfig.proactiveMaxHours || 42, next.letterConfig.proactiveMinHours || 18, 720),
      proactiveChance: clamp(next.letterConfig.proactiveChance == null ? 35 : next.letterConfig.proactiveChance, 0, 100),
      nextProactiveAt: Number(next.letterConfig.nextProactiveAt) || 0
    };
    const letterStatuses = ["scheduled", "delivered", "read", "waiting_cards"];
    next.letters = Array.isArray(next.letters) ? next.letters
      .filter((letter) => letter && (letter.direction === "outgoing" || letter.direction === "incoming"))
      .map((letter) => ({
        id: letter.id || uid("letter_"),
        direction: letter.direction === "outgoing" ? "outgoing" : "incoming",
        fromName: String(letter.fromName || "对方").slice(0, 40),
        toName: String(letter.toName || "我").slice(0, 40),
        body: String(letter.body || "").slice(0, 12000),
        signature: String(letter.signature || "").slice(0, 80),
        dateText: String(letter.dateText || "").slice(0, 80),
        createdAt: Number(letter.createdAt) || Date.now(),
        deliverAt: Number(letter.deliverAt) || Number(letter.createdAt) || Date.now(),
        deliveredAt: Number(letter.deliveredAt) || 0,
        status: letterStatuses.includes(letter.status) ? letter.status : "scheduled",
        replyToId: letter.replyToId ? String(letter.replyToId).slice(0, 80) : null,
        cardIds: Array.isArray(letter.cardIds) ? letter.cardIds.map((id) => String(id).slice(0, 80)).slice(0, 12) : [],
        readAt: Number(letter.readAt) || 0,
        updatedAt: Number(letter.updatedAt) || Number(letter.createdAt) || Date.now(),
        deletedAt: Number(letter.deletedAt) || 0
      }))
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 500) : [];
    next.wheelHistory = Array.isArray(next.wheelHistory) ? next.wheelHistory
      .filter((item) => item && (item.result === "yes" || item.result === "no"))
      .map((item) => ({
        id: item.id || uid("wheel_"),
        question: String(item.question || "").slice(0, 200),
        result: item.result,
        at: Number(item.at) || Date.now()
      }))
      .slice(-60) : [];
    const stagingTypes = ["text", "image", "sticker", "voice"];
    const stagingSource = next.chatStaging && typeof next.chatStaging === "object" && !Array.isArray(next.chatStaging) ? next.chatStaging : {};
    next.chatStaging = {};
    Object.keys(stagingSource).forEach((threadId) => {
      const list = Array.isArray(stagingSource[threadId]) ? stagingSource[threadId] : [];
      const cleaned = list.filter((item) => {
        const partial = item && item.partial;
        if (!partial || !stagingTypes.includes(partial.type)) return false;
        if (partial.type === "text") return !!String(partial.text || "").trim();
        if (partial.type === "image") return !!(partial.image && partial.image.src);
        if (partial.type === "sticker") return !!(partial.sticker && partial.sticker.src);
        if (partial.type === "voice") return !!(partial.voice && partial.voice.src);
        return false;
      }).map((item) => {
        const partial = item.partial;
        return {
          id: item.id || uid("stage_"),
          at: Number(item.at) || Date.now(),
          partial: {
            role: "user",
            type: partial.type,
            text: String(partial.text || "").slice(0, 8000),
            image: partial.image && typeof partial.image.src === "string"
              ? {
                  src: partial.image.src.slice(0, 1600000),
                  width: clamp(partial.image.width, 0, 10000),
                  height: clamp(partial.image.height, 0, 10000)
                }
              : null,
            sticker: partial.sticker && typeof partial.sticker.src === "string"
              ? {
                  id: String(partial.sticker.id || "").slice(0, 80),
                  kind: partial.sticker.kind === "custom" ? "custom" : "builtin",
                  name: String(partial.sticker.name || "表情").slice(0, 40),
                  src: partial.sticker.src.slice(0, 1200000)
                }
              : null,
            voice: partial.voice && typeof partial.voice.src === "string"
              ? {
                  src: partial.voice.src.slice(0, 2600000),
                  duration: clamp(partial.voice.duration, 1, 60),
                  mime: String(partial.voice.mime || "audio/webm").slice(0, 40)
                }
              : null,
            quote: partial.quote && String(partial.quote.text || "").trim()
              ? { text: String(partial.quote.text).slice(0, 500), name: String(partial.quote.name || "").slice(0, 40) }
              : null
          }
        };
      }).slice(-30);
      if (cleaned.length) next.chatStaging[String(threadId).slice(0, 80)] = cleaned;
    });
    const besideLogs = next.besideLogs && typeof next.besideLogs === "object" ? next.besideLogs : {};
    const normalizeBesideLog = (list, arrival) => Array.isArray(list) ? list
      .filter((item) => item && typeof item === "object")
      .map((item) => ({
        id: item.id || uid(arrival ? "arrival_" : "sense_"),
        at: Number(item.at) || Date.now(),
        emotion: String(item.emotion || "").slice(0, 40),
        strength: clamp(Number(item.strength) || 0, 0, 100),
        distance: clamp(Number(item.distance) || 0, 0, 100),
        angle: clamp(Number(item.angle) || 0, 0, 360),
        direction: String(item.direction || "").slice(0, 20),
        conclusion: String(item.conclusion || "").slice(0, 120),
        result: item.result === "yes" || arrival ? "yes" : "no",
        source: item.source === "global" ? "global" : "app"
      }))
      .sort((a, b) => b.at - a.at)
      .slice(0, 200) : [];
    next.besideLogs = {
      sense: normalizeBesideLog(besideLogs.sense, false),
      arrival: normalizeBesideLog(besideLogs.arrival, true)
    };
    const control = next.control && typeof next.control === "object" ? next.control : {};
    const controlEvents = Array.isArray(control.events) ? control.events
      .filter((item) => item && typeof item === "object")
      .map((item) => ({
        id: item.id || uid("control_"),
        at: Number(item.at) || Date.now(),
        type: ["lock", "surveillance_delete", "dnd"].includes(item.type) ? item.type : "event",
        text: String(item.text || "").slice(0, 300)
      }))
      .sort((a, b) => b.at - a.at)
      .slice(0, 50) : [];
    next.control = {
      enabled: !!control.enabled,
      surveillanceEnabled: !!control.surveillanceEnabled,
      characterId: String(control.characterId || "partner").slice(0, 80),
      lastReplyAt: Number(control.lastReplyAt) || 0,
      focusUntil: Number(control.focusUntil) || 0,
      lockPending: !!control.lockPending,
      lockStage: ["hold", "message", "dnd"].includes(control.lockStage) ? control.lockStage : "hold",
      lockProgress: clamp(Number(control.lockProgress) || 0, 0, 10),
      lockTarget: Number(control.lockTarget) === 5 ? 5 : 4,
      lockAt: Number(control.lockAt) || 0,
      lastLockAt: Number(control.lastLockAt) || 0,
      lastLockCheckAt: Number(control.lastLockCheckAt) || 0,
      lastSurveillanceAt: Number(control.lastSurveillanceAt) || 0,
      events: controlEvents
    };
    const legacyStatusCards = Array.isArray(next.statusCards) ? next.statusCards
      .filter((card) => card && String(card.text || "").trim())
      .map((card) => ({
        id: card.id || uid("status_"),
        text: String(card.text).slice(0, 120),
        createdAt: Number(card.createdAt) || Date.now()
      }))
      .slice(-200) : [];
    next.statusCards = [];

    const groupByPurpose = (purpose) => next.cards.groups.find((group) => group.purpose === purpose) || null;
    if (legacyStatusCards.length) {
      let statusGroup = groupByPurpose("status");
      if (!statusGroup) {
        statusGroup = { id: uid("group_"), name: "状态", muted: false, purpose: "status" };
        next.cards.groups.push(statusGroup);
      }
      const knownIds = new Set(next.cards.items.map((card) => card.id));
      legacyStatusCards.forEach((card) => {
        if (knownIds.has(card.id)) return;
        next.cards.items.push({ id: card.id, groupId: statusGroup.id, text: card.text, muted: false, createdAt: card.createdAt });
        knownIds.add(card.id);
      });
    }

    if (next.cards.purposeVersion < 5) {
      const seedGroup = (purpose, name, texts) => {
        let group = groupByPurpose(purpose);
        if (!group) {
          group = { id: uid("group_"), name, muted: false, purpose };
          next.cards.groups.push(group);
        }
        const known = new Set(next.cards.items
          .filter((card) => card.groupId === group.id)
          .map((card) => normalizeText(card.text)));
        texts.forEach((text, index) => {
          if (known.has(normalizeText(text))) return;
          next.cards.items.push({
            id: uid("card_"),
            groupId: group.id,
            text,
            muted: false,
            createdAt: Date.now() + index
          });
          known.add(normalizeText(text));
        });
      };
      seedGroup("pat", "拍一拍", [
        "{actor} 拍了拍 {target}",
        "{actor} 拍了拍 {target} 的头，说「在呢」",
        "{actor} 拍了拍 {target} 的肩膀，轻轻的",
        "{actor} 戳了戳 {target}，把一小块温柔递过去"
      ]);
      seedGroup("mood", "心情", [
        "心情很好，像晒过太阳。",
        "有一点想你。",
        "安静，适合听雨。",
        "微微困，但还不想睡。",
        "在等一条消息。",
        "今天意外地顺。"
      ]);
      seedGroup("motto", "格言", [
        "光落在你身上，也落在我这里。",
        "把喜欢的东西放在看得见的地方。",
        "世界很吵，先听自己。",
        "安静地喜欢，长久地陪伴。"
      ]);
      if (!groupByPurpose("status")) {
        seedGroup("status", "状态", [
          "在窗边看雨。",
          "刚刚泡好一杯茶。",
          "正在读一本旧书。",
          "有一点困。",
          "在想你。",
          "安静地听着歌。"
        ]);
      }
      next.cards.purposeSeeded = true;
      next.cards.purposeVersion = 5;
    }

    if (next.cards.purposeVersion < 6) {
      let didGroup = groupByPurpose("did");
      if (!didGroup) {
        didGroup = { id: uid("group_"), name: "今天做了什么", muted: false, purpose: "did" };
        next.cards.groups.push(didGroup);
      }
      const didTexts = [
        "在家附近走了很久，买了一杯热咖啡。",
        "把房间收拾了一遍，窗台擦得很干净。",
        "看了一部旧电影，中途睡着了。",
        "去了超市，顺手买了你喜欢的橘子。",
        "工作到很晚，回家路上听了会儿歌。",
        "洗了床单，阳台上有太阳的味道。",
        "给自己煮了面，味道一般。",
        "路过花店，站了一会儿。",
        "在楼下坐了很久，看人来人往。",
        "整理旧照片，翻到一张很久以前的。",
        "下午下雨，把窗户关小了一点。",
        "去便利店买了牛奶，店员说晚安。"
      ];
      const didKnown = new Set(next.cards.items
        .filter((card) => card.groupId === didGroup.id)
        .map((card) => normalizeText(card.text)));
      didTexts.forEach((text, index) => {
        if (didKnown.has(normalizeText(text))) return;
        next.cards.items.push({
          id: uid("card_"),
          groupId: didGroup.id,
          text,
          muted: false,
          createdAt: Date.now() + index
        });
      });
      next.cards.purposeVersion = 6;
    }

    const statusGroupIds = new Set(next.cards.groups
      .filter((group) => group.purpose === "status")
      .map((group) => group.id));
    const statusPool = next.cards.items.filter((card) => card.groupId && statusGroupIds.has(card.groupId));
    const statusState = next.statusState || {};
    const statusCardId = statusState.cardId && statusPool.some((card) => card.id === statusState.cardId)
      ? statusState.cardId
      : null;
    next.statusState = {
      current: String(statusState.current || "").slice(0, 120),
      cardId: statusCardId,
      updatedAt: Number(statusState.updatedAt) || 0
    };
    if (!statusPool.length) {
      next.statusState = { current: "", cardId: null, updatedAt: Number(statusState.updatedAt) || 0 };
    }
    const modules = ["chat", "stickers", "wallet", "moments", "letters", "wheel", "status"];
    const moduleUpdatedAt = next.moduleUpdatedAt || {};
    next.moduleUpdatedAt = {};
    modules.forEach((module) => {
      next.moduleUpdatedAt[module] = Number(moduleUpdatedAt[module]) || 0;
    });
    next.moduleScope = String(next.moduleScope || "").slice(0, 100);
    const callResults = ["answered", "rejected", "missed", "remote"];
    next.calls = Array.isArray(next.calls) ? next.calls
      .filter((call) => call && callResults.includes(call.result))
      .map((call) => ({
        id: call.id || uid("call_"),
        name: String(call.name || "对方").slice(0, 40),
        avatar: call.avatar || null,
        memberId: call.memberId && memberIds.has(call.memberId) ? call.memberId : null,
        result: call.result,
        startedAt: Number(call.startedAt) || Number(call.ts) || Date.now(),
        ts: Number(call.ts) || Number(call.startedAt) || Date.now(),
        duration: clamp(call.duration || 0, 0, 86400),
        seen: call.result === "missed" ? !!call.seen : true
      }))
      .sort((a, b) => a.startedAt - b.startedAt)
      .slice(-400) : [];
    const weather = next.weather || {};
    const weatherCity = weather.city;
    const hasCity = weatherCity && Number.isFinite(Number(weatherCity.latitude)) && Number.isFinite(Number(weatherCity.longitude));
    next.weather = {
      city: hasCity ? {
        name: String(weatherCity.name || "城市").slice(0, 60),
        admin1: String(weatherCity.admin1 || "").slice(0, 60),
        admin2: String(weatherCity.admin2 || "").slice(0, 60),
        admin3: String(weatherCity.admin3 || "").slice(0, 60),
        admin4: String(weatherCity.admin4 || "").slice(0, 60),
        country: String(weatherCity.country || "").slice(0, 60),
        latitude: Number(weatherCity.latitude),
        longitude: Number(weatherCity.longitude),
        feature: String(weatherCity.feature || "").slice(0, 20),
        population: Number(weatherCity.population) || 0
      } : null,
      data: weather.data && typeof weather.data === "object" ? weather.data : null,
      alerts: weather.alerts && typeof weather.alerts === "object" ? {
        date: String(weather.alerts.date || "").slice(0, 10),
        rain: !!weather.alerts.rain,
        haze: !!weather.alerts.haze,
        cooling: !!weather.alerts.cooling,
        warming: !!weather.alerts.warming
      } : { date: "", rain: false, haze: false, cooling: false, warming: false },
      updatedAt: Number(weather.updatedAt) || 0
    };
    next.widgets = Array.isArray(next.widgets) ? next.widgets
      .filter((widget) => widget && typeof widget === "object")
      .map((widget) => ({
        id: widget.id || uid("widget_"),
        type: ["status", "music", "calendar", "notes"].includes(widget.type) ? widget.type : "custom",
        title: String(widget.title || "").slice(0, 80),
        text: String(widget.text || "").slice(0, 400),
        image: typeof widget.image === "string" && widget.image ? widget.image : null,
        backgroundImage: typeof widget.backgroundImage === "string" && widget.backgroundImage ? widget.backgroundImage : null,
        glassOpacity: clamp(widget.glassOpacity == null ? 0 : widget.glassOpacity, 0, 95),
        frost: clamp(widget.frost == null ? 18 : widget.frost, 0, 30),
        x: clamp(widget.x == null ? 32 : widget.x, 0, 100),
        y: clamp(widget.y == null ? 32 : widget.y, 0, 100),
        width: clamp(widget.width || 220, 120, 340),
        height: clamp(widget.height || 120, 80, 200),
        radius: clamp(widget.radius == null ? 22 : widget.radius, 0, 36),
        page: clamp(widget.page == null ? 0 : widget.page, 0, 49),
        createdAt: Number(widget.createdAt) || Date.now()
      }))
      .slice(-40) : [];
    next.widgets.forEach((widget) => {
      if (widget.type === "notes" && (!widget.title || widget.title.includes("记事本"))) widget.title = "日记";
    });
    const presence = next.presence || {};
    const loginLog = (Array.isArray(presence.loginLog) ? presence.loginLog : [])
      .filter((key) => calendarIsKey(key))
      .slice(-60);
    next.presence = {
      last: Number(presence.last) || 0,
      identity: String(presence.identity || "").slice(0, 120),
      firstLoginAt: Number(presence.firstLoginAt) || 0,
      lastLoginAt: Number(presence.lastLoginAt) || 0,
      lastLoginDate: calendarIsKey(presence.lastLoginDate) ? String(presence.lastLoginDate) : "",
      loginDays: clamp(Number(presence.loginDays) || 0, 0, 100000),
      streak: clamp(Number(presence.streak) || 0, 0, 100000),
      loginLog
    };
    const notesRaw = next.notes && typeof next.notes === "object" ? next.notes : {};
    const cleanNoteImages = (list, limit = 9) => (Array.isArray(list) ? list : [])
      .map((image) => (typeof image === "string" ? { src: image } : image))
      .filter((image) => image && typeof image.src === "string" && image.src.startsWith("data:image/"))
      .map((image) => ({
        src: image.src.slice(0, 900000),
        width: clamp(image.width, 0, 10000),
        height: clamp(image.height, 0, 10000)
      }))
      .slice(-limit);
    const cleanNoteStickers = (list, limit = 12) => (Array.isArray(list) ? list : [])
      .filter((sticker) => sticker && typeof sticker.src === "string" && sticker.src.startsWith("data:image/"))
      .map((sticker) => ({
        id: String(sticker.id || "").slice(0, 80),
        name: String(sticker.name || "表情").slice(0, 40),
        src: sticker.src.slice(0, 900000)
      }))
      .slice(-limit);
    next.notes = {
      items: (Array.isArray(notesRaw.items) ? notesRaw.items : [])
        .filter((note) => note && typeof note === "object")
        .map((note) => ({
          id: note.id || uid("note_"),
          title: String(note.title || "").slice(0, 120),
          body: String(note.body || "").slice(0, 8000),
          pinned: !!note.pinned,
          images: cleanNoteImages(note.images),
          stickers: cleanNoteStickers(note.stickers),
          createdAt: Number(note.createdAt) || Date.now(),
          updatedAt: Number(note.updatedAt) || Number(note.createdAt) || Date.now(),
          deletedAt: Number(note.deletedAt) || 0
        }))
        .filter((note) => !note.deletedAt)
        .slice(-1000),
      album: (Array.isArray(notesRaw.album) ? notesRaw.album : [])
        .map((image) => (typeof image === "string" ? { src: image } : image))
        .filter((image) => image && typeof image.src === "string" && image.src.startsWith("data:image/"))
        .map((image) => ({
          id: image.id || uid("album_"),
          src: image.src.slice(0, 900000),
          width: clamp(image.width, 0, 10000),
          height: clamp(image.height, 0, 10000),
          createdAt: Number(image.createdAt) || Date.now()
        }))
        .slice(-60)
    };
    const phoneRaw = next.phone && typeof next.phone === "object" ? next.phone : {};
    const favoriteSnapshots = (Array.isArray(phoneRaw.favorites) ? phoneRaw.favorites : [])
      .filter((item) => item && typeof item === "object")
      .map((item) => ({
        id: item.id || uid("fav_"),
        messageId: String(item.messageId || "").slice(0, 80),
        by: item.by === "partner" ? "partner" : "user",
        sender: item.sender === "user" ? "user" : "other",
        senderName: String(item.senderName || "").slice(0, 40),
        type: String(item.type || "text").slice(0, 30),
        text: String(item.text || "").slice(0, 4000),
        image: item.image && typeof item.image.src === "string" && item.image.src.startsWith("data:image/")
          ? { src: item.image.src.slice(0, 1600000), width: clamp(item.image.width, 0, 10000), height: clamp(item.image.height, 0, 10000) }
          : null,
        sticker: item.sticker && typeof item.sticker.src === "string"
          ? { name: String(item.sticker.name || "表情").slice(0, 40), src: item.sticker.src.slice(0, 1200000) }
          : null,
        ts: Number(item.ts) || Date.now(),
        createdAt: Number(item.createdAt) || Date.now()
      }))
      .sort((a, b) => a.ts - b.ts)
      .slice(-600);
    const diaryEntries = (Array.isArray(phoneRaw.diary) ? phoneRaw.diary : [])
      .filter((entry) => entry && /^\d{4}-\d{2}-\d{2}$/.test(String(entry.date || "")))
      .map((entry) => ({
        id: entry.id || uid("pdiary_"),
        date: String(entry.date),
        mood: String(entry.mood || "平静").slice(0, 80),
        words: (Array.isArray(entry.words) ? entry.words : []).map((word) => String(word || "").trim()).filter(Boolean).slice(0, 10),
        did: (Array.isArray(entry.did) ? entry.did : []).map((item) => String(item || "").trim()).filter(Boolean).slice(0, 8),
        createdAt: Number(entry.createdAt) || Date.now(),
        updatedAt: Number(entry.updatedAt) || Number(entry.createdAt) || Date.now()
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-365);
    next.phone = { favorites: favoriteSnapshots, diary: diaryEntries };
    const questionsRaw = next.questions && typeof next.questions === "object" ? next.questions : {};
    next.questions = {
      library: (Array.isArray(questionsRaw.library) ? questionsRaw.library : [])
        .filter((item) => item && typeof item === "object")
        .map((item) => {
          const normalized = normalizeQuestionPayload(item);
          return normalized ? {
            id: item.id || uid("qbank_"),
            text: normalized.text,
            options: normalized.options,
            createdAt: Number(item.createdAt) || Date.now(),
            updatedAt: Number(item.updatedAt) || Number(item.createdAt) || Date.now()
          } : null;
        })
        .filter(Boolean)
        .slice(-200),
      askChance: clamp(questionsRaw.askChance == null ? 0.05 : questionsRaw.askChance, 0.01, 0.2),
      nextAskAt: Number(questionsRaw.nextAskAt) || 0
    };
    next.homeIconPages = next.homeIconPages && typeof next.homeIconPages === "object" && !Array.isArray(next.homeIconPages)
      ? next.homeIconPages
      : {};
    const iconPageMax = Object.values(next.homeIconPages).reduce((max, value) => Math.max(max, Number(value) || 0), 0);
    const widgetPageMax = next.widgets.reduce((max, widget) => Math.max(max, Number(widget.page) || 0), 0);
    next.homePageCount = clamp(Math.max(4, Number(next.homePageCount) || 0, iconPageMax + 1, widgetPageMax + 1), 1, 50);
    next.chatPins = Array.isArray(next.chatPins) ? next.chatPins.map(String).slice(0, 30) : [];
    const shopRaw = next.shop && typeof next.shop === "object" ? next.shop : {};
    const validItemIds = new Set(SHOP_ITEMS.map((item) => item.id));
    const wishlistRaw = shopRaw.wishlist && typeof shopRaw.wishlist === "object" ? shopRaw.wishlist : {};
    const cleanWishlist = (list) => Array.from(new Set((Array.isArray(list) ? list : [])
      .map((id) => String(id))
      .filter((id) => validItemIds.has(id)))).slice(0, 30);
    const cleanOrderItems = (items) => (Array.isArray(items) ? items : [])
      .map((entry) => {
        const item = shopItemById(entry && (entry.id || entry.itemId));
        return item ? {
          id: item.id,
          name: item.name,
          icon: item.icon,
          priceCents: item.priceCents,
          qty: clamp(Number(entry && entry.qty) || 1, 1, 99)
        } : null;
      })
      .filter(Boolean);
    next.shop = {
      orders: (Array.isArray(shopRaw.orders) ? shopRaw.orders : [])
        .map((order) => ({
          id: order.id || uid("order_"),
          items: cleanOrderItems(order.items),
          recipient: order.recipient === "partner" ? "partner" : "user",
          deliverAt: Number(order.deliverAt) || Date.now(),
          createdAt: Number(order.createdAt) || Date.now(),
          status: ["pending", "delivered", "cancelled"].includes(order.status) ? order.status : "pending",
          payment: ["balance", "proxy-partner", "proxy-user"].includes(order.payment) ? order.payment : "balance",
          totalCents: Math.max(0, Number(order.totalCents) || 0)
        }))
        .filter((order) => order.items.length)
        .slice(-200),
      gifts: (Array.isArray(shopRaw.gifts) ? shopRaw.gifts : [])
        .map((gift) => {
          const item = shopItemById(gift && gift.itemId);
          return item ? {
            id: gift.id || uid("gift_"),
            itemId: item.id,
            fromName: String(gift.fromName || "").slice(0, 40),
            createdAt: Number(gift.createdAt) || Date.now(),
            status: ["pending", "accepted", "declined"].includes(gift.status) ? gift.status : "pending",
            shownAt: Number(gift.shownAt) || 0
          } : null;
        })
        .filter(Boolean)
        .slice(-100),
      cart: (Array.isArray(shopRaw.cart) ? shopRaw.cart : [])
        .map((entry) => ({ itemId: validItemIds.has(entry.itemId) ? entry.itemId : null, qty: clamp(entry.qty || 1, 1, 9) }))
        .filter((entry) => entry.itemId),
      wishlist: {
        user: cleanWishlist(wishlistRaw.user),
        partner: cleanWishlist(wishlistRaw.partner)
      },
      nextPartnerGiftAt: Number(shopRaw.nextPartnerGiftAt) || 0,
      nextPartnerWishAt: Number(shopRaw.nextPartnerWishAt) || 0,
      lifeWear: clamp(Number(shopRaw.lifeWear) || 2, 1, 3),
      lastPartnerPayAt: Number(shopRaw.lastPartnerPayAt) || 0,
      nextPartnerCabinetAt: Number(shopRaw.nextPartnerCabinetAt) || 0,
      seeded: !!shopRaw.seeded
    };
    if (!next.shop.seeded) {
      next.shop.wishlist.partner = sample(SHOP_ITEMS, 3).map((item) => item.id);
      next.shop.seeded = true;
    }
    next.warehouse = (Array.isArray(next.warehouse) ? next.warehouse : [])
      .map((entry) => {
        const item = shopItemById(entry && entry.itemId);
        const name = String((entry && entry.name) || (item && item.name) || "").slice(0, 80);
        if (!name) return null;
        return {
          id: entry.id || uid("ware_"),
          itemId: item ? item.id : String(entry.itemId || ""),
          name,
          icon: String((item && item.icon) || (entry && entry.icon) || "🎁").slice(0, 8),
          fromName: String(entry.fromName || "").slice(0, 40),
          receivedAt: Number(entry.receivedAt) || Date.now()
        };
      })
      .filter(Boolean)
      .slice(-200);
    next.partnerCabinet = (Array.isArray(next.partnerCabinet) ? next.partnerCabinet : [])
      .map((entry) => {
        const item = shopItemById(entry && entry.itemId);
        const name = String((entry && entry.name) || (item && item.name) || "").slice(0, 80);
        if (!name) return null;
        return {
          id: entry.id || uid("pcab_"),
          itemId: item ? item.id : String(entry.itemId || ""),
          name,
          icon: String((item && item.icon) || (entry && entry.icon) || "🎁").slice(0, 8),
          qty: clamp(Number(entry.qty) || 1, 1, 99),
          wear: clamp(Number(entry.wear) || 0, 0, 100),
          receivedAt: Number(entry.receivedAt) || Date.now(),
          lastWearAt: Number(entry.lastWearAt) || Number(entry.receivedAt) || Date.now(),
          askAt: Number(entry.askAt) || 0
        };
      })
      .filter(Boolean)
      .slice(-200);
    const musicRaw = next.music && typeof next.music === "object" ? next.music : {};
    next.music = {
      tracks: (Array.isArray(musicRaw.tracks) ? musicRaw.tracks : [])
        .filter((track) => track && typeof track.src === "string" && track.src.startsWith("data:audio/"))
        .map((track) => ({
          id: track.id || uid("track_"),
          name: String(track.name || "未命名音乐").slice(0, 80),
          src: track.src.slice(0, 16000000),
          createdAt: Number(track.createdAt) || Date.now()
        }))
        .slice(-30),
      currentId: musicRaw.currentId ? String(musicRaw.currentId) : null,
      playing: false,
      volume: clamp(musicRaw.volume == null ? 0.8 : musicRaw.volume, 0, 1)
    };
    if (next.music.currentId && !next.music.tracks.some((track) => track.id === next.music.currentId)) {
      next.music.currentId = null;
    }
    return next;
  }

  const openDB = (() => {
    let promise = null;
    return () => {
      if (promise) return promise;
      promise = new Promise((resolve, reject) => {
        if (!("indexedDB" in window)) {
          reject(new Error("no-indexeddb"));
          return;
        }
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => {
          if (!request.result.objectStoreNames.contains(DB_STORE)) {
            request.result.createObjectStore(DB_STORE);
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error("indexeddb-error"));
      });
      return promise;
    };
  })();

  async function idbGet(key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readonly");
      const request = tx.objectStore(DB_STORE).get(key);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async function idbSet(key, value) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function idbDelete(key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function idbDeleteByPrefix(prefix) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readwrite");
      const store = tx.objectStore(DB_STORE);
      const request = store.getAllKeys();
      request.onsuccess = () => {
        (request.result || []).forEach((key) => {
          if (String(key).startsWith(prefix)) store.delete(key);
        });
      };
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  let state = createDefaultState();
  let currentApp = null;
  let activeChatThread = "partner";
  let chatView = "list";
  let chatStagingMode = false;
  let batchSending = false;
  let chatRenderLimit = 80;
  let chatEntryThread = null;  let currentDetail = null;
  let navZ = 30;
  let saveTimer = 0;
  let saveChain = Promise.resolve();
  let pendingSave = false;
  let swRegistration = null;
  let deferredInstallPrompt = null;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
  });

  async function installApp() {
    const standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
      || window.navigator.standalone;
    if (standalone) {
      showToast("已在桌面");
      return;
    }
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        const choice = await deferredInstallPrompt.userChoice;
        showToast(choice && choice.outcome === "accepted" ? "已添加到桌面" : "已取消");
      } catch (error) {}
      deferredInstallPrompt = null;
      return;
    }
    showToast("请在浏览器菜单中选择添加到主屏幕");
  }

  async function loadPersisted() {
    let raw = null;
    try {
      raw = await idbGet(STORAGE_KEY);
    } catch (error) {
      raw = null;
    }
    if (!raw) {
      try {
        raw = localStorage.getItem(STORAGE_KEY);
      } catch (error) {
        raw = null;
      }
    }
    if (!raw) return null;
    try {
      return normalizeState(JSON.parse(raw));
    } catch (error) {
      return null;
    }
  }

  function saveState(immediate = false) {
    pendingSave = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveTimer = 0;
      flushState();
    }, immediate ? 30 : 220);
  }

  function flushState() {
    if (!pendingSave) return saveChain;
    pendingSave = false;
    const snapshot = JSON.stringify(state);
    saveChain = saveChain.then(async () => {
      try {
        await idbSet(STORAGE_KEY, snapshot);
      } catch (error) {
        /* IndexedDB can be unavailable; localStorage remains the fallback. */
      }
      if (snapshot.length < 4200000) {
        try {
          localStorage.setItem(STORAGE_KEY, snapshot);
        } catch (error) {
          /* The full state is still kept in IndexedDB. */
        }
      }
    });
    return saveChain;
  }

  async function resetPersisted() {
    pendingSave = false;
    clearTimeout(saveTimer);
    try { await idbDelete(STORAGE_KEY); } catch (error) {}
    try { await idbDeleteByPrefix("ling.modules."); } catch (error) {}
    if (activeModuleScope) {
      try { await idbDelete(moduleCacheKey(activeModuleScope)); } catch (error) {}
    }
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(THEME_KEY);
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith("ling.presence.last") || key.startsWith("ling.modules.")) localStorage.removeItem(key);
      });
    } catch (error) {}
  }

  const systemTheme = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function resolvedTheme() {
    if (state.settings.theme === "auto") return systemTheme && systemTheme.matches ? "dark" : "light";
    return state.settings.theme;
  }

  function applyTheme() {
    const theme = resolvedTheme();
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#010203" : "#eef2f5");
    try { localStorage.setItem(THEME_KEY, state.settings.theme); } catch (error) {}
    renderThemeIcon();
  }

  function paintThemeBackgroundLayer(layer, cfg) {
    if (!layer) return;
    const active = cfg.type === "preset" || (cfg.type === "image" && !!cfg.image);
    layer.classList.toggle("is-active", active);
    layer.dataset.preset = cfg.type === "preset" ? cfg.preset : cfg.type === "image" ? "image" : "none";
    layer.style.setProperty("--theme-bg-opacity", String(1 - clamp(cfg.transparency, 0, 85) / 100));
    layer.style.setProperty("--theme-bg-blur", `${clamp(cfg.blur, 0, 30)}px`);
    layer.style.setProperty("--theme-bg-overlay", String(clamp(cfg.overlay, 0, 85) / 100));
    if (cfg.type === "image" && cfg.image) {
      layer.style.setProperty("--theme-bg-image", `url(${JSON.stringify(cfg.image)})`);
    } else {
      layer.style.removeProperty("--theme-bg-image");
    }
  }

  function applyThemeBackground() {
    const cfg = state.settings.themeBackground || {};
    const active = cfg.type === "preset" || (cfg.type === "image" && !!cfg.image);
    $("#phone")?.classList.toggle("has-theme-bg", active);
    paintThemeBackgroundLayer($("#theme-bg"), cfg);
    if ($("#theme-preview") && !$("#theme-preview").hidden) {
      paintThemeBackgroundLayer($("#theme-preview-bg"), cfg);
    }
  }

  function renderThemeIcon() {
    const holder = $("#theme-cycle-icon");
    if (!holder) return;
    const mode = state.settings.theme;
    holder.innerHTML = mode === "auto" ? icons.auto : mode === "dark" ? icons.moon : icons.sun;
    $("#theme-cycle")?.setAttribute("aria-label", mode === "auto" ? "跟随系统" : mode === "dark" ? "深空界面" : "晨光界面");
  }

  function cycleTheme() {
    const order = ["auto", "light", "dark"];
    const next = order[(order.indexOf(state.settings.theme) + 1) % order.length];
    state.settings.theme = next;
    applyTheme();
    saveState();
    showToast(next === "auto" ? "跟随系统" : next === "light" ? "晨光界面" : "深空界面");
  }

  function paintChatBackground(element, cfg) {
    if (!element) return;
    element.style.backgroundImage = "";
    element.style.backgroundColor = "";
    element.style.backgroundSize = "";
    element.style.backgroundRepeat = "";
    element.style.filter = "";
    element.style.transform = "";
    element.style.opacity = "";
    if (cfg.type === "image" && cfg.image) {
      element.style.backgroundImage = `url(${JSON.stringify(cfg.image)})`;
      element.style.backgroundSize = cfg.tile === "cover" ? "cover" : "auto";
      element.style.backgroundRepeat = cfg.tile === "cover" ? "no-repeat" : cfg.tile;
      element.style.opacity = String(clamp(cfg.opacity, 10, 100) / 100);
      element.style.filter = cfg.blur ? `blur(${clamp(cfg.blur, 0, 20)}px)` : "";
      element.style.transform = cfg.blur ? "scale(1.045)" : "";
    } else if (cfg.type === "gradient") {
      element.style.backgroundImage = `linear-gradient(${cfg.gradientAngle}deg, ${cfg.gradientFrom}, ${cfg.gradientTo})`;
      element.style.opacity = "1";
    } else if (cfg.type === "solid") {
      element.style.backgroundColor = cfg.solid;
      element.style.opacity = "1";
    } else {
      element.style.opacity = "0";
    }
  }

  function applyChatBackground() {
    const cfg = state.settings.chatBackground || {};
    paintChatBackground($("#chat-bg"), cfg);
    paintChatBackground($("#chat-preview-bg"), cfg);
    const overlay = $("#chat-overlay");
    const previewOverlay = $("#chat-preview-overlay");
    const wash = cfg.type === "none" ? "0, 0, 0, 0" : `8, 8, 10, ${(clamp(cfg.overlay, 0, 85) / 100).toFixed(2)}`;
    if (overlay) overlay.style.background = `rgba(${wash})`;
    if (previewOverlay) previewOverlay.style.background = `rgba(${wash})`;
  }

  function resolvedBubbleStyle() {
    const preset = state.settings.bubblePreset;
    const b = state.settings.bubble;
    if (preset === "classic") {
      return {
        leftBg: "#ffffff",
        rightBg: "#95ec69",
        leftInk: "#1b1b1b",
        rightInk: "#1b1b1b",
        radius: 8,
        borderWidth: 0,
        borderColor: "transparent",
        shadow: "none",
        maxWidth: 76,
        padding: "9px 13px",
        leftImage: null,
        rightImage: null
      };
    }
    if (preset === "card") {
      return {
        leftBg: "var(--card)",
        rightBg: "var(--card)",
        leftInk: "var(--ink)",
        rightInk: "var(--ink)",
        radius: 20,
        borderWidth: 1,
        borderColor: "var(--line-strong)",
        shadow: "0 16px 32px -24px var(--shadow-strong)",
        maxWidth: 82,
        padding: "12px 15px",
        leftImage: null,
        rightImage: null
      };
    }
    if (preset === "plain") {
      return {
        leftBg: "transparent",
        rightBg: "transparent",
        leftInk: "var(--ink)",
        rightInk: "var(--ink)",
        radius: 0,
        borderWidth: 0,
        borderColor: "transparent",
        shadow: "none",
        maxWidth: 88,
        padding: "1px 2px",
        leftImage: null,
        rightImage: null
      };
    }
    if (preset === "custom") {
      return {
        leftBg: b.leftBg || "transparent",
        rightBg: b.rightBg || "transparent",
        leftInk: b.leftInk || "var(--ink)",
        rightInk: b.rightInk || "var(--ink)",
        radius: clamp(b.radius, 0, 28),
        borderWidth: clamp(b.borderWidth, 0, 4),
        borderColor: b.borderColor || "transparent",
        shadow: b.shadow ? "0 16px 32px -24px var(--shadow-strong)" : "none",
        maxWidth: clamp(b.maxWidth, 55, 92),
        padding: "10px 14px",
        leftImage: b.leftImage || null,
        rightImage: b.rightImage || null
      };
    }
    return {
      leftBg: "var(--bubble-other)",
      rightBg: "var(--bubble-user)",
      leftInk: "var(--ink)",
      rightInk: "var(--bubble-user-ink)",
      radius: 18,
      borderWidth: 1,
      borderColor: "var(--line)",
      shadow: "0 7px 20px -16px var(--shadow)",
      maxWidth: 78,
      padding: "10px 14px",
      leftImage: null,
      rightImage: null
    };
  }

  function applyBubbleStyle() {
    const style = resolvedBubbleStyle();
    style.leftImage = state.settings.bubble.leftImage || null;
    style.rightImage = state.settings.bubble.rightImage || null;
    const root = document.documentElement;
    root.style.setProperty("--bubble-left-bg", style.leftBg);
    root.style.setProperty("--bubble-right-bg", style.rightBg);
    root.style.setProperty("--bubble-left-ink", style.leftInk);
    root.style.setProperty("--bubble-right-ink", style.rightInk);
    root.style.setProperty("--bubble-radius", `${style.radius}px`);
    root.style.setProperty("--bubble-border-width", `${style.borderWidth}px`);
    root.style.setProperty("--bubble-border-color", style.borderColor);
    root.style.setProperty("--bubble-shadow", style.shadow);
    root.style.setProperty("--bubble-max-width", `${style.maxWidth}%`);
    root.style.setProperty("--bubble-padding", style.padding);
    root.style.setProperty("--bubble-left-image", style.leftImage ? `url(${JSON.stringify(style.leftImage)})` : "none");
    root.style.setProperty("--bubble-right-image", style.rightImage ? `url(${JSON.stringify(style.rightImage)})` : "none");

    let custom = document.getElementById("ling-bubble-css");
    if (!custom) {
      custom = document.createElement("style");
      custom.id = "ling-bubble-css";
      document.head.appendChild(custom);
    }
    custom.textContent = [
      state.settings.bubble.globalCSS || "",
      state.settings.bubble.leftCSS || "",
      state.settings.bubble.rightCSS || ""
    ].join("\n");
  }

  let appFullscreenOn = false;

  function appFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  async function enterAppFullscreen() {
    if (appFullscreenElement()) {
      appFullscreenOn = true;
      return true;
    }
    const root = document.documentElement;
    const request = root.requestFullscreen || root.webkitRequestFullscreen;
    if (!request) return false;
    try {
      const result = request === root.requestFullscreen
        ? request.call(root, { navigationUI: "hide" })
        : request.call(root);
      if (result && typeof result.then === "function") await result;
      appFullscreenOn = true;
      return true;
    } catch (error) {
      appFullscreenOn = false;
      return false;
    }
  }

  function exitAppFullscreen() {
    appFullscreenOn = false;
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (!appFullscreenElement() || !exit) return;
    try {
      const result = exit.call(document);
      if (result && typeof result.catch === "function") result.catch(() => {});
    } catch (error) {}
  }

  // 浏览器只允许在用户手势里进入全屏：恢复设置时先尝试一次，
  // 若被拦截，则在页面下一次点击 / 触摸 / 按键时自动补上。
  function restoreAppFullscreen() {
    if (!state.settings.fullscreenMode) return;
    const attempt = () => {
      if (!state.settings.fullscreenMode) return false;
      if (appFullscreenElement()) return true;
      enterAppFullscreen();
      return false;
    };
    if (attempt()) return;
    const events = ["pointerdown", "touchstart", "touchend", "click", "keydown"];
    const cleanup = () => {
      events.forEach((name) => document.removeEventListener(name, handler, true));
    };
    const handler = () => {
      if (!state.settings.fullscreenMode) {
        cleanup();
        return;
      }
      if (appFullscreenElement()) {
        cleanup();
        return;
      }
      enterAppFullscreen().then((ok) => {
        if (ok) cleanup();
      });
    };
    events.forEach((name) => document.addEventListener(name, handler, true));
  }

  function applyChromeModes() {
    const phone = $("#phone");
    if (!phone) return;
    phone.classList.toggle("is-app-fullscreen", !!state.settings.fullscreenMode);
    phone.classList.toggle("is-focus-mode", !!state.settings.focusMode);
    phone.classList.toggle("has-app-open", !!currentApp);
    const exit = $("#immersive-exit");
    if (exit) exit.hidden = !(currentApp === "chat" && (state.settings.fullscreenMode || state.settings.focusMode));
  }

  function exitImmersiveModes() {
    state.settings.fullscreenMode = false;
    state.settings.focusMode = false;
    exitAppFullscreen();
    applyChromeModes();
    saveState();
    showToast("已退出沉浸模式");
  }

  let keepAliveAudio = null;
  let keepAliveWorker = null;
  let keepAliveWorkerUrl = null;
  let keepAliveAudioUrl = null;

  function makeSilentWavUrl() {
    const sampleRate = 8000;
    const samples = sampleRate;
    const buffer = new ArrayBuffer(44 + samples * 2);
    const view = new DataView(buffer);
    const write = (offset, text) => {
      for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
    };
    write(0, "RIFF");
    view.setUint32(4, 36 + samples * 2, true);
    write(8, "WAVE");
    write(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    write(36, "data");
    view.setUint32(40, samples * 2, true);
    return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
  }

  function startKeepAliveAudio() {
    if (state.settings.keepAlive === false) return;
    try {
      if (!keepAliveAudioUrl) keepAliveAudioUrl = makeSilentWavUrl();
      if (!keepAliveAudio) {
        keepAliveAudio = new Audio(keepAliveAudioUrl);
        keepAliveAudio.loop = true;
        keepAliveAudio.volume = 0.001;
        keepAliveAudio.setAttribute("playsinline", "");
      }
      const promise = keepAliveAudio.play();
      if (promise && promise.catch) {
        promise.catch(() => {
          keepAliveAudio = null;
        });
      }
    } catch (error) {
      keepAliveAudio = null;
    }
  }

  function startKeepAliveWorker() {
    if (keepAliveWorker) return;
    try {
      const source = "setInterval(() => postMessage(Date.now()), 20000);";
      keepAliveWorkerUrl = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
      keepAliveWorker = new Worker(keepAliveWorkerUrl);
    } catch (error) {
      keepAliveWorker = null;
      keepAliveWorkerUrl = null;
    }
  }

  function stopKeepAlive() {
    if (keepAliveAudio) {
      try { keepAliveAudio.pause(); } catch (error) {}
      keepAliveAudio = null;
    }
    if (keepAliveWorker) {
      try { keepAliveWorker.terminate(); } catch (error) {}
      keepAliveWorker = null;
    }
    if (keepAliveWorkerUrl) {
      URL.revokeObjectURL(keepAliveWorkerUrl);
      keepAliveWorkerUrl = null;
    }
  }

  function applyKeepAlive() {
    if (state.settings.keepAlive === false) {
      stopKeepAlive();
      return;
    }
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    } catch (error) {}
    startKeepAliveWorker();
    startKeepAliveAudio();
  }

  function cssRuleStatus(styleId, value) {
    if (!String(value || "").trim()) {
      return { text: "尚未输入 CSS", ok: true };
    }
    if (/^https?:\/\//i.test(String(value || "").trim())) {
      return { text: "外部样式已加载", ok: true };
    }
    let count = 0;
    try {
      const node = document.getElementById(styleId);
      count = node && node.sheet ? node.sheet.cssRules.length : 0;
    } catch (error) {
      count = 0;
    }
    return count
      ? { text: `已应用 ${count} 条规则`, ok: true }
      : { text: "没有检测到有效 CSS 规则", ok: false };
  }

  function setCssStatus(element, styleId, value) {
    if (!element) return;
    const status = cssRuleStatus(styleId, value);
    element.textContent = status.text;
    element.classList.toggle("is-ok", status.ok);
    element.classList.toggle("is-error", !status.ok);
  }

  function applyThemeCSS() {
    const value = String(state.settings.themeCSS || "").trim();
    const oldLink = document.getElementById("ling-theme-link");
    const oldStyle = document.getElementById("ling-theme-style");
    if (oldLink) oldLink.remove();
    if (oldStyle) oldStyle.remove();
    if (!value) return;
    if (/^https?:\/\//i.test(value)) {
      const link = document.createElement("link");
      link.id = "ling-theme-link";
      link.rel = "stylesheet";
      link.href = value;
      document.head.appendChild(link);
    } else {
      const style = document.createElement("style");
      style.id = "ling-theme-style";
      style.textContent = value;
      document.head.appendChild(style);
    }
  }

  function applyFontCSS() {
    const value = String(state.settings.fontCSS || "").trim();
    const oldLink = document.getElementById("ling-font-link");
    const oldStyle = document.getElementById("ling-font-style");
    if (oldLink) oldLink.remove();
    if (oldStyle) oldStyle.remove();
    if (!value) return;
    if (/^https?:\/\//i.test(value)) {
      const link = document.createElement("link");
      link.id = "ling-font-link";
      link.rel = "stylesheet";
      link.href = value;
      document.head.appendChild(link);
    } else {
      const style = document.createElement("style");
      style.id = "ling-font-style";
      style.textContent = value;
      document.head.appendChild(style);
    }
  }

  function applyIconStyle() {
    const settings = state.settings;
    const phone = $("#phone");
    if (phone) phone.classList.toggle("icon-glass-on", settings.iconGlass !== false);
    const root = document.documentElement;
    root.style.setProperty("--icon-glass-opacity", String(clamp(settings.iconOpacity == null ? 55 : settings.iconOpacity, 0, 95) / 100));
    root.style.setProperty("--icon-frost", `${clamp(settings.iconFrost == null ? 16 : settings.iconFrost, 0, 30)}px`);
    const oldLink = document.getElementById("ling-icon-link");
    const oldStyle = document.getElementById("ling-icon-style");
    if (oldLink) oldLink.remove();
    if (oldStyle) oldStyle.remove();
    const value = String(settings.iconCSS || "").trim();
    if (!value) return;
    if (/^https?:\/\//i.test(value)) {
      const link = document.createElement("link");
      link.id = "ling-icon-link";
      link.rel = "stylesheet";
      link.href = value;
      document.head.appendChild(link);
    } else {
      const style = document.createElement("style");
      style.id = "ling-icon-style";
      style.textContent = value;
      document.head.appendChild(style);
    }
  }

  function applyAppearance() {
    const settings = state.settings;
    const root = document.documentElement;
    root.style.setProperty("--font-ui", settings.systemFont || DEFAULT_FONT);
    root.style.setProperty("--font-bubble", settings.bubbleFont || "var(--font-ui)");
    root.style.setProperty("--chat-font-size", `${settings.fontSize}px`);
    root.style.setProperty("--bubble-radius", `${settings.bubbleRadius}px`);
    applyBubbleStyle();
    applyChatBackground();
    applyThemeBackground();
    applyIconStyle();
    applyThemeCSS();
    applyFontCSS();
    applyChromeModes();
  }

  function avatarMarkup(person, options = {}) {
    const name = String((person && person.name) || "·");
    const genericRole = /^角色\d+$/.test(name.trim());
    const isSelf = person && state && state.profile && person === state.profile.user;
    const hasImage = !!(person && person.avatar);
    const fallback = isSelf ? "" : (genericRole ? "" : (options.fallback || name.trim().slice(0, 1) || "·"));
    const classes = ["avatar"];
    if (options.size) classes.push(options.size);
    if (options.soft) classes.push("avatar--soft");
    if (options.className) classes.push(options.className);
    if (isSelf && !hasImage) classes.push("avatar--blank");
    const image = hasImage
      ? `<img src="${escapeAttr(person.avatar)}" alt="" loading="lazy" decoding="async">`
      : fallback ? escapeHTML(fallback) : "";
    return `<span class="${classes.join(" ")}">${image}</span>`;
  }

  function avatarInto(element, person, fallback) {
    if (!element) return;
    element.innerHTML = avatarMarkup(person, { fallback });
  }

  function updateHomeProfile() {
    const user = state.profile.user;
    const homeAvatar = $("#home-avatar");
    const homeName = $("#home-name");
    const profile = $("#home-profile");
    if (!homeAvatar || !homeName || !profile) return;
    homeAvatar.hidden = !state.profile.showAvatar;
    homeName.hidden = !state.profile.showName;
    profile.hidden = !state.profile.showAvatar && !state.profile.showName;
    avatarInto(homeAvatar, user, "Z");
    homeName.textContent = user.name || "我";
  }

  function updateHomeBadge() {
    const badge = $("#chat-badge");
    if (badge) {
      const count = state.unread || 0;
      badge.hidden = count <= 0;
      badge.textContent = count > 99 ? "99+" : String(count);
    }
    const letterBadge = $("#letters-badge");
    if (letterBadge) {
      const count = unreadLetterCount();
      letterBadge.hidden = count <= 0;
      letterBadge.textContent = count > 99 ? "99+" : String(count);
    }
  }

  function updateAnalogClock(now = new Date()) {
    const clock = $("#analog-clock");
    if (!clock) return;
    const seconds = now.getSeconds() + now.getMilliseconds() / 1000;
    const minutes = now.getMinutes() + seconds / 60;
    const hours = (now.getHours() % 12) + minutes / 60;
    clock.style.setProperty("--hour-angle", `${hours * 30}deg`);
    clock.style.setProperty("--minute-angle", `${minutes * 6}deg`);
    clock.style.setProperty("--second-angle", `${seconds * 6}deg`);
    const readout = $("#analog-readout");
    if (readout) {
      readout.textContent = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
    }
    const month = now.getMonth();
    $$(".analog-month", clock).forEach((label) => {
      label.classList.toggle("is-now", Number(label.dataset.month) === month);
    });
  }

  function initAnalogClock() {
    const clock = $("#analog-clock");
    if (!clock || clock.dataset.ready === "1") return;
    const months = $("#analog-months");
    if (months) {
      months.innerHTML = MONTH_EN.map((label, index) => {
        const radians = (index * 30 - 90) * Math.PI / 180;
        const x = 50 + Math.cos(radians) * 43.6;
        const y = 50 + Math.sin(radians) * 43.6;
        return `<span class="analog-month" data-month="${index}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;transform:translate(-50%,-50%) rotate(${index * 30}deg)">${label}</span>`;
      }).join("");
    }
    const data = $("#analog-data");
    if (data) {
      const rays = Array.from({ length: 96 }, (_, index) => {
        const radians = (index / 96) * Math.PI * 2 - Math.PI / 2;
        const inner = 112 + (index % 7) * 2.4;
        const outer = 146 + ((index * 37) % 38) + (index % 13 === 0 ? 20 : 0);
        const x1 = 200 + Math.cos(radians) * inner;
        const y1 = 200 + Math.sin(radians) * inner;
        const x2 = 200 + Math.cos(radians) * outer;
        const y2 = 200 + Math.sin(radians) * outer;
        const major = index % 12 === 0;
        const hot = index % 31 === 0;
        const warm = index % 47 === 0;
        const color = hot ? "#ff5d7a" : warm ? "#ffbf69" : "rgba(240,246,252,.4)";
        const dot = index % 4 === 0
          ? `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${major ? 1.6 : 0.9}" fill="${color}" opacity="${major ? 0.95 : 0.6}"/>`
          : "";
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="${major ? 1 : 0.45}" opacity="${major ? 0.55 : 0.24}"/>${dot}`;
      }).join("");
      data.innerHTML = `
        <svg viewBox="0 0 400 400" fill="none" aria-hidden="true">
          <circle cx="200" cy="200" r="104" stroke="rgba(240,246,252,.2)" stroke-width=".7"/>
          <circle cx="200" cy="200" r="126" stroke="rgba(240,246,252,.08)" stroke-width=".5"/>
          <circle cx="200" cy="200" r="158" stroke="rgba(240,246,252,.12)" stroke-width=".5" stroke-dasharray="1 5"/>
          <circle cx="200" cy="200" r="183" stroke="rgba(240,246,252,.08)" stroke-width=".5"/>
          ${rays}
        </svg>
      `;
    }
    clock.dataset.ready = "1";
    updateAnalogClock();
  }

  let homeDragState = null;
  let suppressHomeClickUntil = 0;

  const HOME_MAX_PAGES = 50;
  const HOME_PAGE_CAPACITY = 24;
  const HOME_SCROLL_SYNC_SUPPORTED = (() => {
    try {
      return !!(window.CSS && CSS.supports
        && CSS.supports("animation-timeline: --ling-home-pages")
        && CSS.supports("timeline-scope: --ling-home-pages"));
    } catch (error) {
      return false;
    }
  })();

  function homeHaptic() {
    try {
      if (navigator.vibrate && !(navigator.userActivation && navigator.userActivation.hasBeenActive === false)) {
        navigator.vibrate(8);
      }
    } catch (error) {}
  }

  function applyHomeLayout() {
    const stage = $("#home-stage");
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;
    const layout = state.settings.homeLayout || {};
    ["clock", "date", "weather"].forEach((key) => {
      const element = $(`[data-home-drag="${key}"]`, stage);
      if (!element) return;
      const point = layout[key] || { x: 4, y: 70 };
      const maxX = Math.max(0, 100 - (element.offsetWidth / stageRect.width) * 100 - 1);
      const maxY = Math.max(0, 100 - (element.offsetHeight / stageRect.height) * 100 - 1);
      const x = clamp(point.x, 0, maxX);
      const y = clamp(point.y, 0, maxY);
      element.style.left = `${x}%`;
      element.style.top = `${y}%`;
    });
  }

  function bindHomeDrag() {
    const stage = $("#home-stage");
    if (!stage || stage.dataset.dragBound === "1") return;
    stage.dataset.dragBound = "1";

    document.addEventListener("click", (event) => {
      if (Date.now() > suppressHomeClickUntil) return;
      if (!event.target.closest("[data-home-drag], [data-widget-home], .app-tile")) return;
      event.preventDefault();
      event.stopPropagation();
      suppressHomeClickUntil = 0;
    }, true);

    stage.addEventListener("pointerdown", (event) => {
      if (event.button && event.button !== 0) return;
      const element = event.target.closest("[data-home-drag]");
      if (!element) return;
      const key = element.dataset.homeDrag;
      if (!key) return;
      const stageRect = stage.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      if (!stageRect.width || !stageRect.height) return;
      homeDragState = {
        element,
        key,
        pointerId: event.pointerId,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startLeft: ((elementRect.left - stageRect.left) / stageRect.width) * 100,
        startTop: ((elementRect.top - stageRect.top) / stageRect.height) * 100,
        maxLeft: Math.max(0, 100 - (elementRect.width / stageRect.width) * 100 - 1),
        maxTop: Math.max(0, 100 - (elementRect.height / stageRect.height) * 100 - 1),
        stageRect,
        moved: false
      };
      element.classList.add("is-dragging");
      try { element.setPointerCapture(event.pointerId); } catch (error) {}
    });

    stage.addEventListener("pointermove", (event) => {
      if (!homeDragState || event.pointerId !== homeDragState.pointerId) return;
      const drag = homeDragState;
      const dx = ((event.clientX - drag.startClientX) / drag.stageRect.width) * 100;
      const dy = ((event.clientY - drag.startClientY) / drag.stageRect.height) * 100;
      if (!drag.moved && Math.abs(dx) < 0.7 && Math.abs(dy) < 0.7) return;
      drag.moved = true;
      event.preventDefault();
      const x = clamp(drag.startLeft + dx, 0, drag.maxLeft);
      const y = clamp(drag.startTop + dy, 0, drag.maxTop);
      drag.element.style.left = `${x}%`;
      drag.element.style.top = `${y}%`;
      state.settings.homeLayout[drag.key] = { x, y };
    }, { passive: false });

    const finishDrag = (event) => {
      if (!homeDragState || (event && event.pointerId !== homeDragState.pointerId)) return;
      const drag = homeDragState;
      homeDragState = null;
      drag.element.classList.remove("is-dragging");
      try { drag.element.releasePointerCapture(drag.pointerId); } catch (error) {}
      if (drag.moved) {
        suppressHomeClickUntil = Date.now() + 380;
        saveState(true);
      }
    };
    stage.addEventListener("pointerup", finishDrag);
    stage.addEventListener("pointercancel", finishDrag);
    stage.addEventListener("contextmenu", (event) => {
      if (event.target.closest("[data-home-drag]")) event.preventDefault();
    });

    const widgetLayer = $("#home-widgets");
    let widgetDragState = null;

    const finishWidgetDrag = (event) => {
      if (!widgetDragState || (event && event.pointerId !== widgetDragState.pointerId)) return;
      const drag = widgetDragState;
      widgetDragState = null;
      clearTimeout(drag.holdTimer);
      drag.element.classList.remove("is-dragging", "is-widget-pressing");
      try { drag.element.releasePointerCapture(drag.pointerId); } catch (error) {}
      if (!drag.armed) return;
      suppressHomeClickUntil = Date.now() + 500;
      if (!drag.moved) {
        // 长按不动：仍然可以打开页面选择面板。
        openWidgetPageSheet(drag.widget);
        return;
      }
      let pageIndex = null;
      const dotsBar = $("#home-pages");
      if (event && dotsBar) {
        const bar = dotsBar.getBoundingClientRect();
        if (event.clientY >= bar.top - 20 && event.clientY <= bar.bottom + 20) {
          pageIndex = nearestPageDotIndex(event.clientX);
        }
      }
      if (pageIndex == null && event) {
        const under = document.elementFromPoint(event.clientX, event.clientY);
        const dot = under ? under.closest("[data-home-page]") : null;
        if (dot) pageIndex = Number(dot.dataset.homePage) || 0;
      }
      if (pageIndex != null && pageIndex !== drag.startPage) {
        drag.widget.page = pageIndex;
        renderHomeWidgets();
        setupHomePager();
        goToHomePage(pageIndex);
        showToast(`插件已放到第 ${pageIndex + 1} 页`);
      }
      $$("#home-pages .is-drop-target").forEach((node) => node.classList.remove("is-drop-target"));
      saveState(true);
    };
    widgetLayer?.addEventListener("click", (event) => {
      const toggle = event.target.closest("[data-music-widget-toggle]");
      if (!toggle) return;
      event.preventDefault();
      event.stopPropagation();
      toggleMusicPlayback();
    });
    widgetLayer?.addEventListener("pointerdown", (event) => {
      if (event.button && event.button !== 0) return;
      if (event.target.closest("[data-music-widget-toggle]")) return;
      const element = event.target.closest("[data-widget-home]");
      if (!element) return;
      const widget = state.widgets.find((item) => item.id === element.dataset.widgetHome);
      if (!widget) return;
      const layerRect = widgetLayer.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      if (!layerRect.width || !layerRect.height) return;
      widgetDragState = {
        element,
        widget,
        pointerId: event.pointerId,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startPage: clamp(Number(widget.page) || 0, 0, HOME_MAX_PAGES - 1),
        startLeft: clamp(Number(widget.x) || 0, 0, 100),
        startTop: clamp(Number(widget.y) || 0, 0, 100),
        maxLeft: Math.max(0, 100 - (elementRect.width / layerRect.width) * 100 - (WIDGET_PAGE_MARGIN / layerRect.width) * 100),
        maxTop: Math.max(0, 100 - (elementRect.height / layerRect.height) * 100 - (WIDGET_PAGE_MARGIN / layerRect.height) * 100),
        minLeft: (WIDGET_PAGE_MARGIN / layerRect.width) * 100,
        minTop: (WIDGET_PAGE_MARGIN / layerRect.height) * 100,
        layerRect,
        moved: false,
        armed: false,
        holdTimer: 0
      };
      try { element.setPointerCapture(event.pointerId); } catch (error) {}
      widgetDragState.holdTimer = setTimeout(() => {
        if (!widgetDragState || widgetDragState.element !== element) return;
        widgetDragState.armed = true;
        widgetDragState.holdTimer = 0;
        suppressHomeClickUntil = Date.now() + 900;
        element.classList.add("is-widget-pressing");
        homeHaptic();
      }, 420);
    });
    widgetLayer?.addEventListener("pointermove", (event) => {
      if (!widgetDragState || event.pointerId !== widgetDragState.pointerId) return;
      const drag = widgetDragState;
      const dxPx = event.clientX - drag.startClientX;
      const dyPx = event.clientY - drag.startClientY;
      if (!drag.armed) {
        // 未长按就滑动：取消拾取，避免误移动插件。
        if (Math.abs(dxPx) > 7 || Math.abs(dyPx) > 7) {
          clearTimeout(drag.holdTimer);
          widgetDragState = null;
          drag.element.classList.remove("is-widget-pressing");
        }
        return;
      }
      if (!drag.moved && Math.abs(dxPx) < 4 && Math.abs(dyPx) < 4) return;
      drag.moved = true;
      drag.element.classList.add("is-dragging");
      drag.element.classList.remove("is-widget-pressing");
      event.preventDefault();
      const dx = (dxPx / drag.layerRect.width) * 100;
      const dy = (dyPx / drag.layerRect.height) * 100;
      const x = clamp(drag.startLeft + dx, drag.minLeft, drag.maxLeft);
      const y = clamp(drag.startTop + dy, drag.minTop, drag.maxTop);
      drag.element.style.setProperty("--widget-x", `${x}%`);
      drag.element.style.setProperty("--widget-y", `${y}%`);
      drag.widget.x = x;
      drag.widget.y = y;
      const dotsBar = $("#home-pages");
      let hoveredDot = null;
      if (dotsBar) {
        const bar = dotsBar.getBoundingClientRect();
        if (event.clientY >= bar.top - 20 && event.clientY <= bar.bottom + 20) {
          hoveredDot = $(`[data-home-page="${nearestPageDotIndex(event.clientX)}"]`, dotsBar);
        }
      }
      $$("#home-pages [data-home-page]").forEach((node) => node.classList.toggle("is-drop-target", node === hoveredDot));
    }, { passive: false });
    widgetLayer?.addEventListener("pointerup", finishWidgetDrag);
    widgetLayer?.addEventListener("pointercancel", finishWidgetDrag);
    widgetLayer?.addEventListener("contextmenu", (event) => {
      if (event.target.closest("[data-widget-home]")) event.preventDefault();
    });
    let widgetResizeFrame = 0;
    window.addEventListener("resize", () => {
      applyHomeLayout();
      cancelAnimationFrame(widgetResizeFrame);
      widgetResizeFrame = requestAnimationFrame(() => {
        renderHomeWidgets();
        setupHomePager();
      });
    });
    bindHomeIconLongPress();
    bindHomePageSurfaceDrag();
    bindHomePageGestures();
  }

  function updateClock() {
    const clock = $("#home-clock");
    const date = $("#home-date");
    if (!clock || !date) return;
    // 应用打开时首页时钟不可见，停止每秒刷新以降低后台绘制开销。
    if (currentApp) return;
    const now = new Date();
    clock.innerHTML = `${pad2(now.getHours())}<span class="clock-colon">:</span>${pad2(now.getMinutes())}`;
    date.textContent = homeDateText();
    updateAnalogClock(now);
  }

  function renderHome() {
    ensureHomePages();
    updateHomeProfile();
    updateHomeBadge();
    updateClock();
    applyHomeLayout();
    renderThemeIcon();
    renderHomeWidgets();
    updateHomeWeather();
    renderHomeGap();
    setupHomePager();
    applyHomeIconLayout();
  }

  function saveHomeIconLayout() {
    const pages = $$(".app-page", $("#app-pages"));
    const map = {};
    pages.forEach((page, index) => {
      $$(".app-tile", page).forEach((tile) => {
        const key = tile.dataset.openApp;
        if (key) map[key] = index;
      });
    });
    state.homeIconPages = map;
    state.homePageCount = Math.max(1, pages.length);
    saveState();
  }

  function applyHomeIconLayout() {
    const map = state.homeIconPages || {};
    const keys = Object.keys(map);
    if (!keys.length) return;
    const scroller = $("#app-pages");
    if (!scroller) return;
    const pages = $$(".app-page", scroller);
    const tiles = $$(".app-tile", scroller);
    const buckets = pages.map(() => []);
    tiles.forEach((tile) => {
      const key = tile.dataset.openApp;
      const target = Number(map[key]);
      const fallback = pages.findIndex((page) => page.contains(tile));
      const index = Number.isInteger(target) && target >= 0 && target < pages.length ? target : fallback;
      buckets[Math.max(0, index)].push(tile);
    });
    buckets.forEach((list, index) => {
      list.forEach((tile) => pages[index].appendChild(tile));
    });
  }

  function homePages() {
    const scroller = $("#app-pages");
    return scroller ? $$(".app-page", scroller) : [];
  }

  function homePageWidth() {
    const scroller = $("#app-pages");
    if (!scroller) return 1;
    const count = Math.max(1, homePages().length);
    return (scroller.scrollWidth / count) || scroller.clientWidth || 1;
  }

  function ensureHomePages() {
    const scroller = $("#app-pages");
    if (!scroller) return [];
    const pages = homePages();
    const target = clamp(Number(state.homePageCount) || 4, 1, HOME_MAX_PAGES);
    while (pages.length < target) {
      const page = document.createElement("div");
      page.className = "app-page";
      scroller.appendChild(page);
      pages.push(page);
    }
    // 旧状态没有页数时，以实际页面为准，避免丢页。
    if (pages.length > target) state.homePageCount = pages.length;
    return pages;
  }

  function renderHomeDots(pages) {
    const dots = $("#home-pages");
    if (!dots) return;
    dots.hidden = false;
    dots.innerHTML = pages.map((page, index) =>
      `<button type="button" class="home-page-dot" data-home-page="${index}" aria-label="第 ${index + 1} 页"></button>`
    ).join("") + `<button type="button" class="home-page-add" data-home-page-add aria-label="添加页面">${icons.plus}</button>`;
  }

  function addHomePage() {
    const scroller = $("#app-pages");
    if (!scroller) return;
    const pages = homePages();
    if (pages.length >= HOME_MAX_PAGES) {
      showToast(`最多 ${HOME_MAX_PAGES} 页`);
      return;
    }
    state.homePageCount = pages.length + 1;
    ensureHomePages();
    setupHomePager();
    saveState();
    requestAnimationFrame(() => {
      goToHomePage(state.homePageCount - 1);
    });
    showToast(`已添加第 ${state.homePageCount} 页 · 长按分页点可排序`);
  }

  function moveHomePage(from, to) {
    const scroller = $("#app-pages");
    const pages = homePages();
    if (!scroller || from === to || from < 0 || to < 0 || from >= pages.length || to >= pages.length) return;
    const page = pages[from];
    const target = pages[to];
    if (from < to) scroller.insertBefore(page, target.nextSibling);
    else scroller.insertBefore(page, target);
    // 页面整体换位后，小插件跟着所属页一起移动。
    state.widgets.forEach((widget) => {
      const current = Number(widget.page) || 0;
      let next = current;
      if (from < to && current > from && current <= to) next = current - 1;
      else if (from > to && current >= to && current < from) next = current + 1;
      else if (current === from) next = to;
      widget.page = clamp(next, 0, HOME_MAX_PAGES - 1);
    });
    saveHomeIconLayout();
    renderHomeWidgets();
    setupHomePager();
    requestAnimationFrame(() => {
      goToHomePage(to);
    });
  }

  function deleteHomePage(index) {
    const scroller = $("#app-pages");
    const pages = homePages();
    const page = pages[index];
    if (!scroller || !page) return;
    if (pages.length <= 4) {
      showToast("至少保留 4 页");
      return;
    }
    if ($$(".app-tile", page).length) {
      showToast("请先移走这一页的图标");
      return;
    }
    if (state.widgets.some((widget) => (Number(widget.page) || 0) === index)) {
      showToast("请先移走这一页的插件");
      return;
    }
    state.widgets.forEach((widget) => {
      const current = Number(widget.page) || 0;
      if (current > index) widget.page = current - 1;
    });
    page.remove();
    state.homePageCount = pages.length - 1;
    saveHomeIconLayout();
    renderHomeWidgets();
    setupHomePager();
    const target = Math.min(index, state.homePageCount - 1);
    requestAnimationFrame(() => {
      goToHomePage(target);
    });
    showToast("页面已删除");
  }

  function openHomePageActions(index) {
    const pages = homePages();
    const page = pages[index];
    if (!page) return;
    const empty = !$(".app-tile", page) && !state.widgets.some((widget) => (Number(widget.page) || 0) === index);
    const actions = [];
    if (index > 0) {
      actions.push({ label: "向左移动", icon: icons.move, onClick: () => moveHomePage(index, index - 1) });
    }
    if (index < pages.length - 1) {
      actions.push({ label: "向右移动", icon: icons.move, onClick: () => moveHomePage(index, index + 1) });
    }
    if (pages.length > 4) {
      actions.push({
        label: "删除此页",
        icon: icons.trash,
        meta: empty ? "" : "需先移走内容",
        onClick: async () => {
          if (!empty) {
            showToast("请先移走这一页的图标和插件");
            return;
          }
          const ok = await confirmSheet({
            title: "删除页面",
            message: `第 ${index + 1} 页会被删除，后面的页面前移。`,
            confirmText: "删除",
            danger: true
          });
          if (ok) deleteHomePage(index);
        }
      });
    }
    showActions(`第 ${index + 1} 页`, actions);
  }

  function nearestPageDotIndex(clientX) {
    const buttons = $$("#home-pages [data-home-page]");
    if (!buttons.length) return 0;
    let best = 0;
    let distance = Number.POSITIVE_INFINITY;
    buttons.forEach((button, index) => {
      const rect = button.getBoundingClientRect();
      const delta = Math.abs(clientX - (rect.left + rect.right) / 2);
      if (delta < distance) {
        distance = delta;
        best = index;
      }
    });
    return best;
  }

  function goToHomePage(index, behavior = "smooth") {
    const scroller = $("#app-pages");
    if (!scroller) return;
    const count = homePages().length;
    const target = clamp(Number(index) || 0, 0, Math.max(0, count - 1));
    // 程序化跳页不应被“一次一页”的手势守卫拦截。
    homePagerStartIndex = null;
    scroller.scrollTo({ left: target * homePageWidth(), behavior });
  }

  function openIconMoveSheet(tile) {
    const scroller = $("#app-pages");
    if (!scroller) return;
    const pages = $$(".app-page", scroller);
    const current = pages.findIndex((page) => page.contains(tile));
    const actions = pages.map((page, index) => {
      if (index === current) return null;
      const count = $$(".app-tile", page).length;
      return {
        label: `第 ${index + 1} 页`,
        icon: icons.move,
        meta: count >= HOME_PAGE_CAPACITY ? "交换位置" : `${count} 个图标`,
        onClick: () => {
          const sourcePage = pages[current];
          if (count >= HOME_PAGE_CAPACITY) {
            const swapTile = $$(".app-tile", page).slice(-1)[0];
            if (!swapTile || swapTile === tile) {
              showToast("这一页没有可交换的位置");
              return;
            }
            sourcePage.appendChild(swapTile);
            page.appendChild(tile);
            saveHomeIconLayout();
            setupHomePager();
            goToHomePage(index);
            showToast(`已与第 ${index + 1} 页交换图标`);
            return;
          }
          page.appendChild(tile);
          saveHomeIconLayout();
          setupHomePager();
          goToHomePage(index);
          showToast(`已移动到第 ${index + 1} 页`);
        }
      };
    }).filter(Boolean);
    if (!actions.length) return showToast("没有可移动的页面");
    showActions("移动图标", actions);
  }

  function bindHomeIconLongPress() {
    const scroller = $("#app-pages");
    if (!scroller || scroller.dataset.iconBound === "1") return;
    scroller.dataset.iconBound = "1";
    const home = $("#home");
    let press = null;
    let drag = null;
    let edgeTimer = 0;

    const clearPress = () => {
      if (!press) return;
      clearTimeout(press.timer);
      press = null;
    };

    const clearDropMarks = () => {
      $$(".app-tile.is-drop-target", scroller).forEach((tile) => tile.classList.remove("is-drop-target"));
      $$("#home-pages .is-drop-target").forEach((dot) => dot.classList.remove("is-drop-target"));
    };

    const endDragVisuals = (state) => {
      if (!state) return;
      clearTimeout(edgeTimer);
      edgeTimer = 0;
      state.ghost.remove();
      state.tile.classList.remove("is-icon-picked");
      scroller.classList.remove("is-icon-dragging");
      home?.classList.remove("is-icon-edit");
      scroller.style.overflowX = state.previousOverflow || "";
      clearDropMarks();
    };

    const swapTiles = (first, second) => {
      if (!first || !second || first === second) return;
      const placeholder = document.createComment("icon-swap");
      first.replaceWith(placeholder);
      second.replaceWith(first);
      placeholder.replaceWith(second);
    };

    const moveTileToPage = (tile, index) => {
      const pages = homePages();
      const target = pages[index];
      const source = tile.closest(".app-page");
      if (!target || !source) return false;
      if (target === source) return false;
      if ($$(".app-tile", target).length >= HOME_PAGE_CAPACITY) {
        const displaced = $$(".app-tile", target).slice(-1)[0];
        if (displaced) source.appendChild(displaced);
      }
      target.appendChild(tile);
      saveHomeIconLayout();
      setupHomePager();
      return true;
    };

    const visiblePageIndex = () => {
      const width = homePageWidth();
      return clamp(Math.round(scroller.scrollLeft / width), 0, Math.max(0, homePages().length - 1));
    };

    const beginDrag = () => {
      if (!press) return;
      const tile = press.tile;
      if (!tile.isConnected) {
        press = null;
        return;
      }
      const rect = tile.getBoundingClientRect();
      const ghost = tile.cloneNode(true);
      ghost.removeAttribute("id");
      ghost.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
      ghost.classList.add("icon-drag-ghost");
      ghost.style.left = `${rect.left}px`;
      ghost.style.top = `${rect.top}px`;
      ghost.style.width = `${rect.width}px`;
      ghost.style.height = `${rect.height}px`;
      document.body.appendChild(ghost);
      tile.classList.add("is-icon-picked");
      scroller.classList.add("is-icon-dragging");
      home?.classList.add("is-icon-edit");
      suppressHomeClickUntil = Date.now() + 900;
      homeHaptic();
      drag = {
        tile,
        ghost,
        pointerId: press.pointerId,
        startX: press.startX,
        startY: press.startY,
        offsetX: press.startX - rect.left,
        offsetY: press.startY - rect.top,
        moved: false,
        targetTile: null,
        targetIndex: null,
        edgeSide: null,
        flippedSide: null,
        previousOverflow: scroller.style.overflowX
      };
      scroller.style.overflowX = "hidden";
      press = null;
    };

    scroller.addEventListener("pointerdown", (event) => {
      if (event.button && event.button !== 0) return;
      if (drag) return;
      const tile = event.target.closest(".app-tile");
      if (!tile) return;
      clearPress();
      press = {
        tile,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        timer: setTimeout(beginDrag, 460)
      };
      try { tile.setPointerCapture(event.pointerId); } catch (error) {}
    });

    scroller.addEventListener("pointermove", (event) => {
      if (press) {
        if (event.pointerId !== press.pointerId) return;
        if (Math.abs(event.clientX - press.startX) > 7 || Math.abs(event.clientY - press.startY) > 7) clearPress();
        return;
      }
      if (!drag || event.pointerId !== drag.pointerId) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
      drag.moved = true;
      event.preventDefault();
      drag.ghost.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.05) rotate(-1.5deg)`;
      clearDropMarks();
      const under = document.elementFromPoint(event.clientX, event.clientY);
      const overTile = under ? under.closest(".app-tile") : null;
      const overDot = under ? under.closest("[data-home-page]") : null;
      if (overTile && overTile !== drag.tile) {
        overTile.classList.add("is-drop-target");
        drag.targetTile = overTile;
        drag.targetIndex = null;
      } else if (overDot) {
        overDot.classList.add("is-drop-target");
        drag.targetTile = null;
        drag.targetIndex = Number(overDot.dataset.homePage) || 0;
      } else {
        drag.targetTile = null;
        drag.targetIndex = null;
      }
      const rect = scroller.getBoundingClientRect();
      const side = event.clientX < rect.left + 46 ? "left" : event.clientX > rect.right - 46 ? "right" : null;
      if (side !== drag.edgeSide) {
        drag.edgeSide = side;
        clearTimeout(edgeTimer);
        if (!side) {
          drag.flippedSide = null;
        } else if (drag.flippedSide !== side) {
          edgeTimer = setTimeout(() => {
            const width = homePageWidth();
            const current = Math.round(scroller.scrollLeft / width);
            const next = clamp(current + (side === "right" ? 1 : -1), 0, Math.max(0, homePages().length - 1));
            if (next !== current) {
              drag.flippedSide = side;
              goToHomePage(next);
            }
          }, 420);
        }
      }
    }, { passive: false });

    const finishDrag = (event) => {
      clearPress();
      if (!drag || (event && event.pointerId !== drag.pointerId)) return;
      const state = drag;
      drag = null;
      const pointerX = event ? event.clientX : state.startX;
      const pointerY = event ? event.clientY : state.startY;
      const under = document.elementFromPoint(pointerX, pointerY);
      const overTile = under ? under.closest(".app-tile") : null;
      const overDot = under ? under.closest("[data-home-page]") : null;
      endDragVisuals(state);
      suppressHomeClickUntil = Date.now() + 500;
      if (!state.moved) {
        openIconMoveSheet(state.tile);
        return;
      }
      if (overTile && overTile !== state.tile) {
        swapTiles(state.tile, overTile);
        saveHomeIconLayout();
        setupHomePager();
        showToast("图标位置已交换");
        return;
      }
      const pageIndex = overDot ? Number(overDot.dataset.homePage) || 0 : visiblePageIndex();
      if (moveTileToPage(state.tile, pageIndex)) {
        showToast(`已移动到第 ${pageIndex + 1} 页`);
        requestAnimationFrame(() => {
          goToHomePage(pageIndex);
        });
      }
    };

    scroller.addEventListener("pointerup", finishDrag);
    scroller.addEventListener("pointercancel", (event) => {
      clearPress();
      if (!drag) return;
      const state = drag;
      drag = null;
      endDragVisuals(state);
    });
    scroller.addEventListener("scroll", () => {
      if (!drag) clearPress();
    }, { passive: true });
  }

  function bindHomePageSurfaceDrag() {
    const scroller = $("#app-pages");
    if (!scroller || scroller.dataset.pageSurfaceBound === "1") return;
    scroller.dataset.pageSurfaceBound = "1";
    const home = $("#home");
    let press = null;
    let chip = null;

    const clearMarks = () => {
      $$("#home-pages [data-home-page]").forEach((dot) => dot.classList.remove("is-drop-target"));
    };

    const cleanup = (state = press) => {
      if (chip) {
        chip.remove();
        chip = null;
      }
      clearMarks();
      if (state && state.page) {
        state.page.classList.remove("is-page-surface-dragging");
        state.page.style.transform = "";
        state.page.style.zIndex = "";
      }
      if (state) {
        scroller.style.overflowX = state.previousOverflow || "";
        home?.classList.remove("is-page-dragging");
      }
      press = null;
    };

    scroller.addEventListener("pointerdown", (event) => {
      if (event.button && event.button !== 0) return;
      if (event.target.closest(".app-tile")) return;
      clearTimeout(press && press.timer);
      press = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        index: -1,
        targetIndex: -1,
        dragging: false,
        page: null,
        previousOverflow: scroller.style.overflowX,
        timer: 0
      };
      press.timer = setTimeout(() => {
        if (!press) return;
        const pages = homePages();
        const width = homePageWidth();
        const index = clamp(Math.round(scroller.scrollLeft / width), 0, Math.max(0, pages.length - 1));
        if (pages.length < 2) return;
        press.dragging = true;
        press.index = index;
        press.targetIndex = index;
        press.page = pages[index];
        press.page.classList.add("is-page-surface-dragging");
        scroller.style.overflowX = "hidden";
        home?.classList.add("is-page-dragging");
        homePagerStartIndex = null;
        suppressHomeClickUntil = Date.now() + 900;
        homeHaptic();
        chip = document.createElement("div");
        chip.className = "home-page-chip";
        chip.textContent = `第 ${index + 1} 页`;
        chip.style.left = `${press.startX + 14}px`;
        chip.style.top = `${press.startY - 30}px`;
        document.body.appendChild(chip);
      }, 480);
    });

    scroller.addEventListener("pointermove", (event) => {
      if (!press || event.pointerId !== press.pointerId) return;
      if (!press.dragging) {
        if (Math.abs(event.clientX - press.startX) > 8 || Math.abs(event.clientY - press.startY) > 8) {
          clearTimeout(press.timer);
          press = null;
        }
        return;
      }
      event.preventDefault();
      const width = homePageWidth();
      const dx = clamp(event.clientX - press.startX, -width * 0.6, width * 0.6);
      press.page.style.transform = `translate3d(${dx}px, 0, 0)`;
      if (chip) {
        chip.style.left = `${event.clientX + 14}px`;
        chip.style.top = `${event.clientY - 30}px`;
      }
      press.targetIndex = press.index + (dx < -width * 0.16 ? 1 : dx > width * 0.16 ? -1 : 0);
      press.targetIndex = clamp(press.targetIndex, 0, homePages().length - 1);
      clearMarks();
      const targetDot = $(`[data-home-page="${press.targetIndex}"]`);
      if (targetDot && press.targetIndex !== press.index) targetDot.classList.add("is-drop-target");
    }, { passive: false });

    const finish = (event) => {
      if (!press || (event && event.pointerId !== press.pointerId)) return;
      const state = press;
      if (!state.dragging) {
        cleanup(state);
        return;
      }
      const target = state.targetIndex;
      const from = state.index;
      cleanup(state);
      suppressHomeClickUntil = Date.now() + 500;
      if (target >= 0 && target !== from) {
        moveHomePage(from, target);
        showToast(`页面已移动到第 ${target + 1} 位`);
      }
    };
    scroller.addEventListener("pointerup", finish);
    scroller.addEventListener("pointercancel", finish);
    scroller.addEventListener("scroll", () => {
      if (press && !press.dragging) {
        clearTimeout(press.timer);
        press = null;
      }
    }, { passive: true });
  }

  function bindHomePageGestures() {
    const dots = $("#home-pages");
    if (!dots || dots.dataset.pageBound === "1") return;
    dots.dataset.pageBound = "1";
    const home = $("#home");
    let press = null;
    let suppressClickUntil = 0;
    let chip = null;

    const moveChip = (x, y) => {
      if (!chip) return;
      chip.style.left = `${x + 14}px`;
      chip.style.top = `${y - 30}px`;
    };

    const clearMarks = () => {
      $$("[data-home-page]", dots).forEach((dot) => dot.classList.remove("is-page-picked", "is-drop-target"));
    };

    dots.addEventListener("pointerdown", (event) => {
      if (event.button && event.button !== 0) return;
      if (event.target.closest("[data-home-page-add]")) return;
      const button = event.target.closest("[data-home-page]");
      if (!button) return;
      clearTimeout(press && press.timer);
      press = {
        index: Number(button.dataset.homePage) || 0,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        targetIndex: Number(button.dataset.homePage) || 0,
        dragging: false,
        button,
        timer: 0
      };
      press.timer = setTimeout(() => {
        if (!press) return;
        press.dragging = true;
        suppressClickUntil = Date.now() + 900;
        homeHaptic();
        press.button.classList.add("is-page-picked");
        home?.classList.add("is-page-dragging");
        chip = document.createElement("div");
        chip.className = "home-page-chip";
        chip.textContent = `第 ${press.index + 1} 页`;
        document.body.appendChild(chip);
        moveChip(press.startX, press.startY);
      }, 380);
    });

    document.addEventListener("pointermove", (event) => {
      if (!press || event.pointerId !== press.pointerId) return;
      if (!press.dragging) {
        if (Math.abs(event.clientX - press.startX) > 8 || Math.abs(event.clientY - press.startY) > 8) {
          clearTimeout(press.timer);
          press = null;
        }
        return;
      }
      event.preventDefault();
      moveChip(event.clientX, event.clientY);
      press.targetIndex = nearestPageDotIndex(event.clientX);
      clearMarks();
      press.button.classList.add("is-page-picked");
      const target = $(`[data-home-page="${press.targetIndex}"]`, dots);
      if (target && press.targetIndex !== press.index) target.classList.add("is-drop-target");
    }, { passive: false });

    const finishPagePress = (event) => {
      if (!press || (event && event.pointerId !== press.pointerId)) return;
      const state = press;
      press = null;
      clearTimeout(state.timer);
      chip?.remove();
      chip = null;
      clearMarks();
      home?.classList.remove("is-page-dragging");
      if (!state.dragging) return;
      suppressClickUntil = Date.now() + 500;
      if (state.targetIndex !== state.index) {
        moveHomePage(state.index, state.targetIndex);
        showToast(`页面已移动到第 ${state.targetIndex + 1} 位`);
      } else {
        openHomePageActions(state.index);
      }
    };

    document.addEventListener("pointerup", finishPagePress);
    document.addEventListener("pointercancel", finishPagePress);
    dots.addEventListener("click", (event) => {
      if (Date.now() < suppressClickUntil) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);
  }

  let homePagerBound = false;
  let homePagerStartIndex = null;
  let homePagerGesture = false;
  let homePagerSettleTimer = 0;

  function setupHomePager() {
    const scroller = $("#app-pages");
    const dots = $("#home-pages");
    const home = $("#home");
    if (!scroller || !dots || !home) return;
    const pagesNow = () => $$(".app-page", scroller);
    const pageWidth = () => homePageWidth();
    const pageCount = () => Math.max(1, pagesNow().length);
    const currentIndex = () => clamp(Math.round(scroller.scrollLeft / pageWidth()), 0, pageCount() - 1);
    renderHomeDots(pagesNow());
    const syncWidth = pageWidth();
    home.style.setProperty("--home-page-count", String(pageCount()));
    home.style.setProperty("--home-page-width", `${syncWidth}px`);
    home.classList.toggle("has-scroll-sync", HOME_SCROLL_SYNC_SUPPORTED);
    const settlePager = () => {
      if (homePagerStartIndex == null) return;
      const from = homePagerStartIndex;
      homePagerStartIndex = null;
      const width = pageWidth();
      const count = pageCount();
      const target = clamp(Math.round(scroller.scrollLeft / width), 0, count - 1);
      if (Math.abs(target - from) > 1) {
        // 一次滑动最多只前进一步，避免惯性过大跨过多个页面。
        const limited = clamp(from + Math.sign(target - from), 0, count - 1);
        scroller.scrollTo({ left: limited * width, behavior: "smooth" });
        return;
      }
      if (Math.abs(scroller.scrollLeft - target * width) > 1.5) {
        scroller.scrollTo({ left: target * width, behavior: "smooth" });
      }
    };
    const schedulePagerSettle = (delay = 160) => {
      clearTimeout(homePagerSettleTimer);
      homePagerSettleTimer = setTimeout(settlePager, delay);
    };
    const update = () => {
      const width = pageWidth();
      const count = pageCount();
      const progress = scroller.scrollLeft / width;
      const index = clamp(Math.round(progress), 0, count - 1);
      $$("[data-home-page]", dots).forEach((button, i) => button.classList.toggle("is-active", i === index));
      const shift = -progress * width;
      if (!HOME_SCROLL_SYNC_SUPPORTED) {
        $$(".home-float", $("#home")).forEach((element) => {
          element.style.transform = `translate3d(${shift}px, 0, 0)`;
        });
        $$("[data-widget-page]").forEach((element) => {
          const page = clamp(Number(element.dataset.widgetPage) || 0, 0, count - 1);
          element.style.transform = `translate3d(${(page - progress) * width}px, 0, 0)`;
        });
      }
    };
    if (!homePagerBound) {
      homePagerBound = true;
      scroller.addEventListener("scroll", () => {
        if (HOME_SCROLL_SYNC_SUPPORTED) requestAnimationFrame(update);
        else update();
        if (!homePagerGesture) schedulePagerSettle();
      }, { passive: true });
      scroller.addEventListener("pointerdown", (event) => {
        if (event.button && event.button !== 0) return;
        homePagerGesture = true;
        homePagerStartIndex = currentIndex();
      }, { passive: true });
      const endGesture = () => {
        homePagerGesture = false;
        schedulePagerSettle(220);
      };
      scroller.addEventListener("pointerup", endGesture, { passive: true });
      scroller.addEventListener("pointercancel", endGesture, { passive: true });
      scroller.addEventListener("touchstart", () => {
        homePagerGesture = true;
        homePagerStartIndex = currentIndex();
      }, { passive: true });
      scroller.addEventListener("touchend", endGesture, { passive: true });
      scroller.addEventListener("wheel", () => {
        if (homePagerStartIndex == null) homePagerStartIndex = currentIndex();
        schedulePagerSettle(200);
      }, { passive: true });
      if ("onscrollend" in scroller) {
        scroller.addEventListener("scrollend", () => {
          if (!homePagerGesture) settlePager();
        }, { passive: true });
      }
      dots.addEventListener("click", (event) => {
        if (event.target.closest("[data-home-page-add]")) {
          addHomePage();
          return;
        }
        const button = event.target.closest("[data-home-page]");
        if (!button) return;
        goToHomePage(Number(button.dataset.homePage));
      });
      window.addEventListener("resize", () => {
        const width = homePageWidth();
        const index = clamp(Math.round(scroller.scrollLeft / width), 0, pageCount() - 1);
        scroller.scrollLeft = index * width;
        update();
      });
    }
    update();
  }

  function openWidgetPageSheet(widget) {
    const scroller = $("#app-pages");
    if (!scroller || !widget) return;
    const pages = $$(".app-page", scroller);
    const current = Number(widget.page) || 0;
    showActions("插件页面", pages.map((page, index) => ({
      label: `第 ${index + 1} 页`,
      icon: icons.move,
      meta: index === current ? "当前" : "",
      onClick: () => {
        widget.page = index;
        saveState();
        renderHomeWidgets();
        setupHomePager();
        goToHomePage(index);
        showToast(`插件已放到第 ${index + 1} 页`);
      }
    })).concat([{ label: "长按拖动", icon: icons.sliders, onClick: () => showToast("长按插件后再拖动即可移动") }]));
  }

  const WIDGET_PAGE_MARGIN = 10;

  function widgetPageBounds(widget, layerWidth, layerHeight) {
    const width = Math.max(1, layerWidth || 1);
    const height = Math.max(1, layerHeight || 1);
    const margin = WIDGET_PAGE_MARGIN;
    const boxWidth = Math.min(
      clamp(widget.width == null ? 220 : widget.width, 120, 340),
      Math.max(120, width - margin * 2)
    );
    const boxHeight = Math.min(
      clamp(widget.height == null ? 120 : widget.height, 80, 200),
      Math.max(80, height - margin * 2)
    );
    const minX = (margin / width) * 100;
    const minY = (margin / height) * 100;
    const maxX = Math.max(minX, ((width - boxWidth - margin) / width) * 100);
    const maxY = Math.max(minY, ((height - boxHeight - margin) / height) * 100);
    return {
      x: clamp(widget.x == null ? 32 : widget.x, minX, maxX),
      y: clamp(widget.y == null ? 32 : widget.y, minY, maxY),
      width: boxWidth,
      height: boxHeight
    };
  }

  function renderHomeWidgets() {
    const holder = $("#home-widgets");
    const home = $("#home");
    if (!holder || !home) return;
    home.style.setProperty("--home-page-width", `${homePageWidth()}px`);
    home.style.setProperty("--home-page-count", String(Math.max(1, homePages().length)));
    const widgets = state.widgets || [];
    holder.hidden = widgets.length === 0;
    const layerRect = holder.getBoundingClientRect();
    const layerWidth = layerRect.width || home.clientWidth || 360;
    const layerHeight = layerRect.height || home.clientHeight || 320;
    holder.innerHTML = widgets.map((widget) => {
      // 插件始终限制在当前页面的可视边界内，翻页时不会露出相邻页的头尾。
      const bounds = widgetPageBounds(widget, layerWidth, layerHeight);
      const pageTotal = Math.max(1, $$(".app-page", $("#app-pages")).length);
      const widgetPage = clamp(Number(widget.page) || 0, 0, pageTotal - 1);
      widget.x = Number(bounds.x.toFixed(3));
      widget.y = Number(bounds.y.toFixed(3));
      const style = [
        `--widget-x:${bounds.x.toFixed(3)}%`,
        `--widget-y:${bounds.y.toFixed(3)}%`,
        `--widget-page:${HOME_SCROLL_SYNC_SUPPORTED ? widgetPage : 0}`,
        `width:${bounds.width}px`,
        `height:${bounds.height}px`,
        `--widget-radius:${widget.radius}px`,
        widget.type !== "status" && widget.image ? `background-image:url(${JSON.stringify(widget.image)})` : ""
      ].filter(Boolean).join(";");
      const grip = `<span class="home-widget-grip" aria-hidden="true">⋮⋮</span>`;
      if (widget.type === "status") {
        const partner = state.profile.partner;
        const statusOpacity = clamp(widget.glassOpacity == null ? 0 : widget.glassOpacity, 0, 95);
        const statusStyle = [
          style,
          `--status-glass-opacity:${statusOpacity / 100}`,
          `--status-frost:${clamp(widget.frost == null ? 18 : widget.frost, 0, 30)}px`
        ].join(";");
        return `
          <button type="button" class="home-widget home-widget--status${statusOpacity > 0 ? " has-status-glass" : ""}" style="${escapeAttr(statusStyle)}" data-widget-home="${widget.id}" data-widget-page="${widget.page || 0}" data-open-app="widgets" aria-label="${escapeAttr(widget.title || "实时状态")}">
            ${widget.backgroundImage ? `<span class="home-status-bg" style="background-image:url(${escapeAttr(widget.backgroundImage)})"></span>` : ""}
            ${grip}
            <span class="home-status-head"><i class="status-live-dot"></i><span>${escapeHTML(widget.title || "实时状态")}</span><small>${state.statusState.updatedAt ? timeText(state.statusState.updatedAt) : "此刻"}</small></span>
            ${partnerIsVisible(partner) ? `<span class="home-status-person">${avatarMarkup(partner, { size: "avatar--xs", fallback: (partner.name || "林").slice(0, 1) })}<b>${escapeHTML(partner.name || "对方")}</b></span>` : ""}
            <span class="home-status-text">${escapeHTML(state.statusState.current || (statusCardPool().length ? "等一个状态" : "还没有状态主字卡"))}</span>
          </button>
        `;
      }
      if (widget.type === "calendar") {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const firstWeekday = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const todayKey = calendarTodayKey();
        const todayTodos = (state.calendar.todos || []).filter((todo) => todo.date === todayKey && !todo.done).length;
        const cells = [];
        for (let index = 0; index < firstWeekday; index += 1) cells.push("<span></span>");
        for (let day = 1; day <= daysInMonth; day += 1) {
          cells.push(`<span class="${day === now.getDate() ? "is-today" : ""}">${day}</span>`);
        }
        return `
          <button type="button" class="home-widget home-widget--calendar" style="${escapeAttr(style)}" data-widget-home="${widget.id}" data-widget-page="${widget.page || 0}" data-open-app="calendar" aria-label="日历插件">
            ${grip}
            <span class="calendar-widget-head"><b>${month + 1}月</b><small>${year}</small></span>
            <span class="calendar-widget-grid">
              ${CALENDAR_WEEK_LABELS.map((label) => `<i>${label}</i>`).join("")}
              ${cells.join("")}
            </span>
            <span class="calendar-widget-foot">${todayTodos ? `今天 ${todayTodos} 件事` : `${calendarShortDate(todayKey)} · ${calendarWeekdayLabel(todayKey)}`}</span>
          </button>
        `;
      }
      if (widget.type === "notes") {
        const items = (state.notes && Array.isArray(state.notes.items) ? state.notes.items : []).slice()
          .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
        const note = items[0];
        const title = note ? String(note.title || "").trim() || "无标题日记" : "日记";
        const noteText = note ? String(note.body || "").replace(/\s+/g, " ").trim() : "";
        const noteImages = note && Array.isArray(note.images) ? note.images.length : 0;
        const noteStickers = note && Array.isArray(note.stickers) ? note.stickers.length : 0;
        const body = note ? (noteText || (noteImages ? "图片日记" : noteStickers ? "表情日记" : "空白日记")) : "写下第一篇日记…";
        const updated = note ? noteWidgetDate(note.updatedAt) : "点按打开";
        return `
          <button type="button" class="home-widget home-widget--notes" style="${escapeAttr(style)}" data-widget-home="${widget.id}" data-widget-page="${widget.page || 0}" data-open-app="notes" aria-label="日记插件">
            ${grip}
            <span class="notes-widget-head"><b>${escapeHTML(title)}</b><small>${updated}</small></span>
            <span class="notes-widget-body">${escapeHTML(body.slice(0, 120))}</span>
            <span class="notes-widget-foot">${items.length} 篇日记</span>
          </button>
        `;
      }
      if (widget.type === "music") {
        const track = currentMusicTrack();
        const playing = musicIsPlaying();
        return `
          <div class="home-widget home-widget--music" style="${escapeAttr(style)}" data-widget-home="${widget.id}" data-widget-page="${widget.page || 0}" data-open-app="music" role="button" tabindex="0" aria-label="音乐插件">
            ${grip}
            <span class="music-widget-disc${playing ? " is-spinning" : ""}" aria-hidden="true"><i></i></span>
            <span class="music-widget-copy">
              <b>${escapeHTML(track ? track.name : "还没有音乐")}</b>
              <small>Z MUSIC</small>
            </span>
            <button type="button" class="music-widget-toggle" data-music-widget-toggle aria-label="${playing ? "暂停" : "播放"}">${playing ? icons.pause : icons.play}</button>
          </div>
        `;
      }
      return `
        <button type="button" class="home-widget${widget.image ? " has-image" : ""}" style="${escapeAttr(style)}" data-widget-home="${widget.id}" data-widget-page="${widget.page || 0}" data-open-app="widgets" aria-label="${escapeAttr(widget.title || "插件")}">
          ${grip}
          ${widget.title ? `<span class="home-widget-title">${escapeHTML(widget.title)}</span>` : ""}
          ${widget.text ? `<span class="home-widget-text">${escapeHTML(widget.text)}</span>` : ""}
        </button>
      `;
    }).join("");
    holder.hidden = widgets.length === 0;
    home.classList.remove("has-widgets");
  }

  function updateHomeWeather() {
    const button = $("#home-weather");
    if (!button) return;
    const weather = state.weather || {};
    const data = weather.data;
    const city = weather.city;
    if (!data || !data.current || !city) {
      button.hidden = true;
      button.innerHTML = "";
      return;
    }
    button.hidden = false;
    button.innerHTML = `<span>${Math.round(Number(data.current.temp) || 0)}°</span><i></i><span>${escapeHTML(city.name)}</span><span>${escapeHTML(weatherText(data.current.code))}</span>`;
  }

  /* ————— 时间差感知 ————— */

  const PRESENCE_KEY = "ling.presence.last";
  const PRESENCE_ID_KEY = "ling.identity.userId";
  let presenceState = { last: 0, gapDays: 0, ready: false, cloud: false, identityKey: "" };
  let presenceCloudTimer = 0;
  let presenceInitToken = 0;
  let presenceUserIdCache = "";

  function generatePresenceUserId() {
    const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    try {
      const bytes = new Uint8Array(8);
      crypto.getRandomValues(bytes);
      for (let i = 0; i < 8; i += 1) result += alphabet[bytes[i] % alphabet.length];
    } catch (error) {
      for (let i = 0; i < 8; i += 1) result += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return result;
  }

  function getPresenceUserId() {
    if (presenceUserIdCache) return presenceUserIdCache;
    let id = "";
    try {
      id = localStorage.getItem(PRESENCE_ID_KEY) || "";
    } catch (error) {}
    if (!PRESENCE_USER_RE.test(id)) {
      id = generatePresenceUserId();
      try { localStorage.setItem(PRESENCE_ID_KEY, id); } catch (error) {}
    }
    presenceUserIdCache = id;
    return id;
  }

  function normalizePresenceRoom(value) {
    const text = String(value || "").trim();
    if (!text) return "";
    return PRESENCE_ROOM_RE.test(text) ? text : "";
  }

  function presenceIdentity() {
    const room = normalizePresenceRoom(state.settings.presenceRoom);
    if (room) {
      return {
        mode: "room",
        value: room,
        key: `room:${room}`,
        localKey: `${PRESENCE_KEY}::room:${room}`,
        label: `房间 · ${room}`
      };
    }
    const userId = getPresenceUserId();
    return {
      mode: "user",
      value: userId,
      key: `touch:${userId}`,
      localKey: `${PRESENCE_KEY}::user:${userId}`,
      label: `自动 · ${userId}`
    };
  }

  function readPresenceLocal(identity) {
    let value = 0;
    try {
      value = Number(localStorage.getItem(identity.localKey)) || 0;
    } catch (error) {}
    if (!value && identity.mode === "user") {
      let legacy = 0;
      try { legacy = Number(localStorage.getItem(PRESENCE_KEY)) || 0; } catch (error) {}
      if (legacy) {
        try {
          localStorage.setItem(identity.localKey, String(legacy));
          localStorage.removeItem(PRESENCE_KEY);
        } catch (error) {}
        value = legacy;
      }
    }
    return value;
  }

  function writePresenceLocal(identity, timestamp) {
    try {
      localStorage.setItem(identity.localKey, String(timestamp));
    } catch (error) {}
  }

  function presenceGapDays(last, now = Date.now()) {
    if (!last) return 0;
    const from = new Date(last);
    const to = new Date(now);
    const fromDay = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime();
    const toDay = new Date(to.getFullYear(), to.getMonth(), to.getDate()).getTime();
    return Math.max(0, Math.round((toDay - fromDay) / 86400000));
  }

  function presenceText(days) {
    if (days <= 0) return "今天也来了。时间没有走远。";
    if (days === 1) return "昨天来过。这里仍留着一点余温。";
    if (days < 7) return `${days} 天没见。字卡还在原来的位置。`;
    if (days < 30) return `${days} 天没见。没有催促，只是记得你。`;
    return "一个月了。这里一直亮着一盏小灯。";
  }

  function recordLoginDay() {
    const presence = state.presence || (state.presence = {});
    const today = calendarTodayKey();
    const previous = calendarIsKey(presence.lastLoginDate) ? String(presence.lastLoginDate) : "";
    const gap = previous ? calendarDiffDays(previous, today) : 0;
    const now = Date.now();
    let changed = false;
    if (!presence.firstLoginAt) {
      presence.firstLoginAt = now;
      changed = true;
    }
    presence.lastLoginAt = now;
    if (previous !== today) {
      presence.loginDays = Math.max(0, Number(presence.loginDays) || 0) + 1;
      presence.streak = previous && gap === 1 ? (Number(presence.streak) || 1) + 1 : 1;
      presence.lastLoginDate = today;
      presence.loginLog = Array.from(new Set([
        ...(Array.isArray(presence.loginLog) ? presence.loginLog : []),
        today
      ])).slice(-60);
      changed = true;
    }
    if (changed) saveState(true);
    if (currentApp === "presence") renderPresenceApp();
  }

  function presenceCardMarkup() {
    if (!presenceState.ready) return "";
    const days = presenceState.gapDays;
    return `
      <article class="card-item card-item--time" aria-label="时间">
        <div class="card-main">
          <div class="card-topline">
            <i class="card-group-dot"></i>
            <span>时间</span>
          </div>
          <div class="card-text">${escapeHTML(presenceText(days))}</div>
        </div>
      </article>
    `;
  }

  function renderHomeGap() {
    const presence = $("#home-presence");
    const legacy = $("#home-gap");
    const days = presenceState.gapDays;
    const ready = presenceState.ready;
    const text = days <= 0
      ? "今天来过"
      : days === 1
        ? "昨天来过"
        : days < 30
          ? `${days} 天没见`
          : "一个月没见";
    if (presence) {
      presence.hidden = !ready;
      presence.classList.toggle("is-away", days > 0);
      presence.innerHTML = ready ? `<i></i><span>${escapeHTML(text)}</span>` : "";
    }
    if (legacy) {
      legacy.hidden = !ready || days <= 0;
      legacy.innerHTML = legacy.hidden ? "" : `<i></i><span>${escapeHTML(days === 1 ? "昨天来过" : `${days} 天没见`)}</span>`;
    }
  }

  function refreshPresenceViews() {
    renderHomeGap();
    if (currentApp === "library") renderLibrary();
    if (currentApp === "presence") renderPresenceApp();
  }

  function renderPresenceApp() {
    const container = $("#presence-content");
    if (!container) return;
    const days = presenceState.gapDays;
    const identity = presenceIdentity();
    const unit = days <= 0 ? "今天" : days === 1 ? "昨天" : "天";
    const presence = state.presence || {};
    const loginDays = Math.max(0, Number(presence.loginDays) || 0);
    const streak = Math.max(0, Number(presence.streak) || 0);
    const firstKey = presence.firstLoginAt ? calendarKeyOf(new Date(presence.firstLoginAt)) : "";
    const today = calendarTodayKey();
    const logged = new Set(Array.isArray(presence.loginLog) ? presence.loginLog : []);
    const week = Array.from({ length: 7 }, (_, index) => {
      const key = calendarAddDays(today, index - 6);
      const weekday = CALENDAR_WEEK_LABELS[calendarDateOf(key).getDay()] || "";
      return { key, weekday, on: logged.has(key) };
    });
    container.innerHTML = `
      <div class="presence-hero">
        <div class="presence-days">${days}</div>
        <div class="presence-unit">${unit}</div>
      </div>
      <div class="presence-login-card">
        <div class="presence-login-head"><span>登录记录</span><b>${loginDays} 天</b></div>
        <div class="presence-login-meta">
          <span>连续 ${streak} 天</span>
          <small>${firstKey ? `初次登录 ${firstKey}` : "刚刚开始记录"}</small>
        </div>
        <div class="presence-login-week" aria-label="最近七天登录">
          ${week.map((day) => `
            <span class="${day.on ? "is-on" : ""}${day.key === today ? " is-today" : ""}" title="${day.key}">
              <i></i><small>${day.weekday}</small>
            </span>
          `).join("")}
        </div>
      </div>
      ${presenceCardMarkup()}
      <div class="presence-identity-row">
        <span>${escapeHTML(identity.label)} · ${state.settings.presenceEndpoint ? "云端" : "本机"}</span>
        <button type="button" data-presence-config>同步设置</button>
      </div>
    `;
  }

  function bindPresenceApp() {
    $("#presence-app-settings")?.addEventListener("click", openPresenceSheet);
    $("#presence-content")?.addEventListener("click", (event) => {
      if (event.target.closest("[data-presence-config]")) openPresenceSheet();
    });
  }

  function presenceCloudUrl(identity) {
    const endpoint = String(state.settings.presenceEndpoint || "").trim();
    if (!endpoint) return "";
    try {
      const url = new URL(endpoint);
      if (identity.mode === "room") url.searchParams.set("roomCode", identity.value);
      else url.searchParams.set("userId", identity.value);
      return url.toString();
    } catch (error) {
      return "";
    }
  }

  async function getCloudPresence(identity = presenceIdentity()) {
    const requestUrl = presenceCloudUrl(identity);
    if (!requestUrl) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    try {
      const response = await fetch(requestUrl, { method: "GET", cache: "no-store", signal: controller.signal });
      if (!response.ok) return null;
      const data = await response.json();
      const last = Number(data && data.last);
      return Number.isFinite(last) && last > 0 ? last : null;
    } catch (error) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function putCloudPresence(timestamp, identity = presenceIdentity()) {
    const requestUrl = presenceCloudUrl(identity);
    if (!requestUrl) return;
    try {
      const response = await fetch(requestUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ last: Number(timestamp) || Date.now() }),
        cache: "no-store",
        keepalive: true
      });
      presenceState.cloud = response.ok;
    } catch (error) {
      presenceState.cloud = false;
    }
  }

  function scheduleCloudPresence(timestamp) {
    if (!String(state.settings.presenceEndpoint || "").trim()) return;
    const identity = presenceIdentity();
    clearTimeout(presenceCloudTimer);
    presenceCloudTimer = setTimeout(() => {
      if (presenceIdentity().key === identity.key) putCloudPresence(timestamp, identity);
    }, 900);
  }

  function touchPresence(timestamp = Date.now(), options = {}) {
    const value = Number(timestamp) || Date.now();
    const identity = presenceIdentity();
    state.presence = Object.assign({}, state.presence || {}, { last: value, identity: identity.key });
    writePresenceLocal(identity, value);
    saveState();
    if (options.cloud !== false) scheduleCloudPresence(value);
  }

  async function initPresence() {
    const token = ++presenceInitToken;
    const now = Date.now();
    const identity = presenceIdentity();
    const localLast = readPresenceLocal(identity);
    const stateLast = state.presence && state.presence.identity === identity.key
      ? Number(state.presence.last) || 0
      : 0;
    const last = Math.max(localLast, stateLast);

    presenceState = {
      last,
      gapDays: presenceGapDays(last, now),
      ready: true,
      cloud: false,
      identityKey: identity.key
    };
    renderHomeGap();
    if (currentApp === "library") renderLibrary();

    // Record this visit immediately in the same identity, then reconcile with cloud.
    state.presence = Object.assign({}, state.presence || {}, { last: now, identity: identity.key });
    writePresenceLocal(identity, now);
    saveState();

    const cloudLast = await getCloudPresence(identity);
    if (token !== presenceInitToken) return;
    if (cloudLast && cloudLast > last && cloudLast <= now) {
      presenceState.cloud = true;
      presenceState.gapDays = presenceGapDays(cloudLast, now);
      refreshPresenceViews();
    }
    if (String(state.settings.presenceEndpoint || "").trim()) {
      putCloudPresence(now, identity);
    }
  }

  function openPresenceSheet() {
    const identity = presenceIdentity();
    const api = showSheet({
      title: "时间感知",
      body: `
        <div class="sheet-form">
          <div class="sheet-field">
            <span>当前身份</span>
            <div class="presence-identity">${escapeHTML(identity.label)}</div>
          </div>
          <label class="sheet-field">
            <span>同步地址</span>
            <input class="sheet-input" id="presence-endpoint-input" type="url" value="${escapeAttr(state.settings.presenceEndpoint || "")}" placeholder="https://…" spellcheck="false">
          </label>
          <label class="sheet-field">
            <span>房间码</span>
            <input class="sheet-input" id="presence-room-input" type="text" maxlength="32" value="${escapeAttr(state.settings.presenceRoom || "")}" placeholder="留空使用自动身份" autocomplete="off" spellcheck="false">
          </label>
          ${state.settings.presenceRoom ? `<button type="button" class="field-action" data-presence-clear>${icons.close}<span>清空房间码</span></button>` : ""}
        </div>
        <div class="sheet-buttons">
          <button type="button" data-presence-cancel>取消</button>
          <button type="button" class="is-primary" data-presence-save>保存</button>
        </div>
      `,
      onMount: (body) => {
        $("[data-presence-cancel]", body).addEventListener("click", () => api.close());
        $("[data-presence-clear]", body)?.addEventListener("click", () => {
          state.settings.presenceRoom = "";
          saveState();
          api.close();
          initPresence();
          switchModuleScope();
          renderSettings();
          showToast("已回到自动身份");
        });
        $("[data-presence-save]", body).addEventListener("click", () => {
          const endpoint = $("#presence-endpoint-input", body).value.trim();
          const rawRoom = $("#presence-room-input", body).value.trim();
          if (rawRoom && !PRESENCE_ROOM_RE.test(rawRoom)) {
            showToast("房间码格式不支持");
            return;
          }
          state.settings.presenceEndpoint = endpoint;
          state.settings.presenceRoom = rawRoom;
          saveState();
          api.close();
          initPresence();
          switchModuleScope();
          renderSettings();
          showToast(rawRoom ? "已进入房间" : "已回到自动身份");
        });
      }
    });
    return api;
  }

  /* ————— 模块数据：按身份隔离、云端同步与本地降级 ————— */

  const MODULE_NAMES = ["chat", "stickers", "wallet", "moments", "letters", "wheel", "status"];
  let activeModuleScope = "";
  let moduleCacheTimer = 0;
  const modulePushTimers = {};
  let moduleSyncToken = 0;

  function moduleIdentity() {
    const identity = presenceIdentity();
    if (identity.mode === "room") {
      return { mode: "room", value: identity.value, scope: `room:${identity.value}` };
    }
    return { mode: "user", value: identity.value, scope: `user:${identity.value}` };
  }

  function moduleBundle() {
    return {
      chat: {
        messages: state.messages,
        redPackets: state.redPackets,
        partnerActivity: state.partnerActivity,
        updatedAt: Number(state.moduleUpdatedAt.chat) || 0
      },
      stickers: {
        custom: state.stickers.custom,
        updatedAt: Number(state.moduleUpdatedAt.stickers) || 0
      },
      wallet: {
        ledger: state.wallet.ledger,
        updatedAt: Number(state.moduleUpdatedAt.wallet) || 0
      },
      moments: {
        items: state.moments,
        meta: state.momentsMeta,
        updatedAt: Number(state.moduleUpdatedAt.moments) || 0
      },
      letters: {
        items: state.letters,
        config: state.letterConfig,
        updatedAt: Number(state.moduleUpdatedAt.letters) || 0
      },
      wheel: {
        history: state.wheelHistory,
        updatedAt: Number(state.moduleUpdatedAt.wheel) || 0
      },
      status: {
        cards: statusCardPool(),
        current: state.statusState.current,
        cardId: state.statusState.cardId,
        updatedAt: Number(state.moduleUpdatedAt.status) || 0
      }
    };
  }

  function moduleData(module) {
    return moduleBundle()[module] || {};
  }

  function mergeRecordLists(localList, remoteList, timeKeys = ["updatedAt", "createdAt", "at"]) {
    const map = new Map();
    const stamp = (item) => {
      for (const key of timeKeys) {
        const value = Number(item && item[key]);
        if (value) return value;
      }
      return 0;
    };
    (Array.isArray(localList) ? localList : []).forEach((item) => {
      if (item && item.id) map.set(item.id, item);
    });
    (Array.isArray(remoteList) ? remoteList : []).forEach((item) => {
      if (!item || !item.id) return;
      const current = map.get(item.id);
      if (!current) {
        map.set(item.id, item);
        return;
      }
      if (stamp(item) >= stamp(current)) map.set(item.id, item);
    });
    return Array.from(map.values());
  }

  function mergeLedgerLists(localList, remoteList) {
    const map = new Map();
    (Array.isArray(localList) ? localList : []).forEach((entry) => {
      if (entry && entry.id) map.set(entry.id, entry);
    });
    (Array.isArray(remoteList) ? remoteList : []).forEach((entry) => {
      if (entry && entry.id && !map.has(entry.id)) map.set(entry.id, entry);
    });
    return Array.from(map.values()).sort((a, b) => (Number(a.at) || 0) - (Number(b.at) || 0));
  }

  function applyModuleData(module, data, replace = false) {
    if (!data || typeof data !== "object") return false;
    if (module === "chat") {
      state.messages = replace
        ? (Array.isArray(data.messages) ? data.messages : [])
        : mergeRecordLists(state.messages, data.messages, ["updatedAt", "ts", "createdAt"]);
      state.redPackets = replace
        ? (Array.isArray(data.redPackets) ? data.redPackets : [])
        : mergeRecordLists(state.redPackets, data.redPackets, ["updatedAt", "claimedAt", "createdAt"]);
      if (data.partnerActivity && typeof data.partnerActivity === "object") {
        mergePartnerActivity(data.partnerActivity);
      }
    } else if (module === "stickers") {
      state.stickers.custom = replace
        ? (Array.isArray(data.custom) ? data.custom : [])
        : mergeRecordLists(state.stickers.custom, data.custom, ["createdAt"]);
    } else if (module === "wallet") {
      state.wallet.ledger = replace
        ? (Array.isArray(data.ledger) ? data.ledger : [])
        : mergeLedgerLists(state.wallet.ledger, data.ledger);
    } else if (module === "moments") {
      state.moments = replace
        ? (Array.isArray(data.items) ? data.items : [])
        : mergeRecordLists(state.moments, data.items, ["updatedAt", "createdAt"]);
      if (data.meta && typeof data.meta === "object") {
        state.momentsMeta = {
          seededPartner: !!(state.momentsMeta.seededPartner || data.meta.seededPartner),
          lastPartnerAt: Math.max(Number(state.momentsMeta.lastPartnerAt) || 0, Number(data.meta.lastPartnerAt) || 0),
          nextPartnerAt: Math.max(Number(state.momentsMeta.nextPartnerAt) || 0, Number(data.meta.nextPartnerAt) || 0),
          background: state.momentsMeta.background || (typeof data.meta.background === "string" ? data.meta.background : "")
        };
      }
    } else if (module === "letters") {
      state.letters = replace
        ? (Array.isArray(data.items) ? data.items : [])
        : mergeRecordLists(state.letters, data.items, ["updatedAt", "deliveredAt", "createdAt"]);
      if (!replace && data.config && typeof data.config === "object") {
        const local = state.letterConfig || {};
        state.letterConfig = Object.assign({}, local, {
          nextProactiveAt: Number(local.nextProactiveAt) || Number(data.config.nextProactiveAt) || 0
        });
      }
    } else if (module === "wheel") {
      state.wheelHistory = replace
        ? (Array.isArray(data.history) ? data.history : [])
        : mergeRecordLists(state.wheelHistory, data.history, ["at"]);
    } else if (module === "status") {
      const remoteStamp = Number(data.updatedAt) || 0;
      const localStamp = Number(state.moduleUpdatedAt.status) || 0;
      if (replace || remoteStamp >= localStamp) {
        let group = state.cards.groups.find((item) => item.purpose === "status");
        if (!group) {
          group = { id: uid("group_"), name: "状态", muted: false, purpose: "status" };
          state.cards.groups.push(group);
        }
        state.cards.items = state.cards.items.filter((card) => card.groupId !== group.id);
        (Array.isArray(data.cards) ? data.cards : []).forEach((card, index) => {
          if (!card || !String(card.text || "").trim()) return;
          state.cards.items.push({
            id: card.id || uid("card_"),
            groupId: group.id,
            text: String(card.text).slice(0, 4000),
            muted: false,
            createdAt: Number(card.createdAt) || Date.now() + index
          });
        });
        state.statusCards = [];
        state.statusState = {
          current: String(data.current || ""),
          cardId: data.cardId ? String(data.cardId) : null,
          updatedAt: remoteStamp
        };
      }
    } else {
      return false;
    }
    const remoteStamp = Number(data.updatedAt) || 0;
    if (remoteStamp > (Number(state.moduleUpdatedAt[module]) || 0)) {
      state.moduleUpdatedAt[module] = remoteStamp;
    }
    state = normalizeState(state);
    return true;
  }

  function applyModuleBundle(bundle, replace = false) {
    if (!bundle || typeof bundle !== "object") return;
    MODULE_NAMES.forEach((module) => {
      if (bundle[module]) applyModuleData(module, bundle[module], replace);
    });
  }

  function resetModuleData() {
    const now = Date.now();
    state.messages = [];
    state.redPackets = [];
    state.partnerActivity = { lastPacketAt: 0, lastTransferAt: 0, packetDay: "", packetDayCents: 0 };
    state.stickers = { custom: [] };
    state.wallet = {
      ledger: [{
        id: uid("wallet_"),
        at: now,
        amountCents: 200000,
        direction: "in",
        source: "initial",
        refId: null,
        note: "初始余额"
      }]
    };
    state.moments = [];
    state.momentsMeta = { seededPartner: false, lastPartnerAt: 0, nextPartnerAt: 0, background: "" };
    state.calendar = {
      periods: [],
      todos: [],
      countdowns: [],
      moods: [],
      settings: { cycleLength: 28, periodLength: 5, lastPromptDate: "", snoozedUntil: 0 }
    };
    state.letters = [];
    state.letterConfig = {
      replyMinHours: 8,
      replyMaxHours: 10,
      proactiveMinHours: 18,
      proactiveMaxHours: 42,
      proactiveChance: 35,
      nextProactiveAt: 0
    };
    state.wheelHistory = [];
    const statusGroup = ensureCardGroupByPurpose("status", "状态");
    state.cards.items = state.cards.items.filter((card) => card.groupId !== statusGroup.id);
    createDefaultStatusCards(now).forEach((card) => {
      state.cards.items.push({
        id: uid("card_"),
        groupId: statusGroup.id,
        text: card.text,
        muted: false,
        createdAt: card.createdAt
      });
    });
    state.statusCards = [];
    state.statusState = { current: "", cardId: null, updatedAt: 0 };
    state.moduleUpdatedAt = { chat: 0, stickers: 0, wallet: 0, moments: 0, letters: 0, wheel: 0, status: 0 };
    state.unread = 0;
  }

  function moduleCacheKey(scope) {
    return `ling.modules.${scope}`;
  }

  async function loadModuleCache(scope) {
    if (!scope) return null;
    try {
      const value = await idbGet(moduleCacheKey(scope));
      if (value && typeof value === "object") return value;
    } catch (error) {}
    try {
      const raw = localStorage.getItem(moduleCacheKey(scope));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (error) {
      return null;
    }
  }

  async function saveModuleCache(scope = activeModuleScope) {
    if (!scope) return;
    const bundle = moduleBundle();
    try {
      await idbSet(moduleCacheKey(scope), bundle);
    } catch (error) {}
    try {
      const raw = JSON.stringify(bundle);
      if (raw.length < 4000000) localStorage.setItem(moduleCacheKey(scope), raw);
    } catch (error) {}
  }

  function saveModuleCacheSoon() {
    clearTimeout(moduleCacheTimer);
    moduleCacheTimer = setTimeout(() => saveModuleCache(), 500);
  }

  async function initModuleScope() {
    const scope = moduleIdentity().scope;
    if (!scope) return;
    if (activeModuleScope === scope) return;
    const previousScope = state.moduleScope;
    activeModuleScope = scope;
    const cached = await loadModuleCache(scope);
    if (cached) {
      if (previousScope && previousScope !== scope) resetModuleData();
      applyModuleBundle(cached, false);
      saveState(true);
      if (currentApp === "chat") renderChat({ scroll: false });
      if (currentApp === "moments") renderMoments();
      if (currentApp === "letters") renderLetters();
      if (currentApp === "wallet") renderWallet();
      if (currentApp === "wheel") renderWheel();
    } else {
      if (previousScope && previousScope !== scope) {
        resetModuleData();
        state = normalizeState(state);
        saveState(true);
      }
      saveModuleCacheSoon();
    }
    state.moduleScope = scope;
    saveState();
    updateHomeBadge();
  }

  async function switchModuleScope(force = false) {
    const scope = moduleIdentity().scope;
    if (!force && scope === activeModuleScope) {
      initModuleSync();
      return;
    }
    if (activeModuleScope) await saveModuleCache(activeModuleScope);
    activeModuleScope = scope;
    state.moduleScope = scope;
    const cached = await loadModuleCache(scope);
    if (cached) {
      resetModuleData();
      applyModuleBundle(cached, true);
    } else {
      resetModuleData();
    }
    state = normalizeState(state);
    state.moduleScope = scope;
    saveState(true);
    saveModuleCacheSoon();
    updateHomeBadge();
    if (typeof pickStatus === "function") pickStatus(false);
    if (currentApp === "chat") renderChat({ scroll: false });
    if (currentApp === "moments") renderMoments();
    if (currentApp === "letters") renderLetters();
    if (currentApp === "wallet") renderWallet();
    if (currentApp === "wheel") renderWheel();
    if (typeof processLetters === "function") processLetters();
    initModuleSync();
  }

  function moduleCloudUrl(module) {
    const endpoint = String(state.settings.presenceEndpoint || "").trim();
    if (!endpoint) return "";
    try {
      const identity = moduleIdentity();
      const url = new URL(endpoint);
      url.searchParams.set("module", module);
      if (identity.mode === "room") url.searchParams.set("roomCode", identity.value);
      else url.searchParams.set("userId", identity.value);
      return url.toString();
    } catch (error) {
      return "";
    }
  }

  async function pullModule(module, token) {
    const requestUrl = moduleCloudUrl(module);
    if (!requestUrl) return false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2600);
    try {
      const response = await fetch(requestUrl, { method: "GET", cache: "no-store", signal: controller.signal });
      if (!response.ok) return false;
      const payload = await response.json();
      if (token !== moduleSyncToken) return false;
      if (!payload || !payload.data || typeof payload.data !== "object") return false;
      applyModuleData(module, payload.data, false);
      return true;
    } catch (error) {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  async function pushModule(module) {
    const requestUrl = moduleCloudUrl(module);
    if (!requestUrl) return false;
    const stamp = Number(state.moduleUpdatedAt[module]) || Date.now();
    try {
      const response = await fetch(requestUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: moduleData(module), updatedAt: stamp }),
        cache: "no-store"
      });
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  function queueModulePush(module, delay = 900) {
    if (!moduleCloudUrl(module)) return;
    clearTimeout(modulePushTimers[module]);
    modulePushTimers[module] = setTimeout(() => {
      pushModule(module);
    }, delay);
  }

  function markModule(module) {
    if (!MODULE_NAMES.includes(module)) return;
    state.moduleUpdatedAt[module] = Date.now();
    saveState();
    saveModuleCacheSoon();
    queueModulePush(module);
  }

  async function initModuleSync() {
    if (!String(state.settings.presenceEndpoint || "").trim()) return;
    const token = ++moduleSyncToken;
    await Promise.all(MODULE_NAMES.map((module) => pullModule(module, token)));
    if (token !== moduleSyncToken) return;
    saveState(true);
    saveModuleCacheSoon();
    updateHomeBadge();
    if (currentApp === "chat") renderChat({ scroll: false });
    if (currentApp === "moments") renderMoments();
    if (currentApp === "letters") renderLetters();
    if (currentApp === "wallet") renderWallet();
    if (currentApp === "wheel") renderWheel();
    if (typeof processLetters === "function") processLetters();
    if (typeof pickStatus === "function") pickStatus(false);
    MODULE_NAMES.forEach((module, index) => {
      queueModulePush(module, 1200 + index * 120);
    });
  }

  function showToast(message, duration = 2100) {
    const root = $("#toast-root");
    if (!root) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    root.appendChild(toast);
    setTimeout(() => {
      toast.classList.add("is-leaving");
      setTimeout(() => toast.remove(), 280);
    }, duration);
  }

  let sheetState = null;
  let sheetToken = 0;

  function closeSheet(immediate = false) {
    if (!sheetState) return;
    const previous = sheetState;
    sheetState = null;
    previous.root.classList.remove("is-open");
    const token = sheetToken;
    const cleanup = () => {
      if (token !== sheetToken || sheetState) return;
      if (previous.root && previous.root.parentNode) previous.root.innerHTML = "";
    };
    if (immediate) cleanup();
    else setTimeout(cleanup, 480);
    if (typeof previous.onDismiss === "function") previous.onDismiss();
  }

  function showSheet(options = {}) {
    if (sheetState) closeSheet(true);
    sheetToken += 1;
    const root = $("#modal-root");
    if (!root) return null;
    const title = options.title || "";
    const body = options.body || "";
    const className = options.className ? ` ${options.className}` : "";
    root.innerHTML = `
      <div class="modal-backdrop"></div>
      <div class="modal-sheet${className}">
        <div class="sheet-grabber"></div>
        <div class="sheet-head">
          <div class="sheet-title">${escapeHTML(title)}</div>
          <button class="sheet-close" type="button" aria-label="关闭">${icons.close}</button>
        </div>
        <div class="sheet-body">${body}</div>
      </div>
    `;
    const sheet = $(".modal-sheet", root);
    const bodyEl = $(".sheet-body", root);
    const api = {
      root,
      sheet,
      body: bodyEl,
      close: () => {
        if (sheetState && sheetState.api === api) closeSheet();
      }
    };
    const dismiss = () => {
      if (options.dismissible === false) return;
      api.close();
    };
    $(".modal-backdrop", root).addEventListener("click", dismiss);
    $(".sheet-close", root).addEventListener("click", dismiss);
    sheetState = { root, api, onDismiss: options.onDismiss };
    requestAnimationFrame(() => root.classList.add("is-open"));
    if (typeof options.onMount === "function") options.onMount(bodyEl, api);
    return api;
  }

  function confirmSheet(options = {}) {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        closeSheet();
        resolve(result);
      };
      showSheet({
        title: options.title || "请确认",
        body: `
          <p class="sheet-message">${escapeHTML(options.message || "")}</p>
          <div class="sheet-buttons">
            <button type="button" data-confirm="no">${escapeHTML(options.cancelText || "取消")}</button>
            <button type="button" class="${options.danger ? "is-danger" : "is-primary"}" data-confirm="yes">${escapeHTML(options.confirmText || "确定")}</button>
          </div>
        `,
        onDismiss: () => {
          if (!settled) {
            settled = true;
            resolve(false);
          }
        },
        onMount: (body) => {
          $('[data-confirm="no"]', body).addEventListener("click", () => finish(false));
          $('[data-confirm="yes"]', body).addEventListener("click", () => finish(true));
        }
      });
    });
  }

  function showActions(title, actions = []) {
    showSheet({
      title,
      className: "modal-sheet--actions",
      body: `<div class="sheet-actions">${actions.map((action, index) => `
        <button type="button" class="sheet-action${action.danger ? " is-danger" : ""}" data-action-index="${index}">
          ${action.icon || ""}<span>${escapeHTML(action.label)}</span>${action.meta ? `<small>${escapeHTML(action.meta)}</small>` : ""}
        </button>
      `).join("")}</div>`,
      onMount: (body) => {
        $$("[data-action-index]", body).forEach((button) => {
          button.addEventListener("click", () => {
            const action = actions[Number(button.dataset.actionIndex)];
            closeSheet();
            if (action && typeof action.onClick === "function") setTimeout(action.onClick, 80);
          });
        });
      }
    });
  }

  function showPrompt(options = {}) {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (value) => {
        if (settled) return;
        settled = true;
        closeSheet();
        resolve(value);
      };
      showSheet({
        title: options.title || "",
        body: `
          <div class="sheet-form">
            ${options.label ? `<label class="sheet-field"><span>${escapeHTML(options.label)}</span></label>` : ""}
            <input class="sheet-input" id="prompt-input" value="${escapeAttr(options.value || "")}" placeholder="${escapeAttr(options.placeholder || "")}" autocomplete="off">
          </div>
          <div class="sheet-buttons">
            <button type="button" data-prompt="cancel">取消</button>
            <button type="button" class="is-primary" data-prompt="save">${escapeHTML(options.confirmText || "保存")}</button>
          </div>
        `,
        onDismiss: () => {
          if (!settled) {
            settled = true;
            resolve(null);
          }
        },
        onMount: (body) => {
          const input = $("#prompt-input", body);
          setTimeout(() => {
            input.focus();
            input.select();
          }, 280);
          input.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              finish(input.value.trim());
            }
          });
          $('[data-prompt="cancel"]', body).addEventListener("click", () => finish(null));
          $('[data-prompt="save"]', body).addEventListener("click", () => finish(input.value.trim()));
        }
      });
    });
  }

  function chooseFile(accept, callback) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.style.position = "fixed";
    input.style.left = "-9999px";
    document.body.appendChild(input);
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (file) callback(file);
      setTimeout(() => input.remove(), 500);
    });
    input.click();
  }

  function chooseFiles(accept, callback) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.multiple = true;
    input.style.position = "fixed";
    input.style.left = "-9999px";
    document.body.appendChild(input);
    input.addEventListener("change", () => {
      const files = Array.from(input.files || []);
      if (files.length) callback(files);
      setTimeout(() => input.remove(), 500);
    });
    input.click();
  }

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function loadImageElement(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
  }

  async function imageFileToDataURL(file, maxSize = 1600, quality = 0.84) {
    const original = await readFileAsDataURL(file);
    if (!original.startsWith("data:image/")) throw new Error("not-image");
    const image = await loadImageElement(original);
    if (image.width <= maxSize && image.height <= maxSize && original.length < 1600000) return original;
    const ratio = Math.min(1, maxSize / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", quality);
  }

  function downloadFile(filename, content, mime = "application/json") {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1800);
  }

  function originFromElement(element) {
    if (!element) return null;
    const phone = $("#phone");
    if (!phone) return null;
    const rect = element.getBoundingClientRect();
    const base = phone.getBoundingClientRect();
    return {
      x: clamp(((rect.left + rect.width / 2 - base.left) / base.width) * 100, 0, 100),
      y: clamp(((rect.top + rect.height / 2 - base.top) / base.height) * 100, 0, 100)
    };
  }

  function pushNav(app, detail = null, originElement = null) {
    if (currentApp === app && currentDetail === detail) return;
    const origin = originFromElement(originElement) || { x: 50, y: 50 };
    history.pushState({ ling: { app, detail } }, "", location.href);
    applyNav({ app, detail }, origin);
  }

  function goBack() {
    const current = history.state && history.state.ling;
    if (current && (current.app || current.detail)) {
      history.back();
    } else {
      applyNav({ app: null, detail: null });
    }
  }

  function applyNav(next, origin = null) {
    const previousApp = currentApp;
    currentApp = next.app || null;
    currentDetail = next.detail || null;
    const home = $("#home");
    $$(".app").forEach((screen) => {
      const name = screen.id.replace(/^app-/, "");
      if (name !== currentApp) screen.classList.remove("is-open");
    });
    if (currentApp) {
      const screen = $(`#app-${currentApp}`);
      if (screen) {
        if (previousApp !== currentApp) screen.style.zIndex = String(++navZ);
        if (origin) {
          screen.style.setProperty("--ox", `${origin.x}%`);
          screen.style.setProperty("--oy", `${origin.y}%`);
        }
        screen.classList.add("is-open");
      }
      home?.classList.add("is-behind");
      if (currentApp === "chat") {
        hideMessagePopup();
        clearChatQuote();
        chatView = "list";
        chatStagingMode = false;
        chatRenderLimit = 80;
        activeChatThread = partnerIsVisible()
          ? "partner"
          : (state.profile.group.members[0] ? state.profile.group.members[0].id : "partner");
        ensurePartnerEconomy();
        processPartnerRecalls();
        if (chatEntryThread && (chatEntryThread !== "partner" || partnerIsVisible())) {
          activeChatThread = chatEntryThread;
          chatView = "thread";
          chatEntryThread = null;
        }
        renderChatView();
        if (!userReadTimer) scheduleUserRead();
      } else if (currentApp === "library") {
        libraryUi.search = "";
        const searchRow = $("#library-search-row");
        if (searchRow) searchRow.hidden = true;
        renderLibrary();
        document.title = "自定义回复 · Z";
      } else if (currentApp === "moments") {
        momentsUi.limit = 6;
        maybeGeneratePartnerMoment(true);
        processMomentReactions();
        renderMoments();
        document.title = "朋友圈 · Z";
      } else if (currentApp === "calendar") {
        calendarUi.month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        renderCalendar();
        setTimeout(maybeShowCalendarPrompt, 420);
        document.title = "日历 · Z";
      } else if (currentApp === "notes") {
        notesUi.editingId = null;
        notesUi.draftIsNew = false;
        notesUi.focusTitle = false;
        notesUi.tab = "diary";
        renderNotes();
        document.title = "日记 · Z";
      } else if (currentApp === "phone") {
        renderPhone();
        document.title = "他的手机 · Z";
      } else if (currentApp === "questions") {
        renderQuestions();
        document.title = "提问 · Z";
      } else if (currentApp === "beside") {
        besideEnter();
        document.title = "在你身边 · Z";
      } else if (currentApp === "tarot") {
        resetTarot();
        document.title = `${tarotDeckLabel()} · Z`;
      } else if (currentApp === "divination") {
        document.title = "占卜 · Z";
      } else if (currentApp === "letters") {
        lettersUi.open = null;
        renderLetters();
        document.title = "写信 · Z";
      } else if (currentApp === "wheel") {
        renderWheel();
        document.title = "转盘 · Z";
      } else if (currentApp === "wallet") {
        renderWallet();
        document.title = "余额 · Z";
      } else if (currentApp === "shop") {
        renderShop();
        maybePartnerProxyRequest();
        document.title = "商城 · Z";
      } else if (currentApp === "warehouse") {
        renderWarehouse();
        document.title = "礼物柜 · Z";
      } else if (currentApp === "music") {
        renderMusic();
        document.title = "音乐 · Z";
      } else if (currentApp === "roles") {
        renderRoles();
        document.title = "通讯录 · Z";
      } else if (currentApp === "profile") {
        renderProfileApp();
        document.title = profileUi.view === "moments" ? "朋友圈 · Z" : "详细资料 · Z";
      } else if (currentApp === "sound") {
        renderSoundApp();
        document.title = "通知 · Z";
      } else if (currentApp === "data") {
        renderDataApp();
        document.title = "数据 · Z";
      } else if (currentApp === "calls") {
        renderCalls();
        document.title = "通话记录 · Z";
      } else if (currentApp === "weather") {
        renderWeather();
        refreshWeatherIfNeeded();
        document.title = "天气 · Z";
      } else if (currentApp === "presence") {
        renderPresenceApp();
        document.title = "时间感知 · Z";
      } else if (currentApp === "widgets") {
        renderWidgets();
        document.title = "插件 · Z";
      } else if (currentApp === "settings") {
        renderSettings();
        document.title = currentDetail ? "设置 · Z" : "设置 · Z";
      }
    } else {
      home?.classList.remove("is-behind");
      document.title = "Z";
      renderHome();
    }
    if (previousApp === "chat" && currentApp !== "chat") {
      setChatMoreOpen(false);
      stopVoicePlayback();
      setVoiceMode(false, { focus: false, silent: true });
    }
    if (previousApp === "moments" && currentApp !== "moments") closeMomentCommentDock();
    if (previousApp === "notes" && currentApp !== "notes") {
      const draft = noteById(notesUi.editingId);
      if (draft && notesUi.draftIsNew && !draft.title.trim() && !draft.body.trim()
        && !(draft.images && draft.images.length) && !(draft.stickers && draft.stickers.length)) {
        state.notes.items = state.notes.items.filter((item) => item.id !== draft.id);
        saveState();
      }
      notesUi.editingId = null;
      notesUi.draftIsNew = false;
    }
    if (previousApp === "beside" && currentApp !== "beside") besideExit();
    if (currentApp !== "profile" && currentApp !== "chat") chatEntryThread = null;
    syncMusicUi();
    applyChromeModes();
    if (!currentApp) {
      updateClock();
      if (state.widgets.some((widget) => widget.type === "calendar")) renderHomeWidgets();
    }
  }

  if (systemTheme) {
    const onSystemTheme = () => {
      if (state.settings.theme === "auto") applyTheme();
    };
    if (systemTheme.addEventListener) systemTheme.addEventListener("change", onSystemTheme);
    else if (systemTheme.addListener) systemTheme.addListener(onSystemTheme);
  }

  /* ————— 对话 ————— */

  let selectedMessageId = null;
  let chatQuote = null;
  let userReadTimer = 0;
  let userReadDueAt = 0;
  let replyState = { active: false, typing: false, timers: [] };
  let pendingAutoReply = false;
  let activeTimer = 0;
  let chatVoice = {
    mode: false,
    stream: null,
    recorder: null,
    chunks: [],
    holdActive: false,
    cancel: false,
    discard: false,
    silent: false,
    tooShort: false,
    startedAt: 0,
    startY: 0,
    timer: 0
  };
  let voiceAudio = null;
  let voicePlayingId = null;
  let chatMoreOpen = false;
  const VOICE_KEYBOARD_ICON = '<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="6.5" width="17" height="11" rx="2.6" stroke="currentColor" stroke-width="1.2"/><path d="M7 10h.01M10 10h.01M13 10h.01M16 10h.01M7 13h.01M10 13h6.2M16.5 13h.5M8 16h8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

  function groupIsActive() {
    return activeChatThread === "group"
      && !!state.profile.group.enabled
      && Array.isArray(state.profile.group.members)
      && state.profile.group.members.length > 0;
  }

  function threadIdOfMessage(message) {
    return message.threadId || (message.memberId ? "group" : "partner");
  }

  function visibleMessages() {
    return state.messages.filter((message) => !message.deletedAt && threadIdOfMessage(message) === activeChatThread);
  }

  function activeGroupMembers() {
    const all = state.profile.group.members || [];
    const ids = Array.isArray(state.profile.group.memberIds) ? state.profile.group.memberIds : [];
    const selected = ids.length ? all.filter((member) => ids.includes(member.id)) : all;
    return selected.length ? selected : all;
  }

  function memberById(id) {
    return state.profile.group.members.find((member) => member.id === id) || null;
  }

  function senderForMessage(message) {
    if (message.memberId) {
      const member = memberById(message.memberId);
      if (member) return member;
    }
    return state.profile.partner;
  }

  function avatarStackMarkup(members, fallback) {
    const list = (members || []).slice(0, 3);
    if (!list.length) return avatarMarkup(state.profile.partner, { fallback });
    return `<span class="avatar-stack">${list.map((member, index) => avatarMarkup(member, {
      size: "avatar--xs",
      fallback: member.name.slice(0, 1),
      className: `stack-${index}`
    })).join("")}</span>`;
  }

  function chatThreadIds() {
    const list = partnerIsVisible() ? ["partner"] : [];
    state.profile.group.members.forEach((member) => list.push(member.id));
    if (state.profile.group.enabled && activeGroupMembers().length >= 2) list.push("group");
    return list;
  }

  function threadMessages(threadId) {
    return state.messages.filter((message) => !message.deletedAt && threadIdOfMessage(message) === threadId);
  }

  function threadLastMessage(threadId) {
    const list = threadMessages(threadId);
    return list.length ? list[list.length - 1] : null;
  }

  function chatListRowMarkup(threadId) {
    const isGroup = threadId === "group";
    const person = isGroup ? null : (threadId === "partner" ? state.profile.partner : memberById(threadId));
    if (!isGroup && !person) return "";
    const name = isGroup ? (state.profile.group.name || "群聊") : (person.name || "对方");
    const last = threadLastMessage(threadId);
    const preview = last ? messagePreview(last) : (isGroup ? "还没有消息" : "开始聊天吧");
    const time = last ? momentTimeText(last.ts) : "";
    const unread = threadId === "partner" ? Number(state.unread) || 0 : 0;
    const avatar = isGroup
      ? avatarStackMarkup(activeGroupMembers(), "群")
      : avatarMarkup(person, { fallback: name.slice(0, 1) });
    const pinned = (state.chatPins || []).includes(threadId);
    return `
      <div class="chat-swipe${pinned ? " is-pinned" : ""}" data-swipe-thread="${escapeAttr(threadId)}">
        <div class="chat-swipe-actions">
          <button type="button" data-chat-pin="${escapeAttr(threadId)}">${pinned ? "取消置顶" : "置顶"}</button>
          <button type="button" class="is-danger" data-chat-delete="${escapeAttr(threadId)}">删除</button>
        </div>
        <button type="button" class="chat-list-item" data-chat-thread="${escapeAttr(threadId)}">
          <span class="chat-list-avatar">${avatar}</span>
          <span class="chat-list-copy">
            <b>${pinned ? '<i class="chat-pin-mark">置顶</i>' : ""}${escapeHTML(name)}</b>
            <small>${escapeHTML(preview)}</small>
          </span>
          <span class="chat-list-side">
            <time>${escapeHTML(time)}</time>
            ${unread ? `<i class="chat-list-badge">${unread > 99 ? "99+" : unread}</i>` : ""}
          </span>
        </button>
      </div>
    `;
  }

  function renderChatList() {
    const list = $("#chat-list");
    if (!list) return;
    const mottoEl = $("#chat-list-motto");
    if (mottoEl) {
      const pool = mottoCardPool();
      mottoEl.textContent = pool.length ? pick(pool).text : "";
      mottoEl.hidden = !pool.length;
    }
    const ids = chatThreadIds();
    const rows = ids.map((id, index) => ({ id, index, last: threadLastMessage(id) }))
      .sort((a, b) => {
        const ap = (state.chatPins || []).includes(a.id) ? 1 : 0;
        const bp = (state.chatPins || []).includes(b.id) ? 1 : 0;
        if (ap !== bp) return bp - ap;
        const at = a.last ? a.last.ts : 0;
        const bt = b.last ? b.last.ts : 0;
        if (at !== bt) return bt - at;
        return a.index - b.index;
      });
    const html = rows.map((row) => chatListRowMarkup(row.id)).filter(Boolean).join("");
    list.innerHTML = html || `<div class="empty-state chat-list-empty"><p>还没有对话</p><small>去通讯录添加联系人</small></div>`;
  }

  function toggleChatPin(threadId) {
    const pins = state.chatPins || [];
    const next = pins.includes(threadId) ? pins.filter((id) => id !== threadId) : [threadId, ...pins];
    state.chatPins = next.slice(0, 30);
    saveState();
    renderChatList();
    showToast(next.includes(threadId) ? "已置顶" : "已取消置顶");
  }

  function deleteChatThread(threadId) {
    const label = threadId === "group"
      ? (state.profile.group.name || "群聊")
      : ((threadId === "partner" ? state.profile.partner : memberById(threadId)) || {}).name || "对话";
    confirmSheet({
      title: "删除对话",
      message: `删除与「${label}」的聊天记录？`,
      confirmText: "删除",
      danger: true
    }).then((ok) => {
      if (!ok) return;
      state.messages = state.messages.filter((message) => threadIdOfMessage(message) !== threadId);
      state.chatPins = (state.chatPins || []).filter((id) => id !== threadId);
      if (state.chatStaging) delete state.chatStaging[threadId];
      if (threadId === "group") state.profile.group.enabled = false;
      if (activeChatThread === threadId) {
        activeChatThread = "partner";
        chatView = "list";
      }
      markModule("chat");
      saveState();
      renderChatList();
      if (currentApp === "chat" && chatView === "thread") renderChatView();
      showToast("对话已删除");
    });
  }

  function openGroupBuilder() {
    const group = state.profile.group;
    const members = group.members || [];
    if (members.length < 2) {
      showToast("至少需要 2 位联系人才能创建群聊");
      return;
    }
    const preselected = group.enabled
      ? (group.memberIds && group.memberIds.length ? group.memberIds.slice() : members.map((member) => member.id))
      : (group.memberIds || []).slice();
    const selected = new Set(preselected);
    const api = showSheet({
      title: "发起群聊",
      className: "modal-sheet--tall",
      body: `
        <p class="sheet-message">选择要拉进群聊的角色，至少 2 位。</p>
        <label class="sheet-field"><span>群聊名称</span><input class="sheet-input" id="group-builder-name" type="text" maxlength="40" value="${escapeAttr(group.name)}" placeholder="给群聊起个名字" autocomplete="off"></label>
        <div class="pick-list" data-group-pick-list>
          ${members.map((member) => `
            <button type="button" class="pick-item${selected.has(member.id) ? " is-active" : ""}" data-group-pick="${member.id}">
              <i class="pick-dot"></i>
              <span>${escapeHTML(member.name)}</span>
              <span class="pick-meta">${escapeHTML(member.region || "")}</span>
            </button>
          `).join("")}
        </div>
        <div class="sheet-buttons">
          <button type="button" data-group-pick-cancel>取消</button>
          <button type="button" class="is-primary" data-group-pick-start>开始群聊</button>
        </div>
      `,
      onMount: (body) => {
        $$("[data-group-pick]", body).forEach((button) => {
          button.addEventListener("click", () => {
            const id = button.dataset.groupPick;
            if (selected.has(id)) selected.delete(id);
            else selected.add(id);
            button.classList.toggle("is-active", selected.has(id));
          });
        });
        $("[data-group-pick-cancel]", body).addEventListener("click", () => api.close());
        $("[data-group-pick-start]", body).addEventListener("click", () => {
          if (selected.size < 2) return showToast("至少选择 2 位角色");
          const nameInput = $("#group-builder-name", body);
          group.name = nameInput ? nameInput.value.trim().slice(0, 40) : group.name;
          group.memberIds = Array.from(selected).slice(0, 12);
          group.enabled = true;
          saveState();
          api.close();
          if (currentApp === "chat") {
            activeChatThread = "group";
            chatView = "thread";
            chatRenderLimit = 80;
            renderChatView();
          } else if (currentApp === "roles") {
            renderRoles();
            chatEntryThread = "group";
            pushNav("chat");
          }
          showToast(`${group.name ? `群聊「${group.name}」` : "群聊"}已开启`);
        });
      }
    });
    return api;
  }

  function openChatThread(threadId) {
    if (threadId !== "partner" && threadId !== "group" && !memberById(threadId)) return;
    if (threadId === "partner" && !partnerIsVisible()) return;
    clearChatQuote();
    activeChatThread = threadId;
    chatView = "thread";
    chatStagingMode = false;
    chatRenderLimit = 80;
    state.unread = 0;
    saveState();
    updateHomeBadge();
    if (activeChatThread === "partner") ensurePartnerEconomy();
    processPartnerRecalls();
    renderChatView();
  }

  function renderChatView() {
    const app = $("#app-chat");
    if (!app) return;
    const isList = chatView === "list";
    app.classList.toggle("is-list", isList);
    const listView = $("#chat-list-view");
    if (listView) listView.hidden = !isList;
    if (isList) {
      renderChatList();
      renderChatStaging();
      document.title = "对话 · Z";
      return;
    }
    if (activeChatThread === "partner" && !partnerIsVisible()) {
      chatView = "list";
      renderChatView();
      return;
    }
    if (activeChatThread === "group" && !groupIsActive() && state.profile.group.enabled) {
      activeChatThread = "group";
    }
    renderChat({ scroll: true, instant: true, enter: true });
    const group = activeChatThread === "group";
    const person = group ? null : (activeChatThread === "partner" ? state.profile.partner : memberById(activeChatThread));
    document.title = group
      ? `${state.profile.group.name || "群聊"} · Z`
      : `${person ? person.name : "对话"} · Z`;
  }

  function renderChatHead() {
    const holder = $("#chat-head-avatar");
    const name = $("#chat-head-name");
    if (!holder || !name) return;
    const mood = $("#chat-head-mood");
    const moodText = $("#chat-head-mood-text");
    if (activeChatThread === "group") {
      const members = activeGroupMembers();
      holder.innerHTML = avatarStackMarkup(members.length ? members : state.profile.group.members, "群");
      name.textContent = state.profile.group.name || "群聊";
      if (mood) mood.hidden = true;
      $("#chat-identity")?.setAttribute("aria-label", "群聊角色");
      $("#chat-identity")?.setAttribute("data-profile", "");
    } else {
      const person = activeChatThread === "partner"
        ? state.profile.partner
        : memberById(activeChatThread) || state.profile.partner;
      holder.innerHTML = avatarMarkup(person, { fallback: (person.name || "林").slice(0, 1) });
      name.textContent = person.name || "对方";
      if (mood && moodText) {
        mood.hidden = false;
        moodText.textContent = person.mood || "心情平静";
      }
      $("#chat-identity")?.setAttribute("aria-label", "对话角色");
      $("#chat-identity")?.setAttribute("data-profile", activeChatThread);
    }
  }

  function messageActionsMarkup(message) {
    const hasText = message.type === "text" && String(message.text || "").trim();
    const canRecall = message.role === "user"
      && !message.recalledAt
      && ["text", "image", "sticker", "voice"].includes(message.type)
      && Date.now() - message.ts <= 120000;
    return `
      <div class="msg-actions">
        ${canRecall ? `<button type="button" class="msg-action" data-msg-action="recall" data-id="${message.id}">撤回</button>` : ""}
        ${hasText ? `<button type="button" class="msg-action" data-msg-action="copy" data-id="${message.id}">复制</button>` : ""}
        ${hasText && message.role === "user" ? `<button type="button" class="msg-action" data-msg-action="card" data-id="${message.id}">存为主字卡</button>` : ""}
        <button type="button" class="msg-action is-danger" data-msg-action="delete" data-id="${message.id}">删除</button>
      </div>
    `;
  }

  function messageMetaMarkup(message) {
    if (message.role === "system") return "";
    const parts = [`<span>${timeText(message.ts)}</span>`];
    if (state.settings.showRead && message.role === "user" && message.read) {
      if (state.settings.readStyle === "shape") {
        parts.push(`<span class="read-state read-state--shape" role="img" aria-label="${escapeAttr(state.settings.readText || "已读")}">${icons.check}</span>`);
      } else {
        parts.push(`<span class="read-state">${escapeHTML(state.settings.readText || "已读")}</span>`);
      }
    }
    return `<div class="msg-meta">${parts.join('<i class="meta-separator"></i>')}</div>`;
  }

  function redPacketCardMarkup(packet, message) {
    if (!packet) {
      return `<div class="bubble bubble--notice">红包已失效</div>`;
    }
    const mine = packet.fromRole === "user";
    const claimed = packet.status === "claimed";
    const showAmount = mine || (claimed && packet.claimedBy === "user");
    let statusText = mine ? "等待对方领取" : "待领取";
    if (claimed) {
      if (packet.claimedBy === "user") statusText = mine ? "自己领取了" : "已领取";
      else statusText = mine ? "对方已领取" : "已领取";
    }
    return `
      <button type="button" class="redpacket-card${claimed ? " is-claimed" : ""}${mine ? " is-mine" : ""}" data-open-redpacket="${packet.id}">
        <span class="redpacket-seal" aria-hidden="true">${mine ? "赠" : "收"}</span>
        <span class="redpacket-copy">
          <b>${escapeHTML(packet.blessing || "恭喜发财")}</b>
          <small>${escapeHTML(statusText)}${packet.status === "unclaimed" && !mine ? " · 点开" : ""}</small>
        </span>
        <span class="redpacket-amount">${showAmount ? moneyText(packet.amountCents) : "待拆"}</span>
      </button>
    `;
  }

  function transferCardMarkup(message) {
    const transfer = message.transfer || { amountCents: 0, note: "", direction: "out" };
    return `
      <div class="transfer-card${transfer.direction === "in" ? " is-in" : ""}">
        <span class="transfer-icon">${icons.move}</span>
        <span class="transfer-copy">
          <b>${transfer.direction === "in" ? "收到转赠" : "转赠给对方"}</b>
          <small>${escapeHTML(transfer.note || (transfer.direction === "in" ? "来自对方" : "余额转赠"))}</small>
        </span>
        <span class="transfer-amount">${transfer.direction === "in" ? "+" : "-"}${moneyText(transfer.amountCents)}</span>
      </div>
    `;
  }

  function giftTotalQuantity(gift) {
    return (gift.items || []).reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
  }

  function giftBillMarkup(gift) {
    const items = Array.isArray(gift.items) ? gift.items : [];
    if (!items.length) return "";
    return `<div class="gift-bill">${items.map((item) => `
      <span class="gift-bill-row">
        <i>${escapeHTML(item.icon || "🎁")}</i>
        <b>${escapeHTML(item.name)}</b>
        <small>×${Number(item.qty) || 1}</small>
      </span>
    `).join("")}</div>`;
  }

  function giftCardView(message, gift) {
    const mode = gift.mode || "in";
    const status = gift.status || (gift.id ? "pending" : "accepted");
    const pending = status === "pending";
    const paid = status === "paid";
    let label = "";
    let note = "";
    if (mode === "out") {
      label = pending ? "等待对方签收" : status === "accepted" ? "对方已签收" : "对方已退回";
      note = "你送出的礼物";
    } else if (mode === "receipt") {
      label = "对方已签收";
      note = gift.noteText || "收下了你的礼物";
    } else if (mode === "proxy") {
      if (gift.direction === "in") {
        label = pending ? "对方想请你代付" : paid ? "已代付" : "已拒绝代付";
      } else {
        label = pending ? "等待对方代付" : paid ? "对方已代付" : "对方拒绝代付";
      }
      note = `代付 ${moneyText(gift.amountCents || 0)}`;
    } else if (mode === "intimate") {
      label = pending ? "想和你一起用" : status === "accepted" ? "一起用了" : "这次先不用";
      note = "同意后消耗 1 件 · 拒绝不减少";
    } else {
      label = pending ? "对方送了你一个礼物" : status === "accepted" ? "已签收礼物" : "已退回礼物";
      note = `${gift.name}${gift.fromName ? ` · 来自 ${gift.fromName}` : ""}`;
    }
    return { mode, status, pending, label, note };
  }

  function questionCardMarkup(message) {
    const question = message.question;
    if (!question) return "";
    const actionable = message.role === "other" && question.asker === "other" && question.status === "pending";
    const statusText = question.status === "pending"
      ? (question.asker === "other" ? "等你回答" : "等待对方回答")
      : question.status === "answered" ? "已回答" : "已拒绝回答";
    return `<div class="question-card${question.status === "pending" ? " is-pending" : ""}${question.status === "answered" ? " is-answered" : ""}${question.status === "declined" ? " is-declined" : ""}">
      <header>
        <span class="question-mark" aria-hidden="true">?</span>
        <b>提问</b>
        <small>${statusText}</small>
      </header>
      <p class="question-text">${escapeHTML(question.text)}</p>
      <div class="question-options">
        ${question.options.map((option) => {
          const picked = question.answerKey === option.key;
          const content = `<i>${option.key}</i><span>${escapeHTML(option.text)}</span>${picked ? `<em>${icons.check}</em>` : ""}`;
          return actionable
            ? `<button type="button" class="question-option" data-question-answer="${escapeAttr(option.key)}" data-question-message="${escapeAttr(message.id)}">${content}</button>`
            : `<span class="question-option${picked ? " is-picked" : ""}">${content}</span>`;
        }).join("")}
      </div>
      ${actionable ? `<button type="button" class="question-decline" data-question-decline="${escapeAttr(message.id)}">拒绝回答</button>` : ""}
    </div>`;
  }

  function weatherMessageCardMarkup(message) {
    const weather = message.weather || {};
    const code = Number(weather.code) || 0;
    const temp = Math.round(Number(weather.temp) || 0);
    const max = Math.round(Number(weather.max) || 0);
    const min = Math.round(Number(weather.min) || 0);
    const precip = Math.round(Number(weather.precip) || 0);
    return `<div class="weather-message-card">
      <div class="weather-message-head">
        <span class="weather-message-icon">${weatherIcon(code)}</span>
        <span class="weather-message-copy">
          <b>${escapeHTML(weather.city || "天气")}</b>
          <small>${escapeHTML(weatherText(code))}</small>
        </span>
        <strong>${temp}°</strong>
      </div>
      <div class="weather-message-meta">
        <span>最高 ${max}°</span>
        <span>最低 ${min}°</span>
        <span>降水 ${precip}%</span>
      </div>
    </div>`;
  }

  function bubbleInnerMarkup(message) {
    if (message.type === "sticker" && message.sticker) {
      return `<img class="sticker-img" src="${escapeAttr(message.sticker.src)}" alt="${escapeAttr(message.sticker.name || "表情")}" loading="lazy" decoding="async">`;
    }
    if (message.type === "image" && message.image) {
      return `<button type="button" class="bubble-image" data-preview-image="${message.id}" aria-label="查看图片">
        <img src="${escapeAttr(message.image.src)}" alt="" loading="lazy" decoding="async"${message.image.width && message.image.height ? ` width="${message.image.width}" height="${message.image.height}"` : ""}>
      </button>`;
    }
    if (message.type === "voice" && message.voice) {
      const duration = Math.max(1, Math.min(60, Math.round(Number(message.voice.duration) || 1)));
      const width = Math.round(96 + Math.min(54, duration * 1.4));
      return `<button type="button" class="voice-message" data-voice-play="${message.id}" style="--voice-width:${width}px" aria-label="播放语音 ${duration} 秒">
        <span class="voice-message-icon" aria-hidden="true">${icons.volume}</span>
        <span class="voice-waveform" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
        <span class="voice-duration">${duration}"</span>
      </button>`;
    }
    if (message.type === "redpacket") {
      return redPacketCardMarkup(state.redPackets.find((packet) => packet.id === message.redPacketId), message);
    }
    if (message.type === "transfer") return transferCardMarkup(message);
    if (message.type === "gift") {
      const gift = message.gift || normalizeGiftPayload({ name: "礼物", icon: "🎁" }) || { name: "礼物", icon: "🎁", items: [], mode: "in" };
      const view = giftCardView(message, gift);
      const classes = [
        "gift-message-card",
        view.mode === "in" ? "" : "gift-message-card--bill",
        view.pending ? "is-pending" : "",
        view.status === "accepted" || view.status === "paid" ? "is-accepted" : "",
        view.status === "declined" ? "is-declined" : ""
      ].filter(Boolean).join(" ");
      let actions = "";
      if (message.role === "other" && view.pending) {
        if (view.mode === "proxy" && gift.direction === "in") {
          actions = `<span class="gift-message-actions">
            <button type="button" data-proxy-decline="${escapeAttr(message.id)}">拒绝</button>
            <button type="button" class="is-primary" data-proxy-pay="${escapeAttr(message.id)}">同意代付</button>
          </span>`;
        } else if (view.mode === "intimate") {
          actions = `<span class="gift-message-actions">
            <button type="button" data-intimate-decline="${escapeAttr(message.id)}">拒绝</button>
            <button type="button" class="is-primary" data-intimate-accept="${escapeAttr(message.id)}">同意</button>
          </span>`;
        } else if (view.mode === "in") {
          actions = `<span class="gift-message-actions">
            <button type="button" data-gift-message-return="${escapeAttr(message.id)}">退回</button>
            <button type="button" class="is-primary" data-gift-message-accept="${escapeAttr(message.id)}">签收</button>
          </span>`;
        }
      }
      if (view.mode === "in") {
        return `<div class="${classes}">
          <span class="gift-message-icon">${escapeHTML(gift.icon || "🎁")}</span>
          <span class="gift-message-copy"><b>${escapeHTML(view.label)}</b><small>${escapeHTML(view.note)}</small></span>
          ${actions}
        </div>`;
      }
      const total = giftTotalQuantity(gift);
      return `<div class="${classes}">
        <div class="gift-message-head">
          <span class="gift-message-icon">${escapeHTML(gift.icon || "🎁")}</span>
          <span class="gift-message-copy">
            <b>${escapeHTML(view.label)}</b>
            <small>${escapeHTML(view.note)}${total > 1 ? ` · 共 ${total} 件` : ""}</small>
          </span>
        </div>
        ${giftBillMarkup(gift)}
        ${actions}
      </div>`;
    }
    if (message.type === "question" && message.question) return questionCardMarkup(message);
    if (message.type === "weather" && message.weather) {
      return `${weatherMessageCardMarkup(message)}${message.text ? `<p class="weather-message-text">${escapeHTML(message.text)}</p>` : ""}`;
    }
    const quote = message.quote
      ? `<div class="quote-block">${message.quote.name ? `<b>${escapeHTML(message.quote.name)}</b>` : ""}<span>${escapeHTML(message.quote.text)}</span></div>`
      : "";
    return `${quote}${escapeHTML(message.text)}`;
  }

  function messageMarkup(message, freshId, enterIndex = -1) {
    const isUser = message.role === "user";
    const sender = isUser ? state.profile.user : senderForMessage(message);
    const showName = state.profile.showName;
    const showAvatar = state.profile.showAvatar;
    const selected = selectedMessageId === message.id ? " is-selected" : "";
    const fresh = freshId === message.id ? " is-fresh" : "";
    const entering = enterIndex >= 0 ? " is-entering" : "";
    const enterStyle = enterIndex >= 0 ? ` style="--enter-index:${enterIndex}"` : "";

    if (message.role === "system" || message.type === "pat") {
      return `
        <div class="msg-system${fresh}${entering}"${enterStyle} data-id="${message.id}">
          <span class="pat-heart" aria-hidden="true"></span>
          <span class="pat-text">${escapeHTML(message.text)}</span>
        </div>
      `;
    }

    if (message.recalledAt) {
      const who = isUser ? "你" : (sender.name || "对方");
      return `<div class="msg-recall${fresh}${entering}"${enterStyle} data-id="${message.id}"><span>${escapeHTML(who)}撤回了一条消息</span></div>`;
    }

    const senderName = sender.name || (isUser ? "我" : "对方");
    const mediaClass = ["sticker", "image"].includes(message.type) ? " bubble--media" : "";
    const cardClass = ["redpacket", "transfer", "weather"].includes(message.type) ? " bubble--card" : "";
    const voiceClass = message.type === "voice" ? " bubble--voice" : "";
    const messageAlias = message.type === "text"
      ? ` message ${isUser ? "message-sent" : "message-received"}`
      : (message.type === "image" ? " message message-image-bubble-none" : "");
    const avatar = isUser
      ? `<button type="button" class="msg-avatar-btn" data-profile="user" aria-label="查看我的资料">${avatarMarkup(sender, { size: "avatar--xs", className: "msg-avatar", fallback: "Z" })}</button>`
      : `<button type="button" class="msg-avatar-btn" data-profile="${escapeAttr(message.memberId || "partner")}" aria-label="查看 ${escapeAttr(senderName)} 的资料">${avatarMarkup(sender, {
          size: "avatar--xs",
          className: "msg-avatar",
          fallback: senderName.slice(0, 1)
        })}</button>`;
    return `
      <div class="msg ${isUser ? "msg--user" : "msg--other"}${selected}${fresh}${entering}"${enterStyle} data-id="${message.id}">
        ${showAvatar ? avatar : ""}
        <div class="msg-main">
          ${showName && !isUser ? `<div class="msg-sender">${escapeHTML(senderName)}</div>` : ""}
          <div class="bubble${mediaClass}${cardClass}${voiceClass}${messageAlias}" tabindex="0">${bubbleInnerMarkup(message)}</div>
          ${messageMetaMarkup(message)}
          ${messageActionsMarkup(message)}
        </div>
      </div>
    `;
  }

  function emptyChatMarkup() {
    return `
      <div class="chat-empty">
        <div class="chat-empty-art">
          <svg viewBox="0 0 160 160" fill="none" aria-hidden="true">
            <circle cx="80" cy="80" r="66" stroke="currentColor" stroke-width=".7" stroke-dasharray="1 7" opacity=".5"/>
            <circle cx="80" cy="80" r="50" stroke="currentColor" stroke-width=".7" opacity=".22"/>
            <path d="M42 61.5h63a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H82l-17 11v-11H42a8 8 0 0 1-8-8v-30a8 8 0 0 1 8-8Z" stroke="currentColor" stroke-width="1.05" stroke-linejoin="round"/>
            <path d="M51 78h41M51 86h24" stroke="currentColor" stroke-width="1.05" stroke-linecap="round" opacity=".65"/>
            <path d="M113 42.5c.7 5.3 2.9 7.5 8.2 8.2-5.3.7-7.5 2.9-8.2 8.2-.7-5.3-2.9-7.5-8.2-8.2 5.3-.7 7.5-2.9 8.2-8.2Z" stroke="var(--accent)" stroke-width="1" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="chat-empty-title">这里很安静</div>
      </div>
    `;
  }

  function typingMarkup() {
    const member = replyState.member || (groupIsActive() ? pick(activeGroupMembers()) : state.profile.partner);
    const senderName = member ? member.name : "对方";
    const showAvatar = state.profile.showAvatar;
    const showName = state.profile.showName;
    return `
      <div class="typing-row">
        ${showAvatar && member ? avatarMarkup(member, {
          size: "avatar--xs",
          className: "msg-avatar",
          fallback: senderName.slice(0, 1)
        }) : ""}
        <div>
          ${showName ? `<div class="msg-sender">${escapeHTML(senderName)}</div>` : ""}
          <div class="typing-bubble">
            <span class="typing-dots"><i></i><i></i><i></i></span>
            <span>${escapeHTML(state.settings.typingText || "正在输入")}</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderChat(options = {}) {
    const list = $("#message-list");
    const scroll = $("#chat-scroll");
    if (!list) return;
    renderChatHead();
    renderMissedBanner();
    applyChatBackground();
    $("#app-chat .chat-surface")?.classList.toggle("show-timestamps", !!state.settings.showTimestamp);

    if (selectedMessageId && !state.messages.some((message) => message.id === selectedMessageId)) {
      selectedMessageId = null;
    }

    const allMessages = visibleMessages();
    const limitedCount = Math.max(20, Number(chatRenderLimit) || 80);
    const shownMessages = allMessages.slice(-limitedCount);
    const hiddenCount = allMessages.length - shownMessages.length;
    const enterStart = options.enter ? Math.max(0, shownMessages.length - 12) : -1;
    let messageIndex = 0;
    const parts = [];
    if (!allMessages.length && !replyState.typing) {
      parts.push(emptyChatMarkup());
    } else {
      if (hiddenCount > 0) {
        parts.push(`<button type="button" class="chat-load-earlier" data-chat-load-earlier>加载更早消息 · 还有 ${hiddenCount} 条</button>`);
      }
      let lastDay = "";
      shownMessages.forEach((message) => {
        const key = dateKey(message.ts);
        if (key !== lastDay) {
          parts.push(`<div class="chat-day" data-day="${key}">${dayText(message.ts)}</div>`);
          lastDay = key;
        }
        const enterIndex = options.enter && messageIndex >= enterStart ? messageIndex - enterStart : -1;
        parts.push(messageMarkup(message, options.freshId, enterIndex));
        messageIndex += 1;
      });
      if (replyState.typing) parts.push(typingMarkup());
    }
    list.innerHTML = parts.join("");
    if (voicePlayingId) {
      $$(`[data-voice-play="${voicePlayingId}"]`, list).forEach((button) => button.classList.add("is-playing"));
    }
    list.classList.toggle("has-empty", !allMessages.length && !replyState.typing);

    if (options.scroll) {
      if (options.enter) scrollChatToBottom();
      else scrollChatToBottomOnce();
    }
    renderChatStaging();
  }

  function scrollChatToBottomOnce() {
    const scroll = $("#chat-scroll");
    if (!scroll) return;
    scroll.scrollTop = scroll.scrollHeight;
    requestAnimationFrame(() => {
      if (scroll) scroll.scrollTop = scroll.scrollHeight;
    });
  }

  function scrollChatToBottom() {
    const scroll = $("#chat-scroll");
    if (!scroll) return;
    const apply = () => {
      if (scroll) scroll.scrollTop = scroll.scrollHeight;
    };
    apply();
    requestAnimationFrame(apply);
    setTimeout(apply, 80);
    setTimeout(apply, 240);
  }

  function loadEarlierChat() {
    const scroll = $("#chat-scroll");
    const previousHeight = scroll ? scroll.scrollHeight : 0;
    const previousTop = scroll ? scroll.scrollTop : 0;
    chatRenderLimit = Math.min(1000, (Number(chatRenderLimit) || 80) + 80);
    renderChat({ scroll: false });
    if (scroll) {
      scroll.scrollTop = previousTop + Math.max(0, scroll.scrollHeight - previousHeight);
    }
  }

  function appendChatMessage(message, options = {}) {
    const list = $("#message-list");
    if (!list || !message) return false;
    const empty = $(".chat-empty", list);
    if (empty) empty.remove();
    list.classList.remove("has-empty");
    const fragment = document.createDocumentFragment();
    const key = dateKey(message.ts);
    const dayNodes = list.querySelectorAll(".chat-day");
    const lastDay = dayNodes.length ? dayNodes[dayNodes.length - 1] : null;
    if (!lastDay || lastDay.dataset.day !== key) {
      const day = document.createElement("div");
      day.className = "chat-day";
      day.dataset.day = key;
      day.textContent = dayText(message.ts);
      fragment.appendChild(day);
    }
    const holder = document.createElement("div");
    holder.innerHTML = messageMarkup(message, message.id);
    const node = holder.firstElementChild;
    if (!node) return false;
    fragment.appendChild(node);
    const typing = $(".typing-row", list);
    if (typing) list.insertBefore(fragment, typing);
    else list.appendChild(fragment);
    if (options.scroll !== false) scrollChatToBottomOnce();
    const renderedCount = list.querySelectorAll(".msg, .msg-system, .msg-recall").length;
    if (renderedCount > Math.max(20, Number(chatRenderLimit) || 80) + 40) {
      requestAnimationFrame(() => {
        if (currentApp === "chat" && chatView === "thread") renderChat({ scroll: true });
      });
    }
    return true;
  }

  function showTypingIndicator() {
    const list = $("#message-list");
    if (!list) return;
    hideTypingIndicator();
    const holder = document.createElement("div");
    holder.innerHTML = typingMarkup();
    const node = holder.firstElementChild;
    if (!node) return;
    list.appendChild(node);
    scrollChatToBottomOnce();
  }

  function hideTypingIndicator() {
    $$(".typing-row", $("#message-list")).forEach((node) => node.remove());
  }

  function updateReadIndicators() {
    const list = $("#message-list");
    if (!list) return;
    $$(".msg--user[data-id]", list).forEach((row) => {
      const message = state.messages.find((item) => item.id === row.dataset.id);
      if (!message || !message.read) return;
      const meta = $(".msg-meta", row);
      if (meta && !meta.querySelector(".read-state")) {
        meta.outerHTML = messageMetaMarkup(message);
      }
    });
  }

  function setSelectedMessage(id) {
    selectedMessageId = selectedMessageId === id ? null : id;
    $$(".msg", $("#message-list")).forEach((row) => {
      row.classList.toggle("is-selected", row.dataset.id === selectedMessageId);
    });
  }

  function copyMessageText(message) {
    const text = message.text || "";
    const fallbackCopy = () => {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy"); } catch (error) {}
      area.remove();
      showToast("已复制");
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast("已复制")).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  function removeMessage(id) {
    const message = state.messages.find((item) => item.id === id);
    if (!message || message.deletedAt) return;
    if (voicePlayingId === id) stopVoicePlayback();
    message.deletedAt = Date.now();
    message.updatedAt = message.deletedAt;
    if (selectedMessageId === id) selectedMessageId = null;
    markModule("chat");
    renderChat({ scroll: false });
    showToast("消息已删除");
  }

  async function askDeleteMessage(id) {
    const message = state.messages.find((item) => item.id === id);
    if (!message) return;
    const ok = await confirmSheet({
      title: "删除消息",
      message: "这条消息将从对话中删除。",
      confirmText: "删除",
      danger: true
    });
    if (ok) removeMessage(id);
  }

  function recallMessage(id) {
    const message = state.messages.find((item) => item.id === id);
    if (!message || message.deletedAt || message.recalledAt) return;
    if (message.role !== "user") return;
    if (voicePlayingId === id) stopVoicePlayback();
    if (!["text", "image", "sticker", "voice"].includes(message.type)) {
      showToast("这条消息无法撤回");
      return;
    }
    if (Date.now() - message.ts > 120000) {
      showToast("超过 2 分钟，无法撤回");
      return;
    }
    message.recalledAt = Date.now();
    message.recallAt = 0;
    message.updatedAt = message.recalledAt;
    if (selectedMessageId === id) selectedMessageId = null;
    markModule("chat");
    renderChat({ scroll: false });
    showToast("已撤回");
  }

  function openMessageMenu(id) {
    const message = state.messages.find((item) => item.id === id);
    if (!message) return;
    const actions = [];
    if (message.role === "user"
      && !message.recalledAt
      && ["text", "image", "sticker", "voice"].includes(message.type)
      && Date.now() - message.ts <= 120000) {
      actions.push({
        label: "撤回",
        icon: icons.undo,
        onClick: () => recallMessage(message.id)
      });
    }
    if (!message.recalledAt && quoteTextForMessage(message)) {
      actions.push({
        label: "引用",
        icon: icons.chat,
        onClick: () => setChatQuote(message)
      });
    }
    if (String(message.text || "").trim()) {
      actions.push({
        label: "复制",
        icon: icons.copy,
        onClick: () => copyMessageText(message)
      });
    }
    if (message.role === "user" && String(message.text || "").trim()) {
      actions.push({
        label: "存为主字卡",
        icon: icons.card,
        onClick: () => openMessageCardSheet(message)
      });
    }
    const favorited = isPhoneFavorite(message.id, "user");
    actions.push({
      label: favorited ? "取消收藏" : "收藏到他的手机",
      icon: icons.heart,
      onClick: () => togglePhoneFavorite(message, "user")
    });
    actions.push({
      label: "删除消息",
      icon: icons.trash,
      danger: true,
      onClick: () => askDeleteMessage(message.id)
    });
    showActions("消息", actions);
  }

  function isPhoneFavorite(messageId, by) {
    return !!state.phone && state.phone.favorites.some((item) => String(item.messageId) === String(messageId) && item.by === by);
  }

  function addPhoneFavorite(message, by = "user") {
    if (!message || message.deletedAt || message.recalledAt) return null;
    if (!state.phone) state.phone = { favorites: [], diary: [] };
    if (isPhoneFavorite(message.id, by)) return null;
    const sender = message.role === "user" ? state.profile.user : senderForMessage(message);
    const type = message.type || "text";
    const text = type === "text"
      ? String(message.text || "").slice(0, 4000)
      : String(quoteTextForMessage(message) || "").slice(0, 4000);
    if (!text && !(message.image && message.image.src) && !(message.sticker && message.sticker.src)) return null;
    const favorite = {
      id: uid("fav_"),
      messageId: String(message.id),
      by,
      sender: message.role === "user" ? "user" : "other",
      senderName: String((sender && sender.name) || (message.role === "user" ? "我" : "对方")).slice(0, 40),
      type,
      text,
      image: message.image && typeof message.image.src === "string"
        ? { src: message.image.src.slice(0, 1600000), width: clamp(message.image.width, 0, 10000), height: clamp(message.image.height, 0, 10000) }
        : null,
      sticker: message.sticker && typeof message.sticker.src === "string"
        ? { name: String(message.sticker.name || "表情").slice(0, 40), src: message.sticker.src.slice(0, 1200000) }
        : null,
      ts: Number(message.ts) || Date.now(),
      createdAt: Date.now()
    };
    state.phone.favorites.push(favorite);
    state.phone.favorites = state.phone.favorites.slice(-600);
    markModule("chat");
    return favorite;
  }

  function togglePhoneFavorite(message, by = "user") {
    if (!message) return;
    if (!state.phone) state.phone = { favorites: [], diary: [] };
    const exists = state.phone.favorites.some((item) => String(item.messageId) === String(message.id) && item.by === by);
    if (exists) {
      state.phone.favorites = state.phone.favorites.filter((item) => !(String(item.messageId) === String(message.id) && item.by === by));
      showToast("已取消收藏");
    } else {
      addPhoneFavorite(message, by);
      showToast("已收藏到他的手机");
    }
    saveState();
    if (currentApp === "phone") renderPhone();
  }

  function markUserMessagesRead() {
    let changed = false;
    state.messages.forEach((message) => {
      if (message.role === "user" && !message.read && !message.deletedAt) {
        message.read = true;
        message.updatedAt = Date.now();
        changed = true;
        if (Math.random() < 0.15) addPhoneFavorite(message, "partner");
      }
    });
    if (changed) markModule("chat");
    return changed;
  }

  function hasUnreadUserMessages() {
    return state.messages.some((message) => message.role === "user" && !message.read && !message.deletedAt);
  }

  function scheduleUserRead() {
    clearTimeout(userReadTimer);
    userReadTimer = 0;
    if (!hasUnreadUserMessages()) {
      userReadDueAt = 0;
      return;
    }
    const seconds = clamp(Number(state.settings.readDelay) || 2, 1, 120);
    userReadDueAt = Date.now() + seconds * 1000;
    userReadTimer = setTimeout(() => {
      userReadTimer = 0;
      userReadDueAt = 0;
      const changed = markUserMessagesRead();
      if (!changed) return;
      saveState();
      if (currentApp === "chat") updateReadIndicators();
    }, seconds * 1000);
  }

  function userReadRemaining() {
    if (!hasUnreadUserMessages()) return 0;
    if (!userReadTimer && !userReadDueAt) scheduleUserRead();
    return Math.max(0, userReadDueAt - Date.now());
  }

  function eligibleCards() {
    const chatCards = cardsForPurpose("chat");
    if (chatCards.length) return chatCards;
    const special = new Set(state.cards.groups
      .filter((group) => group.purpose && group.purpose !== "chat")
      .map((group) => group.id));
    return state.cards.items.filter((card) => {
      if (card.muted || !String(card.text || "").trim()) return false;
      if (!card.groupId) return true;
      return !special.has(card.groupId);
    });
  }

  function eligibleMembers() {
    return groupIsActive() ? activeGroupMembers() : [];
  }

  function makeQuote() {
    if (!state.settings.quoteEnabled) return null;
    const recent = state.messages.filter((message) => message.role === "user" && message.type === "text" && !message.deletedAt && !message.recalledAt && threadIdOfMessage(message) === activeChatThread).slice(-10);
    if (!recent.length || Math.random() > 0.58) return null;
    const message = pick(recent);
    return { text: message.text.length > 90 ? `${message.text.slice(0, 90)}…` : message.text };
  }

  function multilineJoin(texts) {
    const separators = ["，", "；", " · ", " — ", " / ", "……"];
    const parts = texts.map((text) => String(text).trim()).filter(Boolean);
    if (parts.length < 2) return parts[0] || "";
    let result = parts[0];
    for (let i = 1; i < parts.length; i += 1) {
      const needsGap = !/[。！？…；;，,、：:!?.,」』”’]$/.test(result);
      result += (needsGap ? pick(separators) : "") + parts[i];
    }
    return result;
  }

  function replySenderPlan(count) {
    if (groupIsActive()) {
      const members = shuffle(activeGroupMembers());
      return Array.from({ length: count }, (_, index) => members[index % members.length].id);
    }
    if (activeChatThread !== "partner") {
      return Array.from({ length: count }, () => activeChatThread);
    }
    return Array.from({ length: count }, () => null);
  }

  function flushPendingAutoReply() {
    if (!pendingAutoReply) return;
    pendingAutoReply = false;
    setTimeout(() => {
      if (!replyState.active) generateReply({ source: "auto" });
    }, 420);
  }

  function finishReply(skipRender = false) {
    const sameThread = replyState.thread === activeChatThread;
    replyState.active = false;
    replyState.typing = false;
    replyState.member = null;
    replyState.timers = [];
    if (!skipRender && currentApp === "chat" && sameThread) {
      hideTypingIndicator();
      scrollChatToBottomOnce();
    }
    flushPendingAutoReply();
  }

  function maybeCorruptCardText(text) {
    const settings = state.settings;
    if (!settings.cardGlitchEnabled) return text;
    const chance = clamp(Number(settings.cardGlitchChance) || 0, 0, 100);
    if (Math.random() * 100 >= chance) return text;
    const count = clamp(Number(settings.cardGlitchCount) || 2, 1, 8);
    const symbols = ["#", "@", "…", "&", "￥", "%", "*", "?", "+", "!"];
    const chars = Array.from(String(text || ""));
    const candidates = [];
    for (let index = 0; index < chars.length; index += 1) {
      const char = chars[index];
      if (!char || /\s/.test(char)) continue;
      if (/[，。！？、；：,.!?;:…—\-（）()「」“”"'《》【】]/.test(char)) continue;
      candidates.push(index);
    }
    if (!candidates.length) return text;
    const replaceCount = Math.min(count, candidates.length);
    sample(candidates, replaceCount).forEach((index) => {
      chars[index] = pick(symbols);
    });
    return chars.join("");
  }

  let msgPopupTimer = 0;

  function hideMessagePopup() {
    const pop = $("#msg-pop");
    if (!pop || pop.hidden) return;
    clearTimeout(msgPopupTimer);
    pop.classList.add("is-leaving");
    msgPopupTimer = setTimeout(() => {
      pop.hidden = true;
      pop.innerHTML = "";
      pop.classList.remove("is-leaving");
    }, 260);
  }

  function showMessagePopup(message, sender) {
    if (!message) return;
    if (state.settings.inAppNotify === false) return;
    if (document.visibilityState !== "visible") return;
    if (currentApp === "chat") return;
    if (call) return;
    const pop = $("#msg-pop");
    if (!pop) return;
    const person = sender || senderForMessage(message);
    const name = (person && person.name) || "对方";
    clearTimeout(msgPopupTimer);
    pop.hidden = false;
    pop.classList.remove("is-leaving");
    pop.innerHTML = `
      <button type="button" class="msg-pop-card" data-msg-pop="${message.id}">
        ${avatarMarkup(person, { className: "msg-pop-avatar", fallback: name.slice(0, 1) })}
        <span class="msg-pop-copy">
          <span class="msg-pop-name">${escapeHTML(name)}</span>
          <span class="msg-pop-text">${escapeHTML(messagePreview(message))}</span>
        </span>
        <span class="msg-pop-dot"></span>
      </button>
    `;
    msgPopupTimer = setTimeout(hideMessagePopup, 4400);
  }

  function deliverIncoming(text, memberId, quote, threadId = activeChatThread) {
    if (!text) return;
    const now = Date.now();
    const message = {
      id: uid("msg_"),
      role: "other",
      type: "text",
      threadId,
      text: String(text),
      ts: now,
      updatedAt: now,
      memberId: memberId || null,
      read: false,
      quote: quote || null,
      image: null,
      sticker: null,
      voice: null,
      redPacketId: null,
      transfer: null,
      system: null,
      recalledAt: 0,
      recallAt: state.settings.partnerRecallEnabled && Math.random() * 100 < Number(state.settings.partnerRecallChance || 0)
        ? now + randInt(4000, 12000)
        : 0
    };
    state.messages.push(message);
    state.messages = state.messages.slice(-1200);
    const visible = currentApp === "chat"
      && document.visibilityState === "visible"
      && chatView === "thread"
      && message.threadId === activeChatThread;
    if (!visible) state.unread = clamp((state.unread || 0) + 1, 0, 999);
    markModule("chat");
    updateHomeBadge();
    if (currentApp === "chat") {
      if (chatView === "list") renderChatList();
      else if (message.threadId === activeChatThread) {
        if (!appendChatMessage(message, { scroll: true })) {
          renderChat({ scroll: true, smooth: false, freshId: message.id });
        }
      }
    }
    const sender = memberId ? memberById(memberId) : state.profile.partner;
    if (!visible) showMessagePopup(message, sender);
    notifyIncoming(sender ? sender.name : "对方", messagePreview(message));
    return message;
  }

  function processPartnerRecalls() {
    const now = Date.now();
    let changed = false;
    if (!state.settings.partnerRecallEnabled) {
      state.messages.forEach((message) => {
        if (message.recallAt) {
          message.recallAt = 0;
          changed = true;
        }
      });
      if (changed) markModule("chat");
      return false;
    }
    state.messages.forEach((message) => {
      if (!message || message.deletedAt || message.recalledAt) return;
      if (message.role !== "other" || !message.recallAt || message.recallAt > now) return;
      message.recalledAt = now;
      message.recallAt = 0;
      message.updatedAt = now;
      changed = true;
    });
    if (changed) {
      markModule("chat");
      if (currentApp === "chat") renderChat({ scroll: true, smooth: false });
    }
    return changed;
  }

  function startReplyAfterRead(texts, quote, senders, typingDelay, threadId = activeChatThread) {
    const wait = userReadRemaining();
    if (wait <= 0) {
      startReplyBatch(texts, quote, senders, typingDelay, threadId);
      return;
    }
    replyState.active = true;
    replyState.typing = false;
    replyState.thread = threadId;
    replyState.member = senders[0]
      ? memberById(senders[0])
      : (threadId === "group" ? activeGroupMembers()[0] : (threadId !== "partner" ? memberById(threadId) : state.profile.partner));
    replyState.timers = [];
    const timer = setTimeout(() => {
      if (!replyState.active) return;
      startReplyBatch(texts, quote, senders, typingDelay, threadId);
    }, wait + 420);
    replyState.timers.push(timer);
    if (currentApp === "chat" && threadId === activeChatThread) scrollChatToBottomOnce();
  }

  function startReplyBatch(texts, quote, senders, initialDelay, threadId = activeChatThread) {
    const pendingRead = userReadRemaining();
    if (pendingRead > 120 && !replyState.typing) {
      replyState.active = true;
      replyState.typing = false;
      replyState.timers = [];
      const waitTimer = setTimeout(() => {
        if (!replyState.active) return;
        startReplyBatch(texts, quote, senders, initialDelay, threadId);
      }, pendingRead + 160);
      replyState.timers.push(waitTimer);
      return;
    }
    if (hasUnreadUserMessages()) {
      const changed = markUserMessagesRead();
      if (changed) {
        saveState();
        if (currentApp === "chat") updateReadIndicators();
      }
    }
    replyState.active = true;
    replyState.typing = true;
    replyState.thread = threadId;
    replyState.member = senders[0] ? memberById(senders[0]) : (threadId === "group" ? activeGroupMembers()[0] : (threadId !== "partner" ? memberById(threadId) : state.profile.partner));
    replyState.timers = [];
    if (currentApp === "chat" && threadId === activeChatThread) showTypingIndicator();
    let index = 0;
    const next = () => {
      if (!replyState.active) return;
      if (index >= texts.length) {
        finishReply();
        return;
      }
      const text = maybeCorruptCardText(texts[index]);
      const memberId = senders[index] || null;
      const currentQuote = index === 0 ? quote : null;
      const isLast = index === texts.length - 1;
      if (isLast && currentApp === "chat" && threadId === activeChatThread) hideTypingIndicator();
      const message = deliverIncoming(text, memberId, currentQuote, replyState.thread || threadId);
      index += 1;
      if (isLast) {
        finishReply();
      } else {
        if (senders[index]) replyState.member = memberById(senders[index]);
        const gapTimer = setTimeout(next, randInt(430, 980));
        replyState.timers.push(gapTimer);
      }
      return message;
    };
    replyState.timers.push(setTimeout(next, initialDelay));
  }

  function favoriteShareCandidates() {
    const list = state.phone && Array.isArray(state.phone.favorites) ? state.phone.favorites : [];
    const seen = new Set();
    return list.filter((item) => {
      if (!item) return false;
      const key = String(item.messageId || item.id || "");
      if (!key || seen.has(key)) return false;
      const usable = (item.type === "image" && item.image && item.image.src)
        || (item.type === "sticker" && item.sticker && item.sticker.src)
        || (item.type === "text" && String(item.text || "").trim());
      if (!usable) return false;
      seen.add(key);
      return true;
    });
  }

  function favoriteMessagePayload(favorite) {
    if (!favorite) return null;
    if (favorite.type === "image" && favorite.image && favorite.image.src) {
      return {
        type: "image",
        text: "",
        image: {
          src: String(favorite.image.src).slice(0, 1600000),
          width: clamp(favorite.image.width, 0, 10000),
          height: clamp(favorite.image.height, 0, 10000)
        }
      };
    }
    if (favorite.type === "sticker" && favorite.sticker && favorite.sticker.src) {
      return {
        type: "sticker",
        text: "",
        sticker: {
          name: String(favorite.sticker.name || "表情").slice(0, 40),
          src: String(favorite.sticker.src).slice(0, 1200000)
        }
      };
    }
    const text = String(favorite.text || "").trim().slice(0, 4000);
    if (!text) return null;
    return { type: "text", text };
  }

  function startPartnerMessageReply(payload, threadId, member = null) {
    const min = Math.max(1, Number(state.settings.replyMin) || 2);
    const max = Math.max(min, Number(state.settings.replyMax) || 7);
    const sender = member
      || (threadId === "group" ? activeGroupMembers()[0] : (threadId !== "partner" ? memberById(threadId) : null))
      || state.profile.partner;
    const memberId = threadId === "partner" ? null : (sender && sender.id ? sender.id : null);
    const begin = () => {
      if (!replyState.active) return;
      if (hasUnreadUserMessages()) {
        const changed = markUserMessagesRead();
        if (changed) {
          saveState();
          if (currentApp === "chat") updateReadIndicators();
        }
      }
      replyState.typing = true;
      replyState.member = sender;
      if (currentApp === "chat" && threadId === activeChatThread) showTypingIndicator();
      const timer = setTimeout(() => {
        if (!replyState.active) return;
        if (currentApp === "chat" && threadId === activeChatThread) hideTypingIndicator();
        pushChatMessage(Object.assign({
          role: "other",
          type: "text",
          threadId,
          memberId,
          read: false,
          quote: null
        }, payload), { notify: true });
        finishReply();
      }, randInt(min * 1000, max * 1000));
      replyState.timers.push(timer);
    };
    const wait = userReadRemaining();
    replyState.active = true;
    replyState.typing = false;
    replyState.thread = threadId;
    replyState.member = sender;
    replyState.timers = [];
    if (wait > 0) {
      replyState.timers.push(setTimeout(begin, wait + 420));
      if (currentApp === "chat" && threadId === activeChatThread) scrollChatToBottomOnce();
    } else {
      begin();
    }
  }

  function maybeShareFavoriteMessage() {
    if (Math.random() * 100 >= FAVORITE_SHARE_CHANCE) return false;
    const threadId = activeChatThread;
    if (threadId !== "partner" || !partnerIsVisible()) return false;
    const candidates = favoriteShareCandidates();
    if (!candidates.length) return false;
    const favorite = candidates[randInt(0, candidates.length - 1)];
    const payload = favoriteMessagePayload(favorite);
    if (!payload) return false;
    startPartnerMessageReply(payload, threadId, state.profile.partner);
    return true;
  }

  function partnerStickerPool() {
    const builtin = BUILTIN_STICKERS.map((sticker) => stickerFromData("builtin", sticker.id));
    const custom = (state.stickers.custom || []).map((sticker) => stickerFromData("custom", sticker.id));
    return builtin.concat(custom).filter(Boolean);
  }

  function stickerShareTarget() {
    const threadId = activeChatThread;
    if (threadId === "partner") {
      return partnerIsVisible() ? { threadId, member: state.profile.partner } : null;
    }
    if (threadId === "group") {
      const members = activeGroupMembers();
      return members.length ? { threadId, member: members[randInt(0, members.length - 1)] } : null;
    }
    const member = memberById(threadId);
    return member ? { threadId, member } : null;
  }

  function maybeSendSticker() {
    if (Math.random() * 100 >= STICKER_SHARE_CHANCE) return false;
    const target = stickerShareTarget();
    if (!target) return false;
    const pool = partnerStickerPool();
    if (!pool.length) return false;
    const sticker = pool[randInt(0, pool.length - 1)];
    startPartnerMessageReply({
      type: "sticker",
      text: "",
      sticker: { id: sticker.id, kind: sticker.kind, name: sticker.name, src: sticker.src }
    }, target.threadId, target.member);
    return true;
  }

  function generateReply(options = {}) {
    const source = options.source || "manual";
    const pool = eligibleCards();
    if (!pool.length) {
      if (source === "manual") showToast("还没有可用的主字卡");
      return false;
    }
    if (replyState.active) {
      if (source === "manual") showToast("正在输入");
      else if (source === "auto") pendingAutoReply = true;
      return false;
    }
    if ((source === "manual" || source === "auto") && state.settings.noReplyEnabled && Math.random() * 100 < state.settings.noReplyChance) {
      saveState();
      return true;
    }
    if (maybeSendSticker()) return true;
    if (maybeShareFavoriteMessage()) return true;

    const quote = makeQuote();
    const poolSize = pool.length;
    const combineMin = clamp(state.settings.combineMin || 2, 2, 6);
    const combineMax = clamp(state.settings.combineMax || 3, combineMin, 6);
    const wantsCombine = state.settings.combineEnabled !== false && poolSize >= 2 && Math.random() < 0.42;
    let texts = [];
    if (wantsCombine) {
      const take = Math.min(poolSize, randInt(combineMin, combineMax));
      texts = sample(pool, take)
        .map((card) => String(card.text || "").trim())
        .filter(Boolean);
      if (texts.length > 1) texts = [multilineJoin(texts)];
    } else {
      const count = Math.min(poolSize, randInt(1, 3));
      texts = sample(pool, count)
        .map((card) => String(card.text || "").trim())
        .filter(Boolean);
    }
    if (!texts.length) return false;
    const senders = replySenderPlan(texts.length);
    const min = Math.max(1, Number(state.settings.replyMin) || 2);
    const max = Math.max(min, Number(state.settings.replyMax) || 7);
    const delay = randInt(min * 1000, max * 1000);
    pendingAutoReply = false;
    startReplyAfterRead(texts, quote, senders, delay);
    return true;
  }

  function cancelReply() {
    pendingAutoReply = false;
    const sameThread = replyState.thread === activeChatThread;
    replyState.timers.forEach((timer) => clearTimeout(timer));
    replyState = { active: false, typing: false, timers: [], member: null };
    if (currentApp === "chat" && sameThread) {
      hideTypingIndicator();
      scrollChatToBottomOnce();
    }
  }

  function scheduleActiveMessage() {
    clearTimeout(activeTimer);
    activeTimer = 0;
    if (!state.settings.activeEnabled) return;
    const min = Math.max(1, Number(state.settings.activeMin) || 20);
    const max = Math.max(min, Number(state.settings.activeMax) || 60);
    const wait = randInt(min * 60000, max * 60000);
    activeTimer = setTimeout(() => {
      if (!state.settings.activeEnabled) return;
      const skipped = Math.random() * 100 < ACTIVE_MESSAGE_SKIP_CHANCE;
      if (!replyState.active && !skipped) generateReply({ source: "active" });
      scheduleActiveMessage();
    }, wait);
  }

  function sendActiveNow() {
    if (replyState.active) {
      showToast("正在输入");
      return;
    }
    if (!eligibleCards().length) {
      showToast("还没有可用的主字卡");
      return;
    }
    generateReply({ source: "active" });
    showToast("已触发主动消息");
  }

  let audioContext = null;
  let currentAudio = null;

  function playDefaultTone() {
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      if (!audioContext) audioContext = new Context();
      if (audioContext.state === "suspended") audioContext.resume();
      const now = audioContext.currentTime;
      const gain = audioContext.createGain();
      const oscA = audioContext.createOscillator();
      const oscB = audioContext.createOscillator();
      oscA.type = "sine";
      oscB.type = "sine";
      oscA.frequency.setValueAtTime(560, now);
      oscA.frequency.exponentialRampToValueAtTime(310, now + 0.11);
      oscB.frequency.setValueAtTime(840, now);
      oscB.frequency.exponentialRampToValueAtTime(640, now + 0.07);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      oscA.connect(gain);
      oscB.connect(gain);
      gain.connect(audioContext.destination);
      oscA.start(now);
      oscB.start(now);
      oscA.stop(now + 0.2);
      oscB.stop(now + 0.12);
    } catch (error) {}
  }

  function playSound(force = false) {
    if (!force && !state.settings.soundEnabled) return;
    const sounds = state.settings.sounds || [];
    if (!sounds.length) {
      playDefaultTone();
      return;
    }
    let item;
    if (state.settings.soundRandom) {
      item = pick(sounds);
    } else {
      const index = Math.abs(Number(state.settings.soundIndex) || 0) % sounds.length;
      item = sounds[index];
      state.settings.soundIndex = (index + 1) % sounds.length;
      saveState();
    }
    if (!item) return;
    try {
      if (currentAudio) currentAudio.pause();
      currentAudio = new Audio(item.data);
      currentAudio.volume = 0.75;
      currentAudio.play().catch(() => playDefaultTone());
    } catch (error) {
      playDefaultTone();
    }
  }

  async function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
    try {
      swRegistration = await navigator.serviceWorker.register("sw.js");
    } catch (error) {
      swRegistration = null;
    }
  }

  async function ensureNotificationPermission() {
    if (!("Notification" in window)) return false;
    if (Notification.permission === "granted") {
      await registerServiceWorker();
      return true;
    }
    if (Notification.permission === "denied") return false;
    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        await registerServiceWorker();
        return true;
      }
    } catch (error) {}
    return false;
  }

  async function notifyIncoming(senderName, text) {
    if (!state.settings.notifications) return;
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    if (currentApp === "chat" && document.visibilityState === "visible") return;
    const title = senderName || "对方";
    const body = String(text || "").slice(0, 180);
    const notificationOptions = {
      body,
      silent: true,
      data: { url: location.href }
    };
    try {
      if (swRegistration) {
        await swRegistration.showNotification(title, notificationOptions);
        return;
      }
    } catch (error) {}
    try {
      const notification = new Notification(title, notificationOptions);
      notification.onclick = () => {
        window.focus();
        pushNav("chat");
        notification.close();
      };
    } catch (error) {}
  }

  function pushChatMessage(partial, options = {}) {
    const now = Date.now();
    const type = partial.type || "text";
    const role = partial.role || (type === "pat" || type === "system" ? "system" : "user");
    const message = Object.assign({
      id: uid("msg_"),
      role,
      type,
      threadId: activeChatThread,
      text: "",
      ts: now,
      updatedAt: now,
      memberId: null,
      read: false,
      quote: null,
      image: null,
      sticker: null,
      voice: null,
      redPacketId: null,
      transfer: null,
      system: null,
      deletedAt: 0,
      recalledAt: 0,
      recallAt: 0
    }, partial, {
      id: partial.id || uid("msg_"),
      role,
      type,
      ts: Number(partial.ts) || now,
      updatedAt: now
    });
    state.messages.push(message);
    state.messages = state.messages.slice(-1200);
    if (role === "user") {
      scheduleUserRead();
      controlNoteReply(message.threadId);
    }
    const visible = currentApp === "chat"
      && document.visibilityState === "visible"
      && chatView === "thread"
      && message.threadId === activeChatThread;
    if (role !== "user" && role !== "system" && !visible && options.unread !== false) {
      state.unread = clamp((state.unread || 0) + 1, 0, 999);
    }
    markModule("chat");
    updateHomeBadge();
    if (currentApp === "chat") {
      if (chatView === "list") renderChatList();
      else if (message.threadId === activeChatThread) {
        if (!appendChatMessage(message, { scroll: true })) {
          renderChat({ scroll: true, smooth: false, freshId: options.freshId || message.id });
        }
      }
    }
    if (options.notify && role !== "user" && role !== "system") {
      const sender = message.memberId ? memberById(message.memberId) : state.profile.partner;
      if (!visible) showMessagePopup(message, sender);
      notifyIncoming(sender ? sender.name : "对方", messagePreview(message));
    }
    if (role === "user" && ["text", "image", "sticker", "voice"].includes(type) && options.autoReply !== false) {
      generateReply({ source: "auto" });
    }
    return message;
  }

  function builtinStickerById(id) {
    return BUILTIN_STICKERS.find((sticker) => sticker.id === id) || null;
  }

  function customStickerById(id) {
    return state.stickers.custom.find((sticker) => sticker.id === id) || null;
  }

  function stickerFromData(kind, id) {
    if (kind === "custom") {
      const sticker = customStickerById(id);
      return sticker ? { id: sticker.id, kind: "custom", name: sticker.name, src: sticker.src } : null;
    }
    const sticker = builtinStickerById(id);
    return sticker ? { id: sticker.id, kind: "builtin", name: sticker.name, src: sticker.src } : null;
  }

  function sendSticker(kind, id) {
    const sticker = stickerFromData(kind, id);
    if (!sticker) return;
    if (chatStagingMode) {
      stageChatMessage({ role: "user", type: "sticker", sticker, text: "", quote: null });
      return;
    }
    pushChatMessage({ role: "user", type: "sticker", sticker, text: "" });
    playSound();
  }

  function openStickerSheet() {
    const api = showSheet({
      title: "表情",
      className: "modal-sheet--tall",
      body: `
        <div class="sticker-grid">
          ${BUILTIN_STICKERS.map((sticker) => `
            <button type="button" class="sticker-choice" data-sticker-kind="builtin" data-sticker-id="${sticker.id}" aria-label="${escapeAttr(sticker.name)}">
              <img src="${escapeAttr(sticker.src)}" alt="${escapeAttr(sticker.name)}" loading="lazy">
            </button>
          `).join("")}
          ${state.stickers.custom.map((sticker) => `
            <button type="button" class="sticker-choice" data-sticker-kind="custom" data-sticker-id="${sticker.id}" aria-label="${escapeAttr(sticker.name)}">
              <img src="${escapeAttr(sticker.src)}" alt="${escapeAttr(sticker.name)}" loading="lazy">
            </button>
          `).join("")}
          <button type="button" class="sticker-choice sticker-choice--add" data-sticker-add aria-label="添加自定义表情">
            ${icons.plus}<span>添加</span>
          </button>
        </div>
        <button type="button" class="field-action" data-sticker-transfer>${icons.upload}<span>导入 / 导出表情包</span></button>
      `,
      onMount: (body) => {
        $$("[data-sticker-id]", body).forEach((button) => {
          button.addEventListener("click", () => {
            const kind = button.dataset.stickerKind;
            const id = button.dataset.stickerId;
            api.close();
            sendSticker(kind, id);
          });
        });
        $("[data-sticker-transfer]", body)?.addEventListener("click", () => {
          api.close();
          setTimeout(() => openDataKindActions("stickers"), 120);
        });
        $("[data-sticker-add]", body)?.addEventListener("click", () => {
          api.close();
          chooseFile("image/*", async (file) => {
            try {
              const image = await compressImageFile(file, 420, 230000);
              state.stickers.custom.push({
                id: uid("sticker_"),
                name: file.name ? file.name.replace(/\.[^.]+$/, "").slice(0, 40) : "自定义表情",
                src: image.src,
                createdAt: Date.now()
              });
              state.stickers.custom = state.stickers.custom.slice(-80);
              markModule("stickers");
              showToast("表情已添加");
              openStickerSheet();
            } catch (error) {
              showToast("图片读取失败");
            }
          });
        });
      }
    });
    return api;
  }

  function chatMoreActions() {
    const smileIcon = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.4" stroke="currentColor" stroke-width="1.2"/><circle cx="9.2" cy="10" r="1" fill="currentColor"/><circle cx="14.8" cy="10" r="1" fill="currentColor"/><path d="M8.5 14a4.2 4.2 0 0 0 7 0" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>';
    return [
      { label: "图片", icon: icons.camera, run: chooseChatImage },
      { label: "表情", icon: smileIcon, run: openStickerSheet },
      { label: "拍一拍", icon: icons.wave, run: openPatPicker },
      { label: "继续说", icon: icons.wave, run: () => generateReply({ source: "manual" }) },
      { label: "语音通话", icon: icons.phone, run: () => startOutgoingCall() },
      { label: "红包", icon: icons.card, run: openRedPacketCompose },
      { label: "转赠", icon: icons.move, run: openTransferSheet }
    ];
  }

  function renderChatMorePanel() {
    const panel = $("#chat-more-panel");
    if (!panel) return;
    panel.innerHTML = `
      <div class="chat-more-panel-inner">
        <div class="chat-more-grid">
          ${chatMoreActions().map((action, index) => `
            <button type="button" class="chat-more-item" data-chat-more="${index}">
              <span class="chat-more-icon">${action.icon}</span>
              <span class="chat-more-label">${escapeHTML(action.label)}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `;
  }

  function setChatMoreOpen(open) {
    const panel = $("#chat-more-panel");
    if (!panel) return;
    chatMoreOpen = !!open;
    panel.classList.toggle("is-open", chatMoreOpen);
    panel.setAttribute("aria-hidden", String(!chatMoreOpen));
    $("#app-chat")?.classList.toggle("is-more-open", chatMoreOpen);
    $("#chat-plus")?.setAttribute("aria-expanded", String(chatMoreOpen));
    if (chatMoreOpen) {
      $("#composer-input")?.blur();
      const scroll = $("#chat-scroll");
      if (scroll) {
        requestAnimationFrame(() => { scroll.scrollTop = scroll.scrollHeight; });
        setTimeout(() => { scroll.scrollTop = scroll.scrollHeight; }, 360);
      }
    }
  }

  function openChatAttachMenu() {
    setChatMoreOpen(!chatMoreOpen);
  }

  function chooseChatImage() {
    chooseFile("image/*", async (file) => {
      try {
        showToast("正在处理图片");
        const image = await compressImageFile(file, 1280, 620000);
        if (chatStagingMode) {
          stageChatMessage({ role: "user", type: "image", image, text: "", quote: null });
          return;
        }
        pushChatMessage({ role: "user", type: "image", image, text: "" });
        playSound();
      } catch (error) {
        showToast("图片读取失败");
      }
    });
  }

  function openImagePreview(src) {
    if (!src) return;
    const layer = document.createElement("div");
    layer.className = "image-viewer";
    layer.innerHTML = `
      <button type="button" class="image-viewer-close" aria-label="关闭">${icons.close}</button>
      <img alt="">
    `;
    const image = $("img", layer);
    image.src = src;
    const close = () => {
      layer.classList.add("is-leaving");
      setTimeout(() => layer.remove(), 240);
    };
    $(".image-viewer-close", layer).addEventListener("click", close);
    layer.addEventListener("click", (event) => {
      if (event.target === layer) close();
    });
    $("#phone")?.appendChild(layer);
    requestAnimationFrame(() => layer.classList.add("is-open"));
  }

  let lastPatAt = 0;

  function patTextFromCards(actor, target, template) {
    const pool = patCardPool();
    const source = template || (pool.length ? pick(pool).text : "{actor} 拍了拍 {target}");
    return String(source || "{actor} 拍了拍 {target}")
      .replace(/\{actor\}/g, actor)
      .replace(/\{target\}/g, target)
      .replace(/\{name\}/g, target)
      .replace(/\s+/g, " ")
      .replace(/([\u3400-\u9fff])\s+(?=[\u3400-\u9fff])/g, "$1")
      .trim()
      .slice(0, 200);
  }

  function pushPatMessage(actor, target, memberId, template, threadId = activeChatThread) {
    pushChatMessage({
      role: "system",
      type: "pat",
      threadId,
      text: patTextFromCards(actor, target, template),
      system: { action: "pat", actor, target },
      memberId: memberId && memberId !== "partner" ? memberId : null
    });
    if (state.settings.soundEnabled) playSound();
  }

  function openPatPicker() {
    const targetId = activeChatThread === "group"
      ? (activeGroupMembers()[0] || {}).id
      : (activeChatThread === "partner" ? "partner" : activeChatThread);
    const target = targetId && targetId !== "partner" ? memberById(targetId) : state.profile.partner;
    const targetName = (target && target.name) || "对方";
    const actor = state.profile.user.name || "我";
    const pool = patCardPool();
    if (!pool.length) {
      showToast("还没有拍一拍主字卡");
      return;
    }
    const api = showSheet({
      title: "拍一拍",
      className: "modal-sheet--tall",
      body: `
        <p class="sheet-message">选择一句拍一拍内容，拍给 ${escapeHTML(targetName)}。</p>
        <div class="pick-list">
          <button type="button" class="pick-item" data-pat-index="-1">
            <i class="pick-dot"></i>
            <span>随机一条</span>
            <span class="pick-meta">${pool.length} 条可选</span>
          </button>
          ${pool.map((card, index) => `
            <button type="button" class="pick-item" data-pat-index="${index}">
              <i class="pick-dot"></i>
              <span>${escapeHTML(patTextFromCards(actor, targetName, card.text))}</span>
            </button>
          `).join("")}
        </div>
        <div class="sheet-buttons">
          <button type="button" data-pat-manage>管理拍一拍主字卡</button>
        </div>
      `,
      onMount: (body) => {
        $$("[data-pat-index]", body).forEach((button) => {
          button.addEventListener("click", () => {
            const index = Number(button.dataset.patIndex);
            const template = index >= 0 && pool[index] ? pool[index].text : "";
            api.close();
            sendPat(targetId, template);
          });
        });
        $("[data-pat-manage]", body)?.addEventListener("click", () => {
          api.close();
          libraryUi.category = "pat";
          libraryUi.subtype = "cards";
          libraryUi.group = "all";
          pushNav("library");
        });
      }
    });
    return api;
  }

  function rolePatUser(memberId, threadId = activeChatThread) {
    const member = memberId && memberId !== "partner" ? memberById(memberId) : null;
    const actor = (member && member.name) || state.profile.partner.name || "对方";
    const userName = state.profile.user.name || "你";
    const target = userName === "我" ? "你" : userName;
    pushPatMessage(actor, target, member ? member.id : null, "", threadId);
  }

  function pickPatReplySticker() {
    const builtin = BUILTIN_STICKERS.map((sticker) => stickerFromData("builtin", sticker.id));
    const custom = state.stickers.custom.map((sticker) => stickerFromData("custom", sticker.id));
    const pool = builtin.concat(custom).filter(Boolean);
    return pick(pool);
  }

  function withRoleTyping(memberId, delay, action, threadId = activeChatThread) {
    const member = memberId && memberId !== "partner"
      ? memberById(memberId)
      : (threadId === "group" ? activeGroupMembers()[0] : (threadId !== "partner" ? memberById(threadId) : state.profile.partner));
    replyState.active = true;
    replyState.typing = true;
    replyState.thread = threadId;
    replyState.member = member;
    replyState.timers = [];
    if (currentApp === "chat" && threadId === activeChatThread) showTypingIndicator();
    const timer = setTimeout(() => {
      const sameThread = threadId === activeChatThread;
      replyState.active = false;
      replyState.typing = false;
      replyState.member = null;
      replyState.timers = [];
      if (currentApp === "chat" && sameThread) hideTypingIndicator();
      action();
      if (currentApp === "chat" && sameThread) scrollChatToBottomOnce();
      flushPendingAutoReply();
    }, Math.max(400, delay));
    replyState.timers.push(timer);
  }

  function generatePatReply(memberId, threadId = activeChatThread) {
    if (replyState.active) return;
    const member = memberId && memberId !== "partner" ? memberById(memberId) : null;
    const actor = (member && member.name) || state.profile.partner.name || "对方";
    const userName = state.profile.user.name || "你";
    const target = userName === "我" ? "你" : userName;
    const roll = Math.random();
    const typingDelay = randInt(1400, 3200);
    if (roll < 0.52) {
      const pool = eligibleCards();
      if (pool.length) {
        const texts = sample(pool, Math.min(pool.length, randInt(1, 2)))
          .map((card) => String(card.text || "").trim())
          .filter(Boolean);
        if (texts.length) {
          startReplyAfterRead(texts, null, [member ? member.id : null], typingDelay, threadId);
          return;
        }
      }
      withRoleTyping(memberId, typingDelay, () => rolePatUser(memberId, threadId), threadId);
      return;
    }
    if (roll < 0.74) {
      withRoleTyping(memberId, typingDelay, () => rolePatUser(memberId, threadId), threadId);
      return;
    }
    if (roll < 0.9) {
      const sticker = pickPatReplySticker();
      if (!sticker) {
        withRoleTyping(memberId, typingDelay, () => rolePatUser(memberId, threadId), threadId);
        return;
      }
      withRoleTyping(memberId, typingDelay, () => {
        pushChatMessage({
          role: "other",
          type: "sticker",
          threadId,
          sticker,
          text: "",
          memberId: member ? member.id : null
        }, { unread: true, notify: true });
      }, threadId);
      return;
    }
    const amountCents = pick([520, 666, 888, 1314]);
    const blessing = pick(["收下吧。", "拍了拍你，一点心意。", "今天也要开心。"]);
    withRoleTyping(memberId, typingDelay, () => {
      const packetId = uid("rp_");
      const messageId = uid("msg_");
      const now = Date.now();
      state.redPackets.push({
        id: packetId,
        messageId,
        fromRole: "other",
        amountCents,
        blessing,
        status: "unclaimed",
        claimedBy: null,
        createdAt: now,
        claimedAt: 0,
        updatedAt: now,
        deletedAt: 0
      });
      state.partnerActivity.lastPacketAt = now;
      pushChatMessage({
        id: messageId,
        role: "other",
        type: "redpacket",
        threadId,
        text: blessing,
        redPacketId: packetId,
        memberId: member ? member.id : null
      }, { unread: true, notify: true });
      showToast(`${actor} 发来一个红包`);
    }, threadId);
  }

  function sendPat(memberId, template = "") {
    const now = Date.now();
    if (now - lastPatAt < 1200) return;
    lastPatAt = now;
    const threadId = activeChatThread;
    const target = activeChatThread === "group"
      ? (memberById(memberId) || activeGroupMembers()[0] || state.profile.partner)
      : (activeChatThread !== "partner" ? (memberById(activeChatThread) || state.profile.partner) : state.profile.partner);
    const name = target.name || "对方";
    const actor = state.profile.user.name || "我";
    const targetId = target.id && target.id !== "partner" ? target.id : null;
    pushPatMessage(actor, name, targetId, template, threadId);
    setTimeout(() => generatePatReply(targetId, threadId), randInt(1200, 3200));
  }

  function parseYuanToCents(value) {
    const text = String(value || "").replace(/[^\d.]/g, "");
    const amount = Number(text);
    if (!Number.isFinite(amount) || amount <= 0) return 0;
    return Math.round(amount * 100);
  }

  function openRedPacketCompose() {
    const balance = walletBalanceCents();
    const api = showSheet({
      title: "发红包",
      body: `
        <div class="money-panel">
          <div class="money-balance"><span>可用余额</span><b>${moneyText(balance)}</b></div>
          <div class="money-quick">
            ${[520, 1314, 888, 2000].filter((amount) => amount <= balance).map((amount) => `
              <button type="button" data-rp-quick="${amount}">${moneyText(amount)}</button>
            `).join("")}
          </div>
        </div>
        <div class="sheet-form">
          <label class="sheet-field">
            <span>金额</span>
            <input class="sheet-input" id="redpacket-amount" type="text" inputmode="decimal" placeholder="0.00" autocomplete="off">
          </label>
          <label class="sheet-field">
            <span>祝福语</span>
            <input class="sheet-input" id="redpacket-blessing" type="text" maxlength="40" value="恭喜发财，万事顺意" autocomplete="off">
          </label>
        </div>
        <div class="sheet-buttons">
          <button type="button" data-rp-cancel>取消</button>
          <button type="button" class="is-primary" data-rp-send>塞入红包</button>
        </div>
      `,
      onMount: (body) => {
        const amountInput = $("#redpacket-amount", body);
        $$("[data-rp-quick]", body).forEach((button) => {
          button.addEventListener("click", () => {
            amountInput.value = String(Number(button.dataset.rpQuick) / 100);
            amountInput.focus();
          });
        });
        $("[data-rp-cancel]", body).addEventListener("click", () => api.close());
        $("[data-rp-send]", body).addEventListener("click", () => {
          const cents = parseYuanToCents(amountInput.value);
          if (!cents) return showToast("请输入金额");
          if (cents > walletBalanceCents()) return showToast("余额不足");
          const blessing = $("#redpacket-blessing", body).value.trim() || "恭喜发财";
          api.close();
          sendRedPacket(cents, blessing);
        });
      }
    });
    setTimeout(() => $("#redpacket-amount")?.focus(), 320);
  }

  function sendRedPacket(amountCents, blessing) {
    if (amountCents > walletBalanceCents()) {
      showToast("余额不足");
      return;
    }
    const packetId = uid("rp_");
    const messageId = uid("msg_");
    const now = Date.now();
    state.redPackets.push({
      id: packetId,
      messageId,
      fromRole: "user",
      amountCents,
      blessing: String(blessing || "恭喜发财").slice(0, 80),
      status: "unclaimed",
      claimedBy: null,
      createdAt: now,
      claimedAt: 0,
      updatedAt: now,
      deletedAt: 0
    });
    addLedgerEntry("redpacket_sent", amountCents, "out", packetId, blessing);
    pushChatMessage({
      id: messageId,
      role: "user",
      type: "redpacket",
      text: String(blessing || "恭喜发财"),
      redPacketId: packetId
    });
    playSound();
    showToast("红包已发出");
    if (currentApp === "wallet") renderWallet();
    setTimeout(() => {
      const packet = state.redPackets.find((item) => item.id === packetId);
      if (!packet || packet.status !== "unclaimed" || packet.fromRole !== "user") return;
      packet.status = "claimed";
      packet.claimedBy = "other";
      packet.claimedAt = Date.now();
      packet.updatedAt = packet.claimedAt;
      markModule("chat");
      pushChatMessage({
        role: "system",
        type: "system",
        text: `${state.profile.partner.name || "对方"} 领取了你的红包`
      });
    }, randInt(5200, 11000));
  }

  function openRedPacketSheet(packetId) {
    const packet = state.redPackets.find((item) => item.id === packetId);
    if (!packet) return;
    const mine = packet.fromRole === "user";
    const claimed = packet.status === "claimed";
    const sender = mine ? state.profile.user : state.profile.partner;
    const api = showSheet({
      title: mine ? "我发出的红包" : "红包",
      body: `
        <div class="redpacket-envelope${mine ? " is-mine" : ""}">
          <span class="redpacket-envelope-avatar">${avatarMarkup(sender, { fallback: (sender.name || "Z").slice(0, 1) })}</span>
          <div class="redpacket-envelope-from">${escapeHTML(sender.name || "对方")} 的红包</div>
          <div class="redpacket-envelope-blessing">${escapeHTML(packet.blessing || "恭喜发财")}</div>
          ${claimed && packet.claimedBy === "user"
            ? `<div class="redpacket-envelope-amount">${moneyText(packet.amountCents)}</div><p class="redpacket-envelope-note">已存入余额</p>`
            : mine
              ? `<p class="redpacket-envelope-note">${claimed ? "对方已领取" : "等待对方领取"}</p>`
              : `<button type="button" class="redpacket-open" data-rp-claim="${packet.id}">开</button><p class="redpacket-envelope-note">点开领取，金额计入余额</p>`}
        </div>
        <div class="sheet-buttons">
          <button type="button" data-rp-close>收起</button>
        </div>
      `,
      onMount: (body) => {
        $("[data-rp-close]", body).addEventListener("click", () => api.close());
        $("[data-rp-claim]", body)?.addEventListener("click", () => {
          const ok = claimRedPacket(packet.id);
          if (!ok) return;
          api.close();
          showToast(`已领取 ${moneyText(packet.amountCents)}`);
        });
      }
    });
    return api;
  }

  function claimRedPacket(packetId) {
    const packet = state.redPackets.find((item) => item.id === packetId);
    if (!packet || packet.fromRole === "user" || packet.status === "claimed") return false;
    packet.status = "claimed";
    packet.claimedBy = "user";
    packet.claimedAt = Date.now();
    packet.updatedAt = packet.claimedAt;
    addLedgerEntry("redpacket_received", packet.amountCents, "in", packet.id, packet.blessing);
    markModule("chat");
    pushChatMessage({
      role: "system",
      type: "system",
      text: `你领取了 ${state.profile.partner.name || "对方"} 的红包`
    });
    playSound();
    return true;
  }

  function openTransferSheet() {
    const balance = walletBalanceCents();
    const api = showSheet({
      title: "转赠",
      body: `
        <div class="money-panel">
          <div class="money-balance"><span>可用余额</span><b>${moneyText(balance)}</b></div>
        </div>
        <div class="sheet-form">
          <label class="sheet-field">
            <span>金额</span>
            <input class="sheet-input" id="transfer-amount" type="text" inputmode="decimal" placeholder="0.00" autocomplete="off">
          </label>
          <label class="sheet-field">
            <span>附言</span>
            <input class="sheet-input" id="transfer-note" type="text" maxlength="60" placeholder="写一句" autocomplete="off">
          </label>
        </div>
        <div class="sheet-buttons">
          <button type="button" data-transfer-cancel>取消</button>
          <button type="button" class="is-primary" data-transfer-send>转赠</button>
        </div>
      `,
      onMount: (body) => {
        $("[data-transfer-cancel]", body).addEventListener("click", () => api.close());
        $("[data-transfer-send]", body).addEventListener("click", () => {
          const cents = parseYuanToCents($("#transfer-amount", body).value);
          if (!cents) return showToast("请输入金额");
          if (cents > walletBalanceCents()) return showToast("余额不足");
          const note = $("#transfer-note", body).value.trim();
          api.close();
          sendTransfer(cents, note);
        });
      }
    });
    setTimeout(() => $("#transfer-amount")?.focus(), 320);
  }

  function sendTransfer(amountCents, note) {
    if (amountCents > walletBalanceCents()) {
      showToast("余额不足");
      return;
    }
    const refId = uid("transfer_");
    addLedgerEntry("transfer_sent", amountCents, "out", refId, note);
    pushChatMessage({
      role: "user",
      type: "transfer",
      text: "转赠",
      transfer: { amountCents, note: note || "余额转赠", direction: "out" }
    });
    playSound();
    showToast("已转赠");
    if (currentApp === "wallet") renderWallet();
  }

  function createPartnerRedPacket(amountCents, blessing) {
    const now = Date.now();
    const packetId = uid("rp_");
    const messageId = uid("msg_");
    state.redPackets.push({
      id: packetId,
      messageId,
      fromRole: "other",
      amountCents,
      blessing,
      status: "unclaimed",
      claimedBy: null,
      createdAt: now,
      claimedAt: 0,
      updatedAt: now,
      deletedAt: 0
    });
    state.partnerActivity.lastPacketAt = now;
    pushChatMessage({
      id: messageId,
      role: "other",
      type: "redpacket",
      text: blessing,
      redPacketId: packetId
    }, { unread: true, notify: true });
  }

  function createPartnerTransfer(amountCents, note) {
    const now = Date.now();
    state.partnerActivity.lastTransferAt = now;
    addLedgerEntry("transfer_received", amountCents, "in", uid("transfer_"), note);
    pushChatMessage({
      role: "other",
      type: "transfer",
      text: "转赠",
      transfer: { amountCents, note, direction: "in" }
    }, { unread: true, notify: true });
    showToast(`收到转赠 ${moneyText(amountCents)}`);
    if (currentApp === "wallet") renderWallet();
  }

  function mergePartnerActivity(incoming) {
    if (!incoming || typeof incoming !== "object") return;
    const current = state.partnerActivity;
    let packetDay = String(current.packetDay || "");
    let packetDayCents = Math.max(0, Number(current.packetDayCents) || 0);
    const incomingDay = String(incoming.packetDay || "");
    if (incomingDay && (!packetDay || incomingDay > packetDay)) {
      packetDay = incomingDay;
      packetDayCents = Math.max(0, Number(incoming.packetDayCents) || 0);
    } else if (incomingDay && incomingDay === packetDay) {
      packetDayCents = Math.max(packetDayCents, Number(incoming.packetDayCents) || 0);
    }
    state.partnerActivity = {
      lastPacketAt: Math.max(Number(current.lastPacketAt) || 0, Number(incoming.lastPacketAt) || 0),
      lastTransferAt: Math.max(Number(current.lastTransferAt) || 0, Number(incoming.lastTransferAt) || 0),
      packetDay,
      packetDayCents: clamp(packetDayCents, 0, PARTNER_PACKET_DAILY_LIMIT_CENTS)
    };
  }

  function partnerPacketRemainingCents(now) {
    const activity = state.partnerActivity;
    const today = dateKey(now);
    if (String(activity.packetDay || "") !== today) {
      activity.packetDay = today;
      activity.packetDayCents = 0;
    }
    activity.packetDayCents = clamp(Number(activity.packetDayCents) || 0, 0, PARTNER_PACKET_DAILY_LIMIT_CENTS);
    return PARTNER_PACKET_DAILY_LIMIT_CENTS - activity.packetDayCents;
  }

  function partnerPacketAmountCents(now) {
    const remaining = partnerPacketRemainingCents(now);
    if (remaining < PARTNER_PACKET_MIN_CENTS) return 0;
    const maxYuan = Math.min(PARTNER_PACKET_NORMAL_MAX_YUAN, Math.floor(remaining / 100));
    const minYuan = Math.min(100, maxYuan);
    let yuan = 0;
    if (Math.random() < 0.5) {
      const specials = PARTNER_SPECIAL_PACKET_YUAN.filter((value) => value * 100 <= remaining);
      if (specials.length) yuan = pick(specials);
    }
    if (!yuan) yuan = randInt(minYuan, maxYuan);
    return yuan * 100;
  }

  function ensurePartnerEconomy() {
    if (!partnerIsVisible()) return;
    const now = Date.now();
    let initialized = false;
    if (!state.partnerActivity.lastPacketAt) {
      state.partnerActivity.lastPacketAt = now;
      initialized = true;
    }
    if (!state.partnerActivity.lastTransferAt) {
      state.partnerActivity.lastTransferAt = now;
      initialized = true;
    }
    if (initialized) {
      saveState();
      return;
    }
    if (now - state.partnerActivity.lastPacketAt > 7 * 60 * 60 * 1000 && Math.random() * 100 < PARTNER_PACKET_CHANCE) {
      const amountCents = partnerPacketAmountCents(now);
      if (amountCents) {
        state.partnerActivity.packetDayCents = clamp(
          (Number(state.partnerActivity.packetDayCents) || 0) + amountCents,
          0,
          PARTNER_PACKET_DAILY_LIMIT_CENTS
        );
        createPartnerRedPacket(amountCents, pick(["忽然想起你。", "收下吧。", "一点小心意。", "今天也要开心。"]));
      }
    }
    if (now - state.partnerActivity.lastTransferAt > 20 * 60 * 60 * 1000 && Math.random() < 0.24) {
      createPartnerTransfer(randInt(1200, 8800), pick(["路上买杯热的。", "别省着。", "给今天的你。", "一点心意。"]));
    }
  }


  function quoteTextForMessage(message) {
    if (!message) return "";
    if (message.type === "gift" && message.gift) {
      const gift = message.gift;
      const first = gift.items && gift.items[0];
      const total = gift.items && gift.items.length
        ? gift.items.reduce((sum, item) => sum + (Number(item.qty) || 1), 0)
        : 1;
      return `${first ? first.name : gift.name || "礼物"}${total > 1 ? ` ×${total}` : ""}`;
    }
    if (message.type === "question" && message.question) return `[提问] ${message.question.text}`;
    if (message.type === "weather") return `[天气] ${String(message.text || "").trim()}`.trim();
    if (message.type === "sticker") return message.sticker ? `[表情] ${message.sticker.name || ""}`.trim() : "[表情]";
    if (message.type === "image") return "[图片]";
    if (message.type === "voice") return "[语音]";
    if (message.type === "redpacket") {
      const packet = state.redPackets.find((item) => item.id === message.redPacketId);
      return `[红包] ${(packet && packet.blessing) || "恭喜发财"}`;
    }
    if (message.type === "transfer") return `[转账] ${moneyText(message.transfer ? message.transfer.amountCents : 0)}`;
    return String(message.text || "").trim().slice(0, 500);
  }

  function setChatQuote(message) {
    if (!message) return;
    const sender = message.role === "user" ? state.profile.user : senderForMessage(message);
    chatQuote = {
      messageId: message.id,
      name: (sender && sender.name) || (message.role === "user" ? "我" : "对方"),
      text: quoteTextForMessage(message)
    };
    const bar = $("#composer-quote");
    const text = $("#composer-quote-text");
    if (bar && text) {
      bar.hidden = false;
      text.textContent = `${chatQuote.name}：${chatQuote.text}`;
    }
    $("#composer-input")?.focus();
  }

  function clearChatQuote() {
    chatQuote = null;
    const bar = $("#composer-quote");
    if (bar) bar.hidden = true;
  }

  function sendUserMessage() {
    const input = $("#composer-input");
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    const quote = chatQuote ? { text: chatQuote.text, name: chatQuote.name } : null;
    if (chatStagingMode) {
      const staged = stageChatMessage({
        role: "user",
        type: "text",
        text,
        memberId: null,
        read: false,
        quote
      });
      if (!staged) return;
      clearChatQuote();
      selectedMessageId = null;
      input.value = "";
      input.style.height = "auto";
      input.dispatchEvent(new Event("input"));
      return;
    }
    const message = pushChatMessage({
      role: "user",
      type: "text",
      text,
      memberId: null,
      read: false,
      quote
    });
    clearChatQuote();
    selectedMessageId = null;
    input.value = "";
    input.style.height = "auto";
    input.dispatchEvent(new Event("input"));
    playSound();
    return message;
  }

  function stagedItems(threadId = activeChatThread) {
    const list = state.chatStaging && state.chatStaging[threadId];
    return Array.isArray(list) ? list : [];
  }

  function stagingPreviewMarkup(item) {
    const partial = item.partial || {};
    if (partial.type === "image" && partial.image) {
      return `<img class="stage-thumb" src="${escapeAttr(partial.image.src)}" alt="">`;
    }
    if (partial.type === "sticker" && partial.sticker) {
      return `<img class="stage-thumb stage-thumb--sticker" src="${escapeAttr(partial.sticker.src)}" alt="${escapeAttr(partial.sticker.name || "表情")}">`;
    }
    if (partial.type === "voice" && partial.voice) {
      return `<span class="stage-voice">${icons.volume}<b>语音 ${Math.max(1, Math.round(Number(partial.voice.duration) || 1))}"</b></span>`;
    }
    return `<span class="stage-text">${escapeHTML(partial.text || "")}</span>`;
  }

  function renderChatStaging() {
    const tray = $("#chat-staging");
    const toggle = $("#chat-stage-toggle");
    const input = $("#composer-input");
    if (!tray || !toggle) return;
    const visible = currentApp === "chat" && chatView === "thread";
    const items = visible ? stagedItems() : [];
    toggle.classList.toggle("is-active", chatStagingMode);
    toggle.setAttribute("aria-pressed", String(chatStagingMode));
    toggle.title = chatStagingMode ? "关闭中转站" : "打开中转站";
    const badge = toggle.querySelector(".stage-count");
    if (badge) {
      badge.textContent = items.length > 99 ? "99+" : String(items.length);
      badge.hidden = !items.length;
    }
    if (input) input.placeholder = chatStagingMode ? "写入中转站…" : "写点什么…";
    tray.hidden = !visible || !items.length;
    if (!visible || !items.length) {
      tray.innerHTML = "";
      return;
    }
    tray.innerHTML = `
      <div class="chat-staging-head">
        <span>中转站 · ${items.length} 条</span>
        <button type="button" data-stage-clear>清空</button>
      </div>
      <div class="chat-staging-list">
        ${items.map((item) => `
          <div class="chat-staging-item" data-stage-id="${escapeAttr(item.id)}">
            ${stagingPreviewMarkup(item)}
            ${item.partial && item.partial.quote ? `<small class="stage-quote">引用：${escapeHTML(item.partial.quote.text || "")}</small>` : ""}
            <button type="button" class="stage-remove" data-stage-remove="${escapeAttr(item.id)}" aria-label="移除">${icons.close}</button>
          </div>
        `).join("")}
      </div>
      <button type="button" class="chat-staging-send" data-stage-send>批量发送 ${items.length} 条</button>
    `;
  }

  function stageChatMessage(partial) {
    if (!partial) return false;
    if (batchSending) {
      showToast("正在批量发送，请稍后");
      return false;
    }
    const threadId = activeChatThread;
    if (!state.chatStaging || typeof state.chatStaging !== "object") state.chatStaging = {};
    const queue = Array.isArray(state.chatStaging[threadId]) ? state.chatStaging[threadId] : [];
    if (queue.length >= 30) {
      showToast("中转站已满，请先发送或清空");
      return false;
    }
    const mediaSize = (value) => {
      const image = value && value.image && value.image.src ? value.image.src.length : 0;
      const sticker = value && value.sticker && value.sticker.src ? value.sticker.src.length : 0;
      const voice = value && value.voice && value.voice.src ? value.voice.src.length : 0;
      return image + sticker + voice;
    };
    const currentSize = queue.reduce((sum, item) => sum + mediaSize(item.partial), 0);
    if (currentSize + mediaSize(partial) > 3000000) {
      showToast("中转站内容过大，请先发送或删除");
      return false;
    }
    queue.push({
      id: uid("stage_"),
      at: Date.now(),
      partial: Object.assign({}, partial, { role: "user", threadId })
    });
    state.chatStaging[threadId] = queue;
    saveState();
    renderChatStaging();
    showToast("已加入中转站");
    return true;
  }

  function clearChatStaging(threadId = activeChatThread) {
    if (batchSending) return;
    if (!state.chatStaging) state.chatStaging = {};
    delete state.chatStaging[threadId];
    saveState();
    renderChatStaging();
    if (currentApp === "chat") renderChat({ scroll: false });
  }

  function removeChatStagingItem(id) {
    if (batchSending) return;
    const threadId = activeChatThread;
    const queue = stagedItems(threadId);
    state.chatStaging[threadId] = queue.filter((item) => item.id !== id);
    if (!state.chatStaging[threadId].length) delete state.chatStaging[threadId];
    saveState();
    renderChatStaging();
    if (currentApp === "chat") renderChat({ scroll: false });
  }

  async function flushChatStaging() {
    if (batchSending) return;
    const threadId = activeChatThread;
    const queue = stagedItems(threadId).slice();
    if (!queue.length) {
      showToast("中转站是空的");
      return;
    }
    batchSending = true;
    const sendButton = $("[data-stage-send]");
    if (sendButton) sendButton.disabled = true;
    try {
      for (const item of queue) {
        pushChatMessage(Object.assign({}, item.partial, {
          role: "user",
          threadId,
          memberId: null,
          read: false
        }), { autoReply: false });
        await new Promise((resolve) => setTimeout(resolve, 90));
      }
      delete state.chatStaging[threadId];
      saveState();
      playSound();
      renderChatStaging();
      if (currentApp === "chat") renderChat({ scroll: true, smooth: true });
      generateReply({ source: "auto" });
      showToast("批量发送完成");
    } finally {
      batchSending = false;
    }
  }

  function autoGrowComposer() {
    const input = $("#composer-input");
    if (!input) return;
    input.style.height = "auto";
    input.style.height = `${Math.min(118, input.scrollHeight)}px`;
    $("#send-button")?.classList.toggle("is-empty", !input.value.trim());
  }

  function voiceElapsedSeconds() {
    return Math.max(0, (Date.now() - chatVoice.startedAt) / 1000);
  }

  function voiceMimeType() {
    if (typeof MediaRecorder === "undefined") return "";
    const types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
    for (const type of types) {
      try {
        if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(type)) return type;
      } catch (error) {}
    }
    return "";
  }

  async function ensureMicStream() {
    if (chatVoice.stream && chatVoice.stream.active) return chatVoice.stream;
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
      throw new Error("unsupported");
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    });
    chatVoice.stream = stream;
    const track = stream.getAudioTracks()[0];
    if (track) {
      track.addEventListener("ended", () => {
        if (chatVoice.stream !== stream) return;
        chatVoice.stream = null;
        if (chatVoice.mode) {
          showToast("麦克风已断开");
          setVoiceMode(false);
        }
      });
    }
    return stream;
  }

  function stopMicStream() {
    if (!chatVoice.stream) return;
    chatVoice.stream.getTracks().forEach((track) => {
      try { track.stop(); } catch (error) {}
    });
    chatVoice.stream = null;
  }

  async function setVoiceMode(on, options = {}) {
    const next = !!on;
    if (chatVoice.mode === next) return;
    chatVoice.mode = next;
    const composer = $("#composer");
    const toggle = $("#voice-toggle");
    const hold = $("#voice-hold");
    const input = $("#composer-input");
    if (next) {
      composer?.classList.add("is-voice");
      if (toggle) {
        toggle.innerHTML = VOICE_KEYBOARD_ICON;
        toggle.setAttribute("aria-label", "键盘输入");
        toggle.setAttribute("title", "键盘输入");
      }
      if (hold) {
        hold.disabled = true;
        hold.textContent = "正在准备麦克风…";
      }
      input?.blur();
      try {
        await ensureMicStream();
        if (!chatVoice.mode) {
          stopMicStream();
          return;
        }
        if (hold) {
          hold.disabled = false;
          hold.textContent = "按住 说话";
        }
      } catch (error) {
        showToast("无法使用麦克风，请检查权限");
        setVoiceMode(false, { focus: false, silent: true });
      }
    } else {
      stopVoiceRecording(true, options.silent !== false);
      stopMicStream();
      composer?.classList.remove("is-voice");
      if (toggle) {
        toggle.innerHTML = icons.mic;
        toggle.setAttribute("aria-label", "语音输入");
        toggle.setAttribute("title", "语音输入");
      }
      if (hold) {
        hold.disabled = false;
        hold.textContent = "按住 说话";
      }
      if (options.focus !== false) setTimeout(() => input?.focus(), 90);
    }
  }

  function showVoiceRecording() {
    const panel = $("#voice-record-panel");
    const time = $("#voice-record-time");
    const hint = $("#voice-record-hint");
    if (panel) {
      panel.hidden = false;
      panel.classList.remove("is-cancel");
    }
    if (time) time.textContent = "0.0s";
    if (hint) hint.textContent = "松开 发送 · 上滑 取消";
  }

  function hideVoiceRecording() {
    const panel = $("#voice-record-panel");
    if (panel) {
      panel.hidden = true;
      panel.classList.remove("is-cancel");
    }
  }

  function cleanupVoiceHold() {
    clearInterval(chatVoice.timer);
    chatVoice.timer = 0;
    document.removeEventListener("pointermove", onVoiceRecordMove);
    document.removeEventListener("pointerup", endVoiceHold);
    document.removeEventListener("pointercancel", cancelVoiceHold);
  }

  function tickVoiceRecording() {
    if (!chatVoice.holdActive) return;
    const elapsed = voiceElapsedSeconds();
    const time = $("#voice-record-time");
    if (time) time.textContent = `${Math.min(60, elapsed).toFixed(1)}s`;
    if (elapsed >= 60) endVoiceHold();
  }

  function startVoiceHold(event) {
    if (!chatVoice.mode || chatVoice.holdActive) return;
    if (event && event.button && event.button !== 0) return;
    if ($("#voice-hold")?.disabled) return;
    if (!chatVoice.stream || !chatVoice.stream.active) {
      showToast("麦克风未就绪");
      return;
    }
    if (typeof MediaRecorder === "undefined") {
      showToast("当前环境不支持录音");
      return;
    }
    if (event) event.preventDefault();
    chatVoice.holdActive = true;
    chatVoice.cancel = false;
    chatVoice.discard = false;
    chatVoice.silent = false;
    chatVoice.tooShort = false;
    chatVoice.startY = event ? event.clientY : 0;
    chatVoice.startedAt = Date.now();
    chatVoice.chunks = [];
    showVoiceRecording();
    document.addEventListener("pointermove", onVoiceRecordMove, { passive: false });
    document.addEventListener("pointerup", endVoiceHold);
    document.addEventListener("pointercancel", cancelVoiceHold);
    try {
      const mime = voiceMimeType();
      const recorder = mime
        ? new MediaRecorder(chatVoice.stream, { mimeType: mime, audioBitsPerSecond: 32000 })
        : new MediaRecorder(chatVoice.stream);
      chatVoice.recorder = recorder;
      recorder.addEventListener("dataavailable", (event) => {
        if (event.data && event.data.size) chatVoice.chunks.push(event.data);
      });
      recorder.addEventListener("stop", finalizeVoiceRecording);
      recorder.start(200);
      chatVoice.timer = setInterval(tickVoiceRecording, 100);
      if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.isActive)) navigator.vibrate(12);
    } catch (error) {
      cleanupVoiceHold();
      hideVoiceRecording();
      chatVoice.holdActive = false;
      chatVoice.recorder = null;
      chatVoice.chunks = [];
      showToast("录音失败");
    }
  }

  function onVoiceRecordMove(event) {
    if (!chatVoice.holdActive) return;
    event.preventDefault();
    const cancel = chatVoice.startY - event.clientY > 54;
    if (cancel === chatVoice.cancel) return;
    chatVoice.cancel = cancel;
    const panel = $("#voice-record-panel");
    const hint = $("#voice-record-hint");
    panel?.classList.toggle("is-cancel", cancel);
    if (hint) hint.textContent = cancel ? "松开 取消" : "松开 发送 · 上滑 取消";
  }

  function endVoiceHold() {
    if (!chatVoice.holdActive) return;
    const elapsed = voiceElapsedSeconds();
    chatVoice.holdActive = false;
    cleanupVoiceHold();
    hideVoiceRecording();
    if (elapsed < 1 && !chatVoice.cancel) {
      chatVoice.discard = true;
      chatVoice.silent = false;
      chatVoice.tooShort = true;
    } else {
      chatVoice.discard = chatVoice.cancel;
      chatVoice.tooShort = false;
    }
    const recorder = chatVoice.recorder;
    if (recorder && recorder.state !== "inactive") {
      try {
        recorder.stop();
      } catch (error) {
        chatVoice.recorder = null;
        chatVoice.chunks = [];
        if (!chatVoice.discard) showToast("录音失败");
      }
    } else {
      chatVoice.recorder = null;
      chatVoice.chunks = [];
      if (!chatVoice.discard) showToast("录音未开始");
    }
  }

  function cancelVoiceHold() {
    if (!chatVoice.holdActive) return;
    chatVoice.cancel = true;
    endVoiceHold();
  }

  function stopVoiceRecording(discard = true, silent = true) {
    chatVoice.holdActive = false;
    cleanupVoiceHold();
    hideVoiceRecording();
    chatVoice.discard = discard;
    chatVoice.silent = silent;
    chatVoice.tooShort = false;
    const recorder = chatVoice.recorder;
    if (recorder && recorder.state !== "inactive") {
      try {
        recorder.stop();
      } catch (error) {
        chatVoice.recorder = null;
        chatVoice.chunks = [];
      }
    } else {
      chatVoice.recorder = null;
      chatVoice.chunks = [];
    }
  }

  function finalizeVoiceRecording() {
    const recorder = chatVoice.recorder;
    chatVoice.recorder = null;
    const duration = Math.max(1, Math.min(60, Math.round(voiceElapsedSeconds())));
    const chunks = chatVoice.chunks;
    chatVoice.chunks = [];
    const discard = chatVoice.discard;
    const silent = chatVoice.silent;
    const tooShort = chatVoice.tooShort || duration < 1;
    chatVoice.discard = false;
    chatVoice.silent = false;
    chatVoice.tooShort = false;
    if (discard || tooShort) {
      if (!silent) showToast(tooShort ? "说话时间太短" : "已取消");
      return;
    }
    const mime = (recorder && recorder.mimeType) || (chunks[0] && chunks[0].type) || "audio/webm";
    const blob = new Blob(chunks, { type: mime });
    if (blob.size < 400) {
      if (!silent) showToast("说话时间太短");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (silent) return;
      sendVoiceMessage(String(reader.result || ""), duration, mime);
    };
    reader.onerror = () => {
      if (!silent) showToast("语音读取失败");
    };
    reader.readAsDataURL(blob);
  }

  function sendVoiceMessage(src, duration, mime) {
    if (!src) return;
    const voice = {
      src,
      duration: Math.max(1, Math.min(60, Math.round(Number(duration) || 1))),
      mime: String(mime || "audio/webm").slice(0, 40)
    };
    if (chatStagingMode) {
      stageChatMessage({ role: "user", type: "voice", text: "", voice, memberId: null, read: false, quote: null });
      return;
    }
    pushChatMessage({
      role: "user",
      type: "voice",
      text: "",
      voice,
      memberId: null,
      read: false,
      quote: null
    });
    playSound();
  }

  function stopVoicePlayback() {
    if (voiceAudio) {
      try {
        voiceAudio.pause();
        voiceAudio.currentTime = 0;
      } catch (error) {}
      voiceAudio = null;
    }
    voicePlayingId = null;
    $$("[data-voice-play].is-playing").forEach((button) => button.classList.remove("is-playing"));
  }

  function playVoiceMessage(id) {
    const message = state.messages.find((item) => item.id === id);
    if (!message || !message.voice || !message.voice.src) return;
    if (voicePlayingId === id) {
      stopVoicePlayback();
      return;
    }
    stopVoicePlayback();
    const audio = new Audio(message.voice.src);
    voiceAudio = audio;
    voicePlayingId = id;
    $$(`[data-voice-play="${id}"]`).forEach((button) => button.classList.add("is-playing"));
    const reset = () => {
      if (voiceAudio !== audio) return;
      stopVoicePlayback();
    };
    audio.addEventListener("ended", reset, { once: true });
    audio.addEventListener("error", () => {
      reset();
      showToast("语音播放失败");
    }, { once: true });
    audio.play().catch(() => {
      reset();
      showToast("语音播放失败");
    });
  }

  async function clearConversation() {
    if (!visibleMessages().length) {
      showToast("还没有消息");
      return;
    }
    const ok = await confirmSheet({
      title: "清空对话",
      message: "所有消息都会被删除。",
      confirmText: "清空",
      danger: true
    });
    if (!ok) return;
    cancelReply();
    const now = Date.now();
    state.messages.forEach((message) => {
      if (message.deletedAt) return;
      message.deletedAt = now;
      message.updatedAt = now;
    });
    state.unread = 0;
    selectedMessageId = null;
    clearTimeout(userReadTimer);
    userReadTimer = 0;
    userReadDueAt = 0;
    markModule("chat");
    updateHomeBadge();
    renderChat({ scroll: false });
    showToast("对话已清空");
  }

  function openChatMenu() {
    showActions("对话", [
      {
        label: "通讯录",
        icon: icons.people,
        onClick: () => pushNav("roles")
      },
      {
        label: "语音通话",
        icon: icons.phone,
        onClick: () => startOutgoingCall()
      },
      {
        label: "设置",
        icon: icons.sliders,
        onClick: () => pushNav("settings")
      },
      {
        label: "清空对话",
        icon: icons.trash,
        danger: true,
        onClick: clearConversation
      }
    ]);
  }

  function bindChat() {
    const form = $("#composer");
    const input = $("#composer-input");
    renderChatMorePanel();
    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      setChatMoreOpen(false);
      sendUserMessage();
    });
    $("#chat-stage-toggle")?.addEventListener("click", () => {
      chatStagingMode = !chatStagingMode;
      renderChatStaging();
      showToast(chatStagingMode ? "中转站已开启" : "中转站已关闭");
    });
    $("#chat-footer")?.addEventListener("click", (event) => {
      const remove = event.target.closest("[data-stage-remove]");
      if (remove) {
        removeChatStagingItem(remove.dataset.stageRemove);
        return;
      }
      if (event.target.closest("[data-stage-clear]")) {
        clearChatStaging();
        showToast("中转站已清空");
        return;
      }
      if (event.target.closest("[data-stage-send]")) {
        flushChatStaging();
      }
    });
    input?.addEventListener("input", autoGrowComposer);
    input?.addEventListener("focus", () => setChatMoreOpen(false));
    input?.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || event.shiftKey || event.isComposing || event.keyCode === 229) return;
      if (!state.settings.enterToSend) return;
      event.preventDefault();
      if (state.settings.enterToSend) form.requestSubmit();
    });
    $("#voice-toggle")?.addEventListener("click", () => {
      setChatMoreOpen(false);
      setVoiceMode(!chatVoice.mode);
    });
    const voiceHold = $("#voice-hold");
    voiceHold?.addEventListener("pointerdown", startVoiceHold);
    voiceHold?.addEventListener("contextmenu", (event) => event.preventDefault());
    voiceHold?.addEventListener("dragstart", (event) => event.preventDefault());
    $("#chat-plus")?.addEventListener("click", openChatAttachMenu);
    $("#chat-more-panel")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-chat-more]");
      if (!button) return;
      const action = chatMoreActions()[Number(button.dataset.chatMore)];
      setChatMoreOpen(false);
      if (action) setTimeout(() => action.run(), 60);
    });
    $("#chat-scroll")?.addEventListener("pointerdown", () => setChatMoreOpen(false));
    $("#app-chat")?.addEventListener("pointerdown", (event) => {
      if (!chatMoreOpen) return;
      if (event.target.closest("#chat-footer")) return;
      setChatMoreOpen(false);
    });
    $("#chat-group-create")?.addEventListener("click", openGroupBuilder);
    $("#composer-quote-cancel")?.addEventListener("click", clearChatQuote);
    $("#chat-thread-back")?.addEventListener("click", () => {
      chatView = "list";
      setChatMoreOpen(false);
      renderChatView();
    });
    $("#chat-list")?.addEventListener("click", (event) => {
      const pin = event.target.closest("[data-chat-pin]");
      if (pin) {
        event.preventDefault();
        event.stopPropagation();
        toggleChatPin(pin.dataset.chatPin);
        return;
      }
      const del = event.target.closest("[data-chat-delete]");
      if (del) {
        event.preventDefault();
        event.stopPropagation();
        deleteChatThread(del.dataset.chatDelete);
        return;
      }
      if (Date.now() < chatSwipeSuppressUntil) return;
      const row = event.target.closest("[data-chat-thread]");
      if (row) {
        const wrapper = row.closest(".chat-swipe");
        if (wrapper && wrapper.classList.contains("is-open")) {
          closeChatSwipe(wrapper);
          return;
        }
        openChatThread(row.dataset.chatThread);
        return;
      }
      if (event.target.closest("[data-chat-new-group]")) openGroupBuilder();
    });
    const chatListEl = $("#chat-list");
    let chatSwipeDrag = null;
    let chatSwipeSuppressUntil = 0;
    const closeChatSwipe = (wrapper) => {
      if (!wrapper) return;
      wrapper.classList.remove("is-open", "is-swiping");
      const row = $(".chat-list-item", wrapper);
      if (row) row.style.transform = "";
    };
    chatListEl?.addEventListener("pointerdown", (event) => {
      if (event.button && event.button !== 0) return;
      if (event.target.closest(".chat-swipe-actions")) return;
      const row = event.target.closest(".chat-list-item");
      if (!row) return;
      const wrapper = row.closest(".chat-swipe");
      $$(".chat-swipe.is-open", chatListEl).forEach((item) => {
        if (item !== wrapper) closeChatSwipe(item);
      });
      chatSwipeDrag = {
        pointerId: event.pointerId,
        row,
        wrapper,
        startX: event.clientX,
        startY: event.clientY,
        base: wrapper.classList.contains("is-open") ? -132 : 0,
        moved: false
      };
      try { row.setPointerCapture(event.pointerId); } catch (error) {}
    });
    chatListEl?.addEventListener("pointermove", (event) => {
      if (!chatSwipeDrag || event.pointerId !== chatSwipeDrag.pointerId) return;
      const dx = event.clientX - chatSwipeDrag.startX;
      const dy = event.clientY - chatSwipeDrag.startY;
      if (!chatSwipeDrag.moved && Math.abs(dx) < 7) return;
      if (Math.abs(dy) > Math.abs(dx) && !chatSwipeDrag.moved) return;
      chatSwipeDrag.moved = true;
      event.preventDefault();
      chatSwipeDrag.wrapper.classList.add("is-swiping");
      const x = clamp(chatSwipeDrag.base + dx, -132, 0);
      chatSwipeDrag.row.style.transform = `translateX(${x}px)`;
    }, { passive: false });
    const finishChatSwipe = (event) => {
      if (!chatSwipeDrag || (event && event.pointerId !== chatSwipeDrag.pointerId)) return;
      const drag = chatSwipeDrag;
      chatSwipeDrag = null;
      if (!drag.moved) return;
      chatSwipeSuppressUntil = Date.now() + 320;
      const rect = drag.row.getBoundingClientRect();
      const wrapperRect = drag.wrapper.getBoundingClientRect();
      const offset = rect.left - wrapperRect.left;
      if (offset < -60) {
        drag.wrapper.classList.add("is-open");
        drag.wrapper.classList.remove("is-swiping");
        drag.row.style.transform = "translateX(-132px)";
      } else {
        closeChatSwipe(drag.wrapper);
      }
    };
    chatListEl?.addEventListener("pointerup", finishChatSwipe);
    chatListEl?.addEventListener("pointercancel", finishChatSwipe);
    $("#chat-call")?.addEventListener("click", () => startOutgoingCall());
    $("#chat-missed")?.addEventListener("click", (event) => {
      const target = event.target.closest("[data-missed-call]");
      if (target) callbackMissedCall(target.dataset.missedCall);
    });
    $("#chat-more")?.addEventListener("click", openChatMenu);
    $("#chat-identity")?.addEventListener("click", (event) => {
      if (groupIsActive()) pushNav("roles", null, event.currentTarget);
      else openPersonProfile(activeChatThread === "partner" ? "partner" : activeChatThread);
    });

    const list = $("#message-list");
    let pressTimer = 0;
    let pressStart = null;
    let pressId = null;
    let suppressClick = 0;
    let avatarTapTimer = 0;

    const cancelPress = () => {
      clearTimeout(pressTimer);
      pressTimer = 0;
      pressStart = null;
      pressId = null;
    };

    list?.addEventListener("pointerdown", (event) => {
      if (event.button && event.button !== 0) return;
      if (event.target.closest(".msg-action")) return;
      const bubble = event.target.closest(".bubble");
      if (!bubble) return;
      const row = bubble.closest(".msg");
      if (!row) return;
      cancelPress();
      pressStart = { x: event.clientX, y: event.clientY };
      pressId = row.dataset.id;
      pressTimer = setTimeout(() => {
        suppressClick = Date.now() + 720;
        homeHaptic();
        if (pressId) openMessageMenu(pressId);
        cancelPress();
      }, 520);
    });
    list?.addEventListener("pointermove", (event) => {
      if (!pressStart) return;
      if (Math.abs(event.clientX - pressStart.x) > 9 || Math.abs(event.clientY - pressStart.y) > 9) cancelPress();
    });
    list?.addEventListener("pointerup", cancelPress);
    list?.addEventListener("pointercancel", cancelPress);
    list?.addEventListener("pointerleave", cancelPress);
    list?.addEventListener("contextmenu", (event) => {
      const bubble = event.target.closest(".bubble");
      if (!bubble) return;
      event.preventDefault();
      const row = bubble.closest(".msg");
      if (row) openMessageMenu(row.dataset.id);
    });
    list?.addEventListener("click", (event) => {
      if (Date.now() < suppressClick) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (event.target.closest("[data-chat-load-earlier]")) {
        event.preventDefault();
        loadEarlierChat();
        return;
      }
      const voice = event.target.closest("[data-voice-play]");
      if (voice) {
        event.preventDefault();
        event.stopPropagation();
        playVoiceMessage(voice.dataset.voicePlay);
        return;
      }
      const pat = event.target.closest("[data-pat]");
      if (pat) {
        event.preventDefault();
        event.stopPropagation();
        sendPat(pat.dataset.pat);
        return;
      }
      const profile = event.target.closest("[data-profile]");
      if (profile) {
        event.preventDefault();
        event.stopPropagation();
        const profileId = profile.dataset.profile;
        clearTimeout(avatarTapTimer);
        avatarTapTimer = setTimeout(() => openPersonProfile(profileId), 280);
        return;
      }
      const preview = event.target.closest("[data-preview-image]");
      if (preview) {
        const message = state.messages.find((item) => item.id === preview.dataset.previewImage);
        if (message && message.image) openImagePreview(message.image.src);
        return;
      }
      const questionAnswer = event.target.closest("[data-question-answer]");
      if (questionAnswer) {
        event.preventDefault();
        event.stopPropagation();
        answerIncomingQuestion(questionAnswer.dataset.questionMessage, questionAnswer.dataset.questionAnswer);
        return;
      }
      const questionDecline = event.target.closest("[data-question-decline]");
      if (questionDecline) {
        event.preventDefault();
        event.stopPropagation();
        declineIncomingQuestion(questionDecline.dataset.questionDecline);
        return;
      }
      const proxyPay = event.target.closest("[data-proxy-pay]");
      if (proxyPay) {
        event.preventDefault();
        event.stopPropagation();
        acceptProxyPayment(proxyPay.dataset.proxyPay);
        return;
      }
      const proxyDecline = event.target.closest("[data-proxy-decline]");
      if (proxyDecline) {
        event.preventDefault();
        event.stopPropagation();
        declineProxyPayment(proxyDecline.dataset.proxyDecline);
        return;
      }
      const intimateAccept = event.target.closest("[data-intimate-accept]");
      if (intimateAccept) {
        event.preventDefault();
        event.stopPropagation();
        acceptIntimateUse(intimateAccept.dataset.intimateAccept);
        return;
      }
      const intimateDecline = event.target.closest("[data-intimate-decline]");
      if (intimateDecline) {
        event.preventDefault();
        event.stopPropagation();
        declineIntimateUse(intimateDecline.dataset.intimateDecline);
        return;
      }
      const giftAccept = event.target.closest("[data-gift-message-accept]");
      if (giftAccept) {
        event.preventDefault();
        event.stopPropagation();
        acceptGiftMessage(giftAccept.dataset.giftMessageAccept);
        return;
      }
      const giftReturn = event.target.closest("[data-gift-message-return]");
      if (giftReturn) {
        event.preventDefault();
        event.stopPropagation();
        declineGiftMessage(giftReturn.dataset.giftMessageReturn);
        return;
      }
      const redPacket = event.target.closest("[data-open-redpacket]");
      if (redPacket) {
        openRedPacketSheet(redPacket.dataset.openRedpacket);
        return;
      }
      const action = event.target.closest("[data-msg-action]");
      if (action) {
        const message = state.messages.find((item) => item.id === action.dataset.id);
        if (!message) return;
        if (action.dataset.msgAction === "copy") copyMessageText(message);
        else if (action.dataset.msgAction === "card") openMessageCardSheet(message);
        else if (action.dataset.msgAction === "recall") recallMessage(message.id);
        else if (action.dataset.msgAction === "delete") askDeleteMessage(message.id);
        return;
      }
      const bubble = event.target.closest(".bubble");
      if (!bubble) return;
      const row = bubble.closest(".msg");
      if (row) setSelectedMessage(row.dataset.id);
    });
    list?.addEventListener("dblclick", (event) => {
      const profile = event.target.closest("[data-profile]");
      if (!profile) return;
      event.preventDefault();
      event.stopPropagation();
      clearTimeout(avatarTapTimer);
      sendPat(profile.dataset.profile);
    });
    list?.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        const bubble = event.target.closest(".bubble");
        if (!bubble) return;
        event.preventDefault();
        const row = bubble.closest(".msg");
        if (row) setSelectedMessage(row.dataset.id);
      }
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && currentApp === "chat" && state.unread) {
      state.unread = 0;
      saveState();
      updateHomeBadge();
      renderChat({ scroll: false });
    }
  });

  /* ————— 字卡库 ————— */

  let libraryUi = { group: "all", category: "chat", subtype: "cards", search: "", bulk: false, selected: new Set() };

  const SORT_LABELS = { newest: "最新", oldest: "最早", alpha: "文字" };

  const CARD_CATEGORIES = [
    { id: "chat", label: "聊天回复", icon: () => icons.chat },
    { id: "vibe", label: "氛围互动", icon: () => icons.spark },
    { id: "status", label: "实时状态", icon: () => icons.clock }
  ];

  function cardPurposeOf(card) {
    if (!card || !card.groupId) return "chat";
    return cardGroupPurpose(card.groupId);
  }

  function cardCategoryOf(card) {
    const purpose = cardPurposeOf(card);
    if (purpose === "pat" || purpose === "mood" || purpose === "motto" || purpose === "did") return "vibe";
    return purpose === "status" ? "status" : "chat";
  }

  function cardPurposeCounts() {
    const counts = { chat: 0, vibe: 0, status: 0 };
    state.cards.items.forEach((card) => {
      const category = cardCategoryOf(card);
      if (counts[category] != null) counts[category] += 1;
    });
    counts.chat += state.stickers.custom.length;
    return counts;
  }

  function parseCardsText(text) {
    const entries = [];
    let currentGroup = "";
    String(text || "").replace(/\r\n?/g, "\n").split("\n").forEach((rawLine) => {
      const line = rawLine.trim();
      if (!line) return;
      const header = line.match(/^【([^】]+)】\s*(.*)$/);
      if (header) {
        currentGroup = header[1].trim() === "未分组" ? "" : header[1].trim();
        if (header[2].trim()) entries.push({ groupName: currentGroup, text: header[2].trim() });
        return;
      }
      entries.push({ groupName: currentGroup, text: line });
    });
    return entries;
  }

  function addCardEntries(entries, options = {}) {
    const replace = !!options.replace;
    if (replace) {
      state.cards.groups = [];
      state.cards.items = [];
    }
    const existing = new Set(state.cards.items.map((card) => `${card.groupId || ""}|${normalizeText(card.text)}`));
    const groupByKey = new Map(state.cards.groups.map((group) => [
      `${group.name}::${CARD_PURPOSES[group.purpose] ? group.purpose : "chat"}`,
      group
    ]));
    let added = 0;
    let skipped = 0;
    entries.forEach((entry) => {
      const text = String(entry.text || "").trim();
      if (!text) return;
      let groupId = entry.groupId || null;
      const groupName = String(entry.groupName || "").trim();
      const purpose = CARD_PURPOSES[entry.purpose] ? entry.purpose : "chat";
      if (!groupId && groupName) {
        const groupKey = `${groupName}::${purpose}`;
        let group = groupByKey.get(groupKey);
        if (!group) {
          group = { id: uid("group_"), name: groupName, muted: false, purpose };
          state.cards.groups.push(group);
          groupByKey.set(groupKey, group);
        }
        groupId = group.id;
      }
      const key = `${groupId || ""}|${normalizeText(text)}`;
      if (!key || existing.has(key)) {
        skipped += 1;
        return;
      }
      state.cards.items.push({
        id: uid("card_"),
        groupId: groupId || null,
        text,
        muted: false,
        createdAt: Date.now() + added
      });
      existing.add(key);
      added += 1;
    });
    saveState();
    renderLibrary();
    return { added, skipped };
  }

  function cardGroupName(card) {
    if (!card.groupId) return "未分组";
    const group = state.cards.groups.find((item) => item.id === card.groupId);
    return group ? group.name : "未分组";
  }

  function cardGroupOptionLabel(group) {
    const purpose = CARD_PURPOSES[group.purpose] ? group.purpose : "chat";
    const purposeName = purpose === "chat" ? "聊天回复" : CARD_PURPOSE_NAMES[purpose] || "自定义";
    return `${group.name} · ${purposeName}`;
  }

  function cardGroupSelectMarkup(selectedId = "", includeEmpty = true) {
    const options = [];
    if (includeEmpty) options.push(`<option value="">未分组 · 聊天回复</option>`);
    state.cards.groups.forEach((group) => {
      options.push(`<option value="${escapeAttr(group.id)}"${group.id === selectedId ? " selected" : ""}>${escapeHTML(cardGroupOptionLabel(group))}</option>`);
    });
    return options.join("");
  }

  function cardPurposeBadge(group) {
    const purpose = CARD_PURPOSES[group.purpose] ? group.purpose : "chat";
    const label = purpose === "chat" ? "聊天回复" : CARD_PURPOSE_NAMES[purpose] || "自定义";
    return `<span class="card-purpose-badge" data-purpose="${purpose}">${escapeHTML(label)}</span>`;
  }

  function filteredCards() {
    const search = libraryUi.search.trim().toLowerCase();
    let cards = state.cards.items.slice();
    if (libraryUi.category === "vibe") {
      cards = cards.filter((card) => ["pat", "mood", "motto", "did"].includes(cardPurposeOf(card)));
      if (libraryUi.subtype === "pat") cards = cards.filter((card) => cardPurposeOf(card) === "pat");
      else if (libraryUi.subtype === "mood") cards = cards.filter((card) => cardPurposeOf(card) === "mood");
      else if (libraryUi.subtype === "motto") cards = cards.filter((card) => cardPurposeOf(card) === "motto");
      else if (libraryUi.subtype === "did") cards = cards.filter((card) => cardPurposeOf(card) === "did");
    } else {
      cards = cards.filter((card) => cardCategoryOf(card) === libraryUi.category);
    }
    if (libraryUi.group === "ungrouped") cards = cards.filter((card) => !card.groupId);
    else if (libraryUi.group !== "all") cards = cards.filter((card) => card.groupId === libraryUi.group);
    if (search) {
      cards = cards.filter((card) => {
        const groupName = cardGroupName(card);
        return card.text.toLowerCase().includes(search) || groupName.toLowerCase().includes(search);
      });
    }
    if (state.cards.sort === "oldest") cards.sort((a, b) => a.createdAt - b.createdAt);
    else if (state.cards.sort === "alpha") cards.sort((a, b) => a.text.localeCompare(b.text, "zh-Hans-CN"));
    else cards.sort((a, b) => b.createdAt - a.createdAt);
    return cards;
  }

  function sortLabel() {
    return SORT_LABELS[state.cards.sort] || "最新";
  }

  function libraryEmptyMarkup() {
    return `
      <div class="empty-state">
        <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
          <rect x="18" y="16" width="52" height="64" rx="8" transform="rotate(7 18 16)" stroke="currentColor" stroke-width=".8" opacity=".5"/>
          <rect x="25" y="18" width="48" height="60" rx="8" stroke="currentColor" stroke-width="1"/>
          <path d="M35 34h28M35 44h20M35 54h24" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity=".65"/>
          <circle cx="68" cy="69" r="4" fill="var(--accent)"/>
        </svg>
        <p>${libraryUi.search ? "没有找到" : "一页空白"}</p>
      </div>
    `;
  }

  function addCustomSticker(onDone) {
    chooseFile("image/*", async (file) => {
      try {
        const image = await compressImageFile(file, 420, 230000);
        state.stickers.custom.push({
          id: uid("sticker_"),
          name: file.name ? file.name.replace(/\.[^.]+$/, "").slice(0, 40) : "自定义表情",
          src: image.src,
          createdAt: Date.now()
        });
        state.stickers.custom = state.stickers.custom.slice(-80);
        markModule("stickers");
        saveState();
        if (currentApp === "library") renderLibrary();
        if (typeof onDone === "function") onDone();
        showToast("表情已添加");
      } catch (error) {
        showToast("图片读取失败");
      }
    });
  }

  function filteredStickers() {
    const search = libraryUi.search.trim().toLowerCase();
    return state.stickers.custom
      .filter((sticker) => !search || String(sticker.name || "").toLowerCase().includes(search))
      .slice()
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  function stickerLibraryMarkup() {
    const stickers = filteredStickers();
    return `
      <div class="library-sticker-wrap">
        <div class="library-sticker-grid">
          ${stickers.map((sticker) => `
            <div class="library-sticker" data-sticker-id="${sticker.id}">
              <img src="${escapeAttr(sticker.src)}" alt="${escapeAttr(sticker.name || "表情")}" loading="lazy">
              <button type="button" data-sticker-delete="${sticker.id}" aria-label="删除表情">${icons.close}</button>
            </div>
          `).join("")}
          <button type="button" class="library-sticker-add" data-sticker-add aria-label="添加表情包">${icons.plus}<span>添加</span></button>
        </div>
        ${stickers.length ? "" : `<div class="library-sticker-empty">还没有表情包，点上方「添加」上传</div>`}
        <button type="button" class="library-sticker-transfer" data-sticker-transfer>${icons.upload}<span>导入 / 导出表情包</span></button>
      </div>
    `;
  }

  function renderLibrary() {
    if (!$("#card-list")) return;
    const count = $("#library-count");
    if (count) count.textContent = state.cards.items.length ? String(state.cards.items.length) : "";
    const search = $("#library-search");
    if (search && search.value !== libraryUi.search) search.value = libraryUi.search;
    const sortLabelEl = $("#sort-label");
    if (sortLabelEl) sortLabelEl.textContent = sortLabel();

    const counts = cardPurposeCounts();
    const categoriesEl = $("#library-categories");
    if (categoriesEl) {
      categoriesEl.innerHTML = CARD_CATEGORIES.map((category) => `
        <button type="button" class="library-category${libraryUi.category === category.id ? " is-active" : ""}" data-category="${category.id}">
          <span>${escapeHTML(category.label)}</span><small>${counts[category.id] || 0}</small>
        </button>
      `).join("");
    }

    const isStickerView = libraryUi.category === "chat" && libraryUi.subtype === "stickers";
    const subtypesEl = $("#library-subtypes");
    if (subtypesEl) {
      subtypesEl.hidden = libraryUi.category === "status";
      if (libraryUi.category === "chat") {
        subtypesEl.innerHTML = `
          <button type="button" class="library-subtype${libraryUi.subtype === "cards" ? " is-active" : ""}" data-subtype="cards"><i class="library-subtype-icon">${icons.card}</i><span>主字卡</span><small>${cardsForPurpose("chat").length}</small></button>
          <button type="button" class="library-subtype${libraryUi.subtype === "stickers" ? " is-active" : ""}" data-subtype="stickers"><i class="library-subtype-icon">${icons.spark}</i><span>表情包</span><small>${state.stickers.custom.length}</small></button>
        `;
      } else if (libraryUi.category === "vibe") {
        subtypesEl.innerHTML = `
          <button type="button" class="library-subtype${libraryUi.subtype === "pat" ? " is-active" : ""}" data-subtype="pat"><i class="library-subtype-icon">${icons.wave}</i><span>拍一拍</span><small>${cardsForPurpose("pat").length}</small></button>
          <button type="button" class="library-subtype${libraryUi.subtype === "mood" ? " is-active" : ""}" data-subtype="mood"><i class="library-subtype-icon">${icons.spark}</i><span>心情</span><small>${cardsForPurpose("mood").length}</small></button>
          <button type="button" class="library-subtype${libraryUi.subtype === "motto" ? " is-active" : ""}" data-subtype="motto"><i class="library-subtype-icon">${icons.card}</i><span>格言</span><small>${cardsForPurpose("motto").length}</small></button>
        <button type="button" class="library-subtype${libraryUi.subtype === "did" ? " is-active" : ""}" data-subtype="did"><i class="library-subtype-icon">${icons.sun}</i><span>今天做了什么</span><small>${cardsForPurpose("did").length}</small></button>
        `;
      }
    }
    if (count) {
      const shown = isStickerView ? filteredStickers().length : state.cards.items.length;
      count.textContent = `${shown} 条内容`;
    }
    const sortButton = $("#library-sort");
    if (sortButton) sortButton.hidden = isStickerView;

    const visibleGroups = state.cards.groups
      .filter((group) => {
        const purpose = group.purpose || "chat";
        if (libraryUi.category === "vibe") return purpose === libraryUi.subtype;
        return purpose === libraryUi.category;
      });

    if (libraryUi.group !== "all" && libraryUi.group !== "ungrouped"
      && !visibleGroups.some((group) => group.id === libraryUi.group)) {
      libraryUi.group = "all";
    }

    const tabs = [`<button type="button" class="group-tab${libraryUi.group === "all" ? " is-active" : ""}" data-group="all">全部<small>${filteredCards().length}</small></button>`]
      .concat(visibleGroups.map((group) => {
        const count = state.cards.items.filter((card) => {
          if (card.groupId !== group.id) return false;
          const purpose = cardPurposeOf(card);
          if (libraryUi.category === "vibe") return purpose === libraryUi.subtype;
          return purpose !== "pat" && purpose !== "mood" && purpose === libraryUi.category;
        }).length;
        return `
        <button type="button" class="group-tab${libraryUi.group === group.id ? " is-active" : ""}" data-group="${group.id}" title="${escapeAttr(cardGroupOptionLabel(group))}">
          ${group.muted ? '<i class="muted-mark"></i>' : ""}${escapeHTML(group.name)}<small>${count}</small>
        </button>
      `;
      }))
      .concat(["<button type=\"button\" class=\"group-tab group-tab--add\" data-group-add=\"1\" aria-label=\"新建分组\">＋</button>"]);
    const tabsEl = $("#group-tabs");
    if (tabsEl) {
      tabsEl.innerHTML = tabs.join("");
      tabsEl.hidden = isStickerView;
    }

    const cards = isStickerView ? [] : filteredCards();
    const list = $("#card-list");
    if (!list) return;
    list.classList.toggle("is-bulk", libraryUi.bulk && !isStickerView);
    if (isStickerView) {
      list.innerHTML = stickerLibraryMarkup();
      const bulkBarHidden = $("#bulk-bar");
      if (bulkBarHidden) bulkBarHidden.hidden = true;
      return;
    }
    const showTimeCard = presenceState.ready && !libraryUi.bulk && libraryUi.category === "chat" && libraryUi.group === "all" && !libraryUi.search.trim();
    const timeCard = showTimeCard ? presenceCardMarkup() : "";
    if (!cards.length) {
      list.innerHTML = timeCard + libraryEmptyMarkup();
    } else {
      list.innerHTML = timeCard + cards.map((card, index) => {
        const group = state.cards.groups.find((item) => item.id === card.groupId);
        const groupMuted = group && group.muted;
        const selected = libraryUi.selected.has(card.id) ? " is-selected" : "";
        return `
          <article class="card-item${card.muted || groupMuted ? " is-muted" : ""}${selected}" data-card-id="${card.id}" style="animation-delay:${Math.min(index * 22, 150)}ms">
            <span class="card-check" aria-hidden="true"></span>
            <div class="card-main">
              <div class="card-topline">
                <i class="card-group-dot"></i>
                <span>${escapeHTML(cardGroupName(card))}</span>
                ${group && group.purpose && group.purpose !== "chat" ? cardPurposeBadge(group) : ""}
                ${card.muted || groupMuted ? '<span class="muted-word">已屏蔽</span>' : ""}
              </div>
              <div class="card-text">${escapeHTML(card.text)}</div>
            </div>
            <button type="button" class="card-more" data-card-more="${card.id}" aria-label="主字卡操作">${icons.dots}</button>
          </article>
        `;
      }).join("");
    }

    const bulkBar = $("#bulk-bar");
    if (bulkBar) bulkBar.hidden = !libraryUi.bulk;
    const bulkCount = $("#bulk-count");
    if (bulkCount) bulkCount.textContent = String(libraryUi.selected.size);
    const selectedCards = state.cards.items.filter((card) => libraryUi.selected.has(card.id));
    const allMuted = selectedCards.length > 0 && selectedCards.every((card) => card.muted);
    const muteButton = $("#bulk-mute");
    if (muteButton) muteButton.textContent = allMuted ? "取消屏蔽" : "屏蔽";
    const selectAll = $("#bulk-select-all");
    if (selectAll) {
      const allSelected = cards.length > 0 && cards.every((card) => libraryUi.selected.has(card.id));
      selectAll.textContent = allSelected ? "取消全选" : "全选";
    }
  }

  function toggleBulkMode(force) {
    libraryUi.bulk = typeof force === "boolean" ? force : !libraryUi.bulk;
    if (!libraryUi.bulk) libraryUi.selected.clear();
    renderLibrary();
  }

  function openAddCardsSheet(initialTab = "single") {
    let tab = initialTab;
    const currentGroup = ["all", "ungrouped"].includes(libraryUi.group) ? "" : libraryUi.group;
    const categoryPurpose = libraryUi.category === "vibe" ? libraryUi.subtype : libraryUi.category;
    const preferredGroup = currentGroup && cardGroupPurpose(currentGroup) === categoryPurpose ? currentGroup : "";
    const groupOptions = cardGroupSelectMarkup(preferredGroup);
    const api = showSheet({
      title: "添加主字卡",
      className: "modal-sheet--tall",
      body: `
        <div class="sheet-tabs">
          <button type="button" class="sheet-tab${tab === "single" ? " is-active" : ""}" data-add-tab="single">单张</button>
          <button type="button" class="sheet-tab${tab === "batch" ? " is-active" : ""}" data-add-tab="batch">批量</button>
        </div>
        <div data-add-panel="single">
          <div class="sheet-form">
            <label class="sheet-field"><span>内容</span><textarea class="sheet-textarea" id="single-card-text" placeholder="写下一句话…"></textarea></label>
            <label class="sheet-field"><span>分组</span><select class="sheet-select" id="single-card-group">${groupOptions}</select></label>
            <div class="field-hint">分组决定用途：聊天回复、氛围互动（拍一拍 / 心情 / 格言）、实时状态，互不混用。</div>
          </div>
        </div>
        <div data-add-panel="batch" hidden>
          <div class="sheet-form">
            <label class="sheet-field"><span>批量内容</span><textarea class="sheet-textarea" id="batch-card-text" placeholder="【呢喃】&#10;今天也辛苦了。&#10;晚风很好。&#10;【日常】&#10;记得吃饭。"></textarea></label>
            <label class="sheet-field"><span>统一分组（可选）</span><select class="sheet-select" id="batch-card-group">${groupOptions}</select></label>
            <div class="field-hint">选择分组后，批量内容会全部放进该分组；不选则按【分组名】标题自动归类。</div>
          </div>
        </div>
        <div class="sheet-buttons">
          <button type="button" data-add-cancel>取消</button>
          <button type="button" class="is-primary" data-add-save>添加</button>
        </div>
      `,
      onMount: (body) => {
        const switchTab = (next) => {
          tab = next;
          $$("[data-add-tab]", body).forEach((button) => button.classList.toggle("is-active", button.dataset.addTab === tab));
          $$("[data-add-panel]", body).forEach((panel) => {
            panel.hidden = panel.dataset.addPanel !== tab;
          });
          setTimeout(() => {
            const field = tab === "single" ? $("#single-card-text", body) : $("#batch-card-text", body);
            field?.focus();
          }, 50);
        };
        $$("[data-add-tab]", body).forEach((button) => button.addEventListener("click", () => switchTab(button.dataset.addTab)));
        $("[data-add-cancel]", body).addEventListener("click", () => api.close());
        $("[data-add-save]", body).addEventListener("click", () => {
          if (tab === "single") {
            const text = $("#single-card-text", body).value;
            if (!text.trim()) return showToast("写点什么吧");
            const result = addCardEntries([{ text, groupId: $("#single-card-group", body).value || null }]);
            api.close();
            showToast(result.added ? `已加入 ${result.added} 张` : "已有相同的主字卡");
          } else {
            const entries = parseCardsText($("#batch-card-text", body).value);
            if (!entries.length) return showToast("写点什么吧");
            const fixedGroup = $("#batch-card-group", body).value || "";
            const result = addCardEntries(fixedGroup ? entries.map((entry) => ({ ...entry, groupId: fixedGroup })) : entries);
            api.close();
            showToast(result.added ? `已加入 ${result.added} 张${result.skipped ? ` · 重复 ${result.skipped}` : ""}` : "已有相同的主字卡");
          }
        });
        setTimeout(() => $("#single-card-text", body)?.focus(), 320);
      }
    });
  }

  function openMessageCardSheet(message) {
    const currentGroup = ["all", "ungrouped"].includes(libraryUi.group) ? "" : libraryUi.group;
    const preferredGroup = currentGroup && cardGroupPurpose(currentGroup) === "chat" ? currentGroup : "";
    const groupOptions = cardGroupSelectMarkup(preferredGroup);
    const api = showSheet({
      title: "存为主字卡",
      body: `
        <div class="sheet-form">
          <label class="sheet-field"><span>内容</span><textarea class="sheet-textarea" id="message-card-text">${escapeHTML(message.text)}</textarea></label>
          <label class="sheet-field"><span>分组</span><select class="sheet-select" id="message-card-group">${groupOptions}</select></label>
        </div>
        <div class="sheet-buttons">
          <button type="button" data-message-card-cancel>取消</button>
          <button type="button" class="is-primary" data-message-card-save>加入字卡</button>
        </div>
      `,
      onMount: (body) => {
        $("#message-card-text", body)?.focus();
        $("[data-message-card-cancel]", body).addEventListener("click", () => api.close());
        $("[data-message-card-save]", body).addEventListener("click", () => {
          const text = $("#message-card-text", body).value;
          if (!text.trim()) return showToast("写点什么吧");
          const result = addCardEntries([{ text, groupId: $("#message-card-group", body).value || null }]);
          api.close();
          showToast(result.added ? "已加入主字卡" : "已有相同的主字卡");
        });
      }
    });
  }

  function openCardEditSheet(card) {
    if (!card) return;
    const groupOptions = cardGroupSelectMarkup(card.groupId || "");
    const purpose = cardGroupPurpose(card.groupId);
    const placeholderHint = purpose === "pat"
      ? "拍一拍主字卡可用 {actor} 表示动作发起者，{target} 表示被拍的人。"
      : purpose === "mood"
        ? "心情主字卡会作为角色当前心情显示在对话顶部，并定期轮换。"
        : purpose === "motto"
          ? "格言主字卡会显示在图片预览界面的顶部。"
          : purpose === "status"
          ? "实时状态主字卡会出现在首页实时状态，建议保持一句简短的话。"
          : "";
    const api = showSheet({
      title: "编辑主字卡",
      body: `
        <div class="sheet-form">
          <label class="sheet-field"><span>内容</span><textarea class="sheet-textarea" id="edit-card-text">${escapeHTML(card.text)}</textarea></label>
          <label class="sheet-field"><span>分组</span><select class="sheet-select" id="edit-card-group">${groupOptions}</select></label>
          ${placeholderHint ? `<div class="field-hint">${escapeHTML(placeholderHint)}</div>` : ""}
        </div>
        <div class="sheet-buttons">
          <button type="button" class="is-danger" id="edit-card-delete">删除</button>
          <button type="button" class="is-primary" id="edit-card-save">保存</button>
        </div>
      `,
      onMount: (body) => {
        $("#edit-card-save", body).addEventListener("click", () => {
          const text = $("#edit-card-text", body).value.trim();
          if (!text) return showToast("写点什么吧");
          card.text = text;
          card.groupId = $("#edit-card-group", body).value || null;
          saveState();
          api.close();
          renderLibrary();
          showToast("已保存");
        });
        $("#edit-card-delete", body).addEventListener("click", async () => {
          api.close();
          const ok = await confirmSheet({
            title: "删除主字卡",
            message: "这张主字卡会被删除。",
            confirmText: "删除",
            danger: true
          });
          if (ok) {
            state.cards.items = state.cards.items.filter((item) => item.id !== card.id);
            libraryUi.selected.delete(card.id);
            saveState();
            renderLibrary();
            showToast("主字卡已删除");
          }
        });
      }
    });
  }

  function openMoveCardSheet(ids) {
    const cards = state.cards.items.filter((card) => ids.includes(card.id));
    if (!cards.length) return;
    const options = [{ id: "", name: "未分组" }].concat(state.cards.groups.map((group) => ({ id: group.id, name: group.name })));
    showSheet({
      title: cards.length > 1 ? `移动 ${cards.length} 张` : "移动到",
      body: `<div class="pick-list">${options.map((group) => `
        <button type="button" class="pick-item" data-pick-group="${group.id}">
          <i class="pick-dot"></i><span>${escapeHTML(group.name)}</span>
        </button>
      `).join("")}</div>`,
      onMount: (body) => {
        $$("[data-pick-group]", body).forEach((button) => {
          button.addEventListener("click", () => {
            const groupId = button.dataset.pickGroup || null;
            cards.forEach((card) => { card.groupId = groupId; });
            saveState();
            libraryUi.selected.clear();
            if (libraryUi.bulk) renderLibrary();
            else renderLibrary();
            closeSheet();
            showToast("已移动");
          });
        });
      }
    });
  }

  function openCardMenu(card) {
    if (!card) return;
    showActions("自定义回复", [
      { label: "编辑", icon: icons.edit, onClick: () => openCardEditSheet(card) },
      { label: "移动", icon: icons.folder, onClick: () => openMoveCardSheet([card.id]) },
      {
        label: card.muted ? "取消屏蔽" : "屏蔽",
        icon: card.muted ? icons.eye : icons.eyeOff,
        onClick: () => {
          card.muted = !card.muted;
          saveState();
          renderLibrary();
          showToast(card.muted ? "已屏蔽" : "已取消屏蔽");
        }
      },
      {
        label: "删除",
        icon: icons.trash,
        danger: true,
        onClick: async () => {
          const ok = await confirmSheet({
            title: "删除主字卡",
            message: "这张主字卡会被删除。",
            confirmText: "删除",
            danger: true
          });
          if (!ok) return;
          state.cards.items = state.cards.items.filter((item) => item.id !== card.id);
          libraryUi.selected.delete(card.id);
          saveState();
          renderLibrary();
          showToast("主字卡已删除");
        }
      }
    ]);
  }

  function openGroupPicker() {
    showActions("排序", [
      { label: "最新", icon: icons.clock, onClick: () => setSort("newest"), meta: state.cards.sort === "newest" ? "当前" : "" },
      { label: "最早", icon: icons.clock, onClick: () => setSort("oldest"), meta: state.cards.sort === "oldest" ? "当前" : "" },
      { label: "文字", icon: icons.card, onClick: () => setSort("alpha"), meta: state.cards.sort === "alpha" ? "当前" : "" }
    ]);
  }

  function setSort(sort) {
    state.cards.sort = sort;
    saveState();
    renderLibrary();
  }

  function openGroupManager() {
    const body = state.cards.groups.length
      ? `<div class="group-manage-list">${state.cards.groups.map((group) => {
          const count = state.cards.items.filter((card) => card.groupId === group.id).length;
          return `
            <div class="group-manage-row" data-manage-group="${group.id}">
              <button type="button" class="mini-switch${group.muted ? " is-on" : ""}" data-group-muted="${group.id}" aria-label="屏蔽分组"></button>
              <input type="text" value="${escapeAttr(group.name)}" maxlength="40" data-group-name="${group.id}">
              <button type="button" class="group-purpose-badge" data-group-purpose="${group.id}" title="切换分组用途">${escapeHTML(CARD_PURPOSES[group.purpose] || "聊天回复")}</button>
              <span class="manage-count">${count}</span>
              <button type="button" class="mini-danger" data-group-delete="${group.id}" aria-label="删除分组">${icons.trash}</button>
            </div>
          `;
        }).join("")}</div>`
      : `<div class="empty-state" style="min-height:160px"><p>还没有分组</p></div>`;
    const api = showSheet({
      title: "管理分组",
      body: `
        ${body}
        <button type="button" class="add-member" id="add-group-manager">${icons.plus}<span>新建分组</span></button>
      `,
      onMount: (sheetBody) => {
        $$("[data-group-muted]", sheetBody).forEach((button) => {
          button.addEventListener("click", () => {
            const group = state.cards.groups.find((item) => item.id === button.dataset.groupMuted);
            if (!group) return;
            group.muted = !group.muted;
            button.classList.toggle("is-on", group.muted);
            saveState();
            renderLibrary();
          });
        });
        $$("[data-group-name]", sheetBody).forEach((input) => {
          input.addEventListener("change", () => {
            const group = state.cards.groups.find((item) => item.id === input.dataset.groupName);
            if (!group) return;
            const value = input.value.trim();
            if (!value) {
              input.value = group.name;
              return;
            }
            group.name = value;
            saveState();
            renderLibrary();
          });
        });
        $$("[data-group-purpose]", sheetBody).forEach((button) => {
          button.addEventListener("click", () => {
            const group = state.cards.groups.find((item) => item.id === button.dataset.groupPurpose);
            if (!group) return;
            const current = CARD_PURPOSES[group.purpose] ? group.purpose : "chat";
            showActions("分组用途", Object.keys(CARD_PURPOSES).map((purpose) => ({
              label: CARD_PURPOSES[purpose],
              icon: purpose === "chat" ? icons.chat : purpose === "pat" ? icons.wave : icons.spark,
              meta: current === purpose ? "当前" : "",
              onClick: () => {
                group.purpose = purpose;
                state.cards.purposeSeeded = true;
                saveState();
                renderLibrary();
                showToast(`用途已设为${CARD_PURPOSES[purpose]}`);
              }
            })));
          });
        });
        $$("[data-group-delete]", sheetBody).forEach((button) => {
          button.addEventListener("click", async () => {
            const group = state.cards.groups.find((item) => item.id === button.dataset.groupDelete);
            if (!group) return;
            const count = state.cards.items.filter((card) => card.groupId === group.id).length;
            api.close();
            const ok = await confirmSheet({
              title: "删除分组",
              message: `「${group.name}」及其中 ${count} 张字卡会被删除。`,
              confirmText: "删除",
              danger: true
            });
            if (!ok) return;
            state.cards.groups = state.cards.groups.filter((item) => item.id !== group.id);
            state.cards.items = state.cards.items.filter((card) => card.groupId !== group.id);
            if (libraryUi.group === group.id) libraryUi.group = "all";
            saveState();
            renderLibrary();
            showToast("分组已删除");
          });
        });
        $("#add-group-manager", sheetBody)?.addEventListener("click", async () => {
          api.close();
          const name = await showPrompt({ title: "新建分组", label: "名称", placeholder: "分组名称" });
          if (!name) return;
          state.cards.groups.push({ id: uid("group_"), name: name.slice(0, 40), muted: false });
          saveState();
          renderLibrary();
          showToast("分组已新建");
        });
      }
    });
  }

  function openGroupCreate(defaultPurpose = "chat") {
    showPrompt({ title: "新建分组", label: "名称", placeholder: "分组名称" }).then((name) => {
      if (!name) return;
      const group = { id: uid("group_"), name: name.slice(0, 40), muted: false, purpose: CARD_PURPOSES[defaultPurpose] ? defaultPurpose : "chat" };
      state.cards.groups.push(group);
      saveState();
      renderLibrary();
      if (group.purpose !== "chat") {
        showToast(`已新建「${group.name}」· ${CARD_PURPOSES[group.purpose]}`);
        return;
      }
      showActions("分组用途", Object.keys(CARD_PURPOSES).map((purpose) => ({
        label: CARD_PURPOSES[purpose],
        meta: purpose === "chat" ? "默认" : "",
        onClick: () => {
          group.purpose = purpose;
          state.cards.purposeSeeded = true;
          saveState();
          renderLibrary();
          showToast(`已新建「${group.name}」· ${CARD_PURPOSES[purpose]}`);
        }
      })));
    });
  }

  function deleteSelectedCards() {
    const ids = Array.from(libraryUi.selected);
    if (!ids.length) return showToast("先选择主字卡");
    confirmSheet({
      title: "删除主字卡",
      message: `${ids.length} 张字卡会被删除。`,
      confirmText: "删除",
      danger: true
    }).then((ok) => {
      if (!ok) return;
      state.cards.items = state.cards.items.filter((card) => !libraryUi.selected.has(card.id));
      libraryUi.selected.clear();
      saveState();
      renderLibrary();
      showToast("已删除");
    });
  }

  function toggleSelectedCardsMute() {
    const cards = state.cards.items.filter((card) => libraryUi.selected.has(card.id));
    if (!cards.length) return showToast("先选择主字卡");
    const allMuted = cards.every((card) => card.muted);
    cards.forEach((card) => { card.muted = !allMuted; });
    saveState();
    renderLibrary();
    showToast(allMuted ? "已取消屏蔽" : "已屏蔽");
  }

  function exportCardsText() {
    const lines = [];
    state.cards.groups.forEach((group) => {
      const cards = state.cards.items.filter((card) => card.groupId === group.id);
      if (!cards.length) return;
      lines.push(`【${group.name}】`);
      cards.forEach((card) => lines.push(card.text));
      lines.push("");
    });
    const ungrouped = state.cards.items.filter((card) => !card.groupId);
    if (ungrouped.length) {
      lines.push("【未分组】");
      ungrouped.forEach((card) => lines.push(card.text));
    }
    downloadFile(`z-cards-${dateKey(Date.now())}.txt`, lines.join("\n"), "text/plain;charset=utf-8");
    showToast("自定义回复已导出");
  }

  function cardsTransferPayload(groupIds, includeUngrouped = true) {
    const groups = state.cards.groups
      .filter((group) => groupIds.includes(group.id))
      .map((group) => ({
        id: group.id,
        name: group.name,
        purpose: CARD_PURPOSES[group.purpose] ? group.purpose : "chat",
        muted: !!group.muted
      }));
    const items = state.cards.items
      .filter((card) => (card.groupId ? groupIds.includes(card.groupId) : includeUngrouped))
      .map((card) => ({
        groupId: card.groupId,
        groupName: cardGroupName(card),
        text: card.text,
        muted: !!card.muted,
        createdAt: card.createdAt
      }));
    return {
      app: "Z",
      kind: "cards",
      version: 2,
      exportedAt: new Date().toISOString(),
      groups,
      items
    };
  }

  function openCardExportSheet() {
    const selected = new Set(state.cards.groups.map((group) => group.id));
    const ungroupedCount = state.cards.items.filter((card) => !card.groupId).length;
    let includeUngrouped = true;
    const api = showSheet({
      title: "导出自定义回复",
      className: "modal-sheet--tall",
      body: `
        <p class="sheet-message">选择要导出的主字卡分组，不同用途会各自保留。</p>
        <div class="pick-list" data-export-list>
          ${state.cards.groups.map((group) => {
            const count = state.cards.items.filter((card) => card.groupId === group.id).length;
            return `
              <button type="button" class="pick-item is-active" data-export-group="${group.id}">
                <i class="pick-dot"></i>
                <span>${escapeHTML(group.name)}</span>
                <span class="pick-meta">${escapeHTML(CARD_PURPOSES[group.purpose] || "聊天回复")} · ${count} 张</span>
              </button>
            `;
          }).join("")}
          ${ungroupedCount ? `
            <button type="button" class="pick-item is-active" data-export-ungrouped>
              <i class="pick-dot"></i>
              <span>未分组</span>
              <span class="pick-meta">聊天回复 · ${ungroupedCount} 张</span>
            </button>
          ` : ""}
        </div>
        <div class="sheet-buttons">
          <button type="button" data-export-all>全选 / 全不选</button>
          <button type="button" data-export-txt>导出文本</button>
          <button type="button" class="is-primary" data-export-json>导出 JSON</button>
        </div>
      `,
      onMount: (body) => {
        const toggle = (button) => {
          if (button.hasAttribute("data-export-ungrouped")) {
            includeUngrouped = !includeUngrouped;
            button.classList.toggle("is-active", includeUngrouped);
            return;
          }
          const id = button.dataset.exportGroup;
          if (selected.has(id)) selected.delete(id);
          else selected.add(id);
          button.classList.toggle("is-active", selected.has(id));
        };
        $$("[data-export-group], [data-export-ungrouped]", body).forEach((button) => {
          button.addEventListener("click", () => toggle(button));
        });
        $("[data-export-all]", body).addEventListener("click", () => {
          const allOn = selected.size === state.cards.groups.length && includeUngrouped;
          selected.clear();
          if (!allOn) state.cards.groups.forEach((group) => selected.add(group.id));
          includeUngrouped = !allOn;
          $$("[data-export-group]", body).forEach((button) => {
            button.classList.toggle("is-active", selected.has(button.dataset.exportGroup));
          });
          $("[data-export-ungrouped]", body)?.classList.toggle("is-active", includeUngrouped);
        });
        $("[data-export-json]", body).addEventListener("click", () => {
          if (!selected.size && !includeUngrouped) return showToast("至少选择一个分组");
          const payload = cardsTransferPayload(Array.from(selected), includeUngrouped);
          downloadFile(`z-cards-${dateKey(Date.now())}.json`, JSON.stringify(payload, null, 2), "application/json");
          api.close();
          showToast(`已导出 ${payload.items.length} 张主字卡`);
        });
        $("[data-export-txt]", body).addEventListener("click", () => {
          const lines = [];
          state.cards.groups.filter((group) => selected.has(group.id)).forEach((group) => {
            const cards = state.cards.items.filter((card) => card.groupId === group.id);
            if (!cards.length) return;
            lines.push(`【${group.name}】`);
            cards.forEach((card) => lines.push(card.text));
            lines.push("");
          });
          if (includeUngrouped) {
            const ungrouped = state.cards.items.filter((card) => !card.groupId);
            if (ungrouped.length) {
              lines.push("【未分组】");
              ungrouped.forEach((card) => lines.push(card.text));
            }
          }
          if (!lines.length) return showToast("没有可导出的内容");
          downloadFile(`z-cards-${dateKey(Date.now())}.txt`, lines.join("\n"), "text/plain;charset=utf-8");
          api.close();
          showToast("自定义回复已导出");
        });
      }
    });
    return api;
  }

  function externalEntryText(value) {
    if (typeof value === "string") return value.trim();
    if (value && typeof value === "object") {
      const text = value.text || value.content || value.value || value.kaomoji || "";
      return String(text || "").trim();
    }
    return "";
  }

  function externalGroupTexts(group) {
    const list = Array.isArray(group.items) ? group.items
      : Array.isArray(group.kaomojis) ? group.kaomojis
        : Array.isArray(group.list) ? group.list
          : Array.isArray(group.texts) ? group.texts
            : [];
    return list.map(externalEntryText).filter(Boolean);
  }

  function externalCardEntries(parsed) {
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];
    if ((parsed.app === "Ling" || parsed.app === "Z" || parsed.kind)) return [];
    const externalKeys = ["customReplies", "customPokes", "customStatuses", "customMottos", "customIntros", "customEmojis", "kaomojiLibrary"];
    if (!externalKeys.some((key) => Array.isArray(parsed[key]))) return [];
    const entries = [];
    const collect = (values, groups, purpose, label, transform) => {
      const shape = typeof transform === "function" ? transform : (text) => text;
      const covered = new Set();
      (Array.isArray(groups) ? groups : []).forEach((group) => {
        if (!group || typeof group !== "object") return;
        const name = String(group.name || "").trim().slice(0, 40) || label;
        externalGroupTexts(group).forEach((text) => {
          covered.add(normalizeText(text));
          const cleaned = shape(text).trim();
          if (cleaned) entries.push({ text: cleaned, groupName: name, purpose });
        });
      });
      (Array.isArray(values) ? values : []).forEach((value) => {
        const text = externalEntryText(value);
        if (!text || covered.has(normalizeText(text))) return;
        covered.add(normalizeText(text));
        const cleaned = shape(text).trim();
        if (cleaned) entries.push({ text: cleaned, groupName: label, purpose });
      });
    };
    collect(parsed.customReplies, parsed.customReplyGroups, "chat", "");
    collect(parsed.customPokes, parsed.customPokeGroups, "pat", "拍一拍");
    collect(parsed.customStatuses, parsed.customStatusGroups, "status", "状态");
    collect(parsed.customMottos, parsed.customMottoGroups, "motto", "格言");
    collect(parsed.customIntros, parsed.customIntroGroups, "motto", "开场白", (text) => text.replace(/\s*\|\s*/g, " · "));
    collect(parsed.customEmojis, parsed.customEmojiGroups, "chat", "表情");
    collect(parsed.kaomojiLibrary, parsed.kaomojiGroups, "chat", "颜文字");
    return entries;
  }

  function parseCardTransferFile(text, filename = "") {
    const raw = String(text || "").trim();
    if (!raw) return null;
    if (raw.startsWith("{") || raw.startsWith("[")) {
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch (error) {
        return null;
      }
      if (Array.isArray(parsed)) {
        return { groups: [], items: parsed.map((item) => ({ text: item.text, groupName: item.groupName || "", purpose: "chat" })) };
      }
      if (parsed && parsed.kind === "cards" && Array.isArray(parsed.items)) {
        return {
          groups: Array.isArray(parsed.groups) ? parsed.groups : [],
          items: parsed.items.map((item) => ({
            text: String(item.text || ""),
            groupId: item.groupId || null,
            groupName: item.groupName || "",
            purpose: item.purpose || "chat",
            muted: !!item.muted,
            createdAt: Number(item.createdAt) || Date.now()
          }))
        };
      }
      if (parsed && parsed.cards && Array.isArray(parsed.cards.items)) {
        return {
          groups: Array.isArray(parsed.cards.groups) ? parsed.cards.groups : [],
          items: parsed.cards.items.map((item) => ({
            text: String(item.text || ""),
            groupId: item.groupId || null,
            purpose: item.purpose || "chat",
            muted: !!item.muted,
            createdAt: Number(item.createdAt) || Date.now()
          }))
        };
      }
      const external = externalCardEntries(parsed);
      if (external.length) {
        return { groups: [], items: external, external: true };
      }
      return null;
    }
    const entries = parseCardsText(raw);
    if (!entries.length) return null;
    return {
      groups: [],
      items: entries.map((entry) => ({ text: entry.text, groupName: entry.groupName || "", purpose: "chat" }))
    };
  }

  function openCardImportSheet(payload, filename = "") {
    const fileGroups = new Map();
    const groupNameById = new Map((payload.groups || []).map((group) => [group.id, group]));
    payload.items.forEach((item) => {
      const meta = item.groupId ? groupNameById.get(item.groupId) : null;
      const name = String(item.groupName || (meta && meta.name) || "未分组").trim() || "未分组";
      const purpose = CARD_PURPOSES[(meta && meta.purpose) || item.purpose] ? ((meta && meta.purpose) || item.purpose) : "chat";
      const key = `${name}::${purpose}`;
      if (!fileGroups.has(key)) fileGroups.set(key, { name, purpose, count: 0, items: [] });
      const entry = fileGroups.get(key);
      entry.count += 1;
      entry.items.push(item);
    });
    const selected = new Set(Array.from(fileGroups.keys()));
    const displayName = filename.length > 36 ? `${filename.slice(0, 16)}…${filename.slice(-16)}` : filename;
    const source = payload.external
      ? `已识别外部字卡库备份，共 ${payload.items.length} 张。`
      : `来自 ${escapeHTML(displayName || "文件")}，共 ${payload.items.length} 张。`;
    const api = showSheet({
      title: "导入自定义回复",
      className: "modal-sheet--tall",
      body: `
        <p class="sheet-message">${source}选择要导入的分组。</p>
        <div class="pick-list" data-import-list>
          ${Array.from(fileGroups.values()).map((group) => `
            <button type="button" class="pick-item is-active" data-import-group="${escapeAttr(group.name)}::${group.purpose}">
              <i class="pick-dot"></i>
              <span>${escapeHTML(group.name)}</span>
              <span class="pick-meta">${escapeHTML(CARD_PURPOSES[group.purpose] || "聊天回复")} · ${group.count} 张</span>
            </button>
          `).join("")}
        </div>
        <div class="sheet-buttons">
          <button type="button" data-import-toggle>全选 / 全不选</button>
          <button type="button" data-import-mode="merge">合并导入</button>
          <button type="button" class="is-primary" data-import-mode="replace">覆盖导入</button>
        </div>
      `,
      onMount: (body) => {
        $$("[data-import-group]", body).forEach((button) => {
          button.addEventListener("click", () => {
            const key = button.dataset.importGroup;
            if (selected.has(key)) selected.delete(key);
            else selected.add(key);
            button.classList.toggle("is-active", selected.has(key));
          });
        });
        $("[data-import-toggle]", body).addEventListener("click", () => {
          const allOn = selected.size === fileGroups.size;
          selected.clear();
          if (!allOn) fileGroups.forEach((_, key) => selected.add(key));
          $$("[data-import-group]", body).forEach((button) => {
            button.classList.toggle("is-active", selected.has(button.dataset.importGroup));
          });
        });
        $$("[data-import-mode]", body).forEach((button) => {
          button.addEventListener("click", async () => {
            if (!selected.size) return showToast("至少选择一个分组");
            const replace = button.dataset.importMode === "replace";
            if (replace) {
              const ok = await confirmSheet({
                title: "覆盖主字卡",
                message: "当前主字卡库会被清空，只保留文件中选择的分组。",
                confirmText: "覆盖",
                danger: true
              });
              if (!ok) return;
            }
            const result = addCardEntries(collectSelectedCardItems(fileGroups, selected), { replace });
            api.close();
            showToast(result.added
              ? `已导入 ${result.added} 张主字卡${result.skipped ? ` · 跳过重复 ${result.skipped}` : ""}`
              : "没有新的主字卡");
          });
        });
      }
    });
  }

  function importCardsFromFile() {
    chooseFile(".json,.txt,application/json,text/plain", async (file) => {
      let text = "";
      try {
        text = await file.text();
      } catch (error) {
        showToast("读取失败");
        return;
      }
      let parsed = null;
      try {
        parsed = JSON.parse(text);
      } catch (error) {}
      if (isChatAppBackup(parsed)) {
        openChatAppImportSheet(parsed, file.name);
        return;
      }
      const payload = parseCardTransferFile(text, file.name);
      if (!payload || !payload.items.length) {
        showToast("没有可导入的字卡");
        return;
      }
      openCardImportSheet(payload, file.name);
    });
  }

  function isChatAppBackup(parsed) {
    return !!parsed
      && typeof parsed === "object"
      && (String(parsed.type || "").startsWith("chatapp-backup")
        || (parsed.appName === "ChatApp" && parsed.localforage && typeof parsed.localforage === "object"));
  }

  function chatAppStore(backup) {
    const localforage = backup && backup.localforage && typeof backup.localforage === "object" ? backup.localforage : {};
    const prefix = backup && backup.sessionId ? `CHAT_APP_V3_${backup.sessionId}_` : "";
    const find = (suffix) => {
      if (prefix && Object.prototype.hasOwnProperty.call(localforage, `${prefix}${suffix}`)) return localforage[`${prefix}${suffix}`];
      if (Object.prototype.hasOwnProperty.call(localforage, suffix)) return localforage[suffix];
      const key = Object.keys(localforage).find((name) => name.endsWith(`_${suffix}`));
      return key ? localforage[key] : undefined;
    };
    return { localforage, find };
  }

  function chatAppArray(value) {
    return Array.isArray(value) ? value : [];
  }

  function chatAppMaybeJSON(value) {
    if (typeof value !== "string") return value && typeof value === "object" ? value : {};
    const text = value.trim();
    if (!text) return {};
    try {
      const parsed = JSON.parse(text);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function chatAppCleanText(value) {
    return String(value == null ? "" : value).trim().replace(/^"+|"+$/g, "").trim();
  }

  function chatAppRef(value) {
    if (!value) return "";
    if (typeof value === "string") return value.startsWith("data:") ? "" : value;
    if (typeof value === "object" && value.__mRef) return String(value.__mRef);
    return "";
  }

  function chatAppTimestamp(value) {
    const numeric = Number(value);
    if (Number.isFinite(numeric) && numeric > 100000000000) return numeric;
    const parsed = Date.parse(String(value || ""));
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function chatAppCallResult(text) {
    const value = String(text || "");
    if (value.includes("拒绝")) return "rejected";
    if (/未接听|无法接听|正在忙|无人接听|未接通/.test(value)) return "missed";
    if (/挂断|结束|通话时长/.test(value)) return "remote";
    return "answered";
  }

  function chatAppMoodValue(value) {
    const key = String(value || "").toLowerCase();
    if (key === "love") return "love";
    if (key === "happy" || key === "excited") return "happy";
    if (key === "sleepy" || key === "tired") return "tired";
    if (key === "angry") return "angry";
    if (key === "low" || key === "sad") return "low";
    return "calm";
  }

  function chatAppBackupPlan(backup) {
    const { find } = chatAppStore(backup);
    const settingsRaw = find("chatSettings");
    const settings = settingsRaw && typeof settingsRaw === "object" ? settingsRaw : {};
    const meProfile = chatAppMaybeJSON(find("profile_me"));
    const partnerProfile = chatAppMaybeJSON(find("profile_partner"));
    const myName = chatAppCleanText(settings.myName) || chatAppCleanText(meProfile.name) || "我";
    const partnerName = chatAppCleanText(settings.partnerName) || chatAppCleanText(partnerProfile.name) || "对方";
    const media = backup.mediaStore && typeof backup.mediaStore === "object" ? backup.mediaStore : {};
    const messagesRaw = chatAppArray(find("chatMessages"))
      .filter((message) => message && typeof message === "object")
      .map((message) => Object.assign({}, message, {
        __ts: chatAppTimestamp(message.timestamp) || Number(message.id) || 0
      }))
      .sort((a, b) => a.__ts - b.__ts);
    const sourceMessages = messagesRaw.slice(-1200);
    const imageRefs = Array.from(new Set(sourceMessages.map((message) => chatAppRef(message.image)).filter(Boolean)));
    const stickerRefs = [];
    const seenStickers = new Set();
    [find("stickerLibrary"), find("myStickerLibrary")].forEach((library) => {
      chatAppArray(library).forEach((item) => {
        const ref = chatAppRef(item);
        if (!ref || seenStickers.has(ref) || !media[ref]) return;
        seenStickers.add(ref);
        stickerRefs.push(ref);
      });
    });
    const packetMap = new Map();
    sourceMessages.forEach((message) => {
      if (message.type !== "red-packet" || !message.redPacket) return;
      const packet = message.redPacket;
      const id = String(packet.id || message.id || "");
      if (!id || packetMap.has(id)) return;
      packetMap.set(id, Object.assign({}, packet, { id }));
    });
    const transferRaw = find("transferData");
    const transfer = transferRaw && typeof transferRaw === "object" ? transferRaw : {};
    const envelopeRaw = find("envelopeData");
    const envelope = envelopeRaw && typeof envelopeRaw === "object" ? envelopeRaw : {};
    const cardLib = {
      customReplies: find("customReplies"),
      customReplyGroups: find("customReplyGroups"),
      customPokes: find("customPokes"),
      customPokeGroups: find("customPokeGroups"),
      customStatuses: find("customStatuses"),
      customStatusGroups: find("customStatusGroups"),
      customMottos: find("customMottos"),
      customMottoGroups: find("customMottoGroups"),
      customIntros: find("customIntros"),
      customIntroGroups: find("customIntroGroups"),
      customEmojis: find("customEmojis"),
      customEmojiGroups: find("customEmojiGroups"),
      kaomojiLibrary: find("kaomojiLibrary"),
      kaomojiGroups: find("kaomojiGroups")
    };
    const cards = externalCardEntries(cardLib);
    const moods = [];
    const moodCalendarRaw = find("moodCalendar");
    const moodCalendar = moodCalendarRaw && typeof moodCalendarRaw === "object" ? moodCalendarRaw : {};
    Object.keys(moodCalendar).forEach((date) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
      const entry = moodCalendar[date] || {};
      const note = [entry.partnerNote, entry.myWeather ? `天气：${entry.myWeather}` : ""]
        .map((part) => String(part || "").trim())
        .filter(Boolean)
        .join(" · ");
      moods.push({
        id: `mood_${date}`,
        date,
        mood: chatAppMoodValue(entry.partner),
        note,
        createdAt: 0,
        updatedAt: 0
      });
    });
    const diary = chatAppArray(find("diaryPeriodRecords"))
      .map((item) => ({ date: String((item && item.date) || ""), note: String((item && item.note) || "").trim() }))
      .filter((item) => /^\d{4}-\d{2}-\d{2}$/.test(item.date))
      .sort((a, b) => a.date.localeCompare(b.date));
    const periods = [];
    let periodRun = null;
    diary.forEach((item) => {
      if (periodRun) {
        if (Date.parse(item.date) - Date.parse(periodRun.end) === 86400000) {
          periodRun.end = item.date;
          return;
        }
        periods.push(periodRun);
      }
      periodRun = { id: `period_${item.date}`, start: item.date, end: item.date, createdAt: 0, updatedAt: 0 };
    });
    if (periodRun) periods.push(periodRun);
    const letters = [];
    chatAppArray(envelope.outbox).forEach((item) => {
      if (!item || !String(item.content || "").trim()) return;
      const sent = Number(item.sentTime) || Date.now();
      letters.push({
        id: item.id || uid("letter_"),
        direction: "outgoing",
        fromName: myName,
        toName: partnerName,
        body: String(item.content),
        signature: "",
        dateText: "",
        createdAt: sent,
        deliverAt: sent,
        deliveredAt: Number(item.replyTime) || 0,
        status: item.status === "replied" ? "read" : "delivered",
        replyToId: null,
        cardIds: [],
        readAt: 0,
        updatedAt: Number(item.replyTime) || sent
      });
    });
    chatAppArray(envelope.inbox).forEach((item) => {
      if (!item || !String(item.content || "").trim()) return;
      const received = Number(item.receivedTime) || Date.now();
      letters.push({
        id: item.id || uid("letter_"),
        direction: "incoming",
        fromName: partnerName,
        toName: myName,
        body: String(item.content),
        signature: "",
        dateText: "",
        createdAt: received,
        deliverAt: received,
        deliveredAt: received,
        status: "read",
        replyToId: item.refId || null,
        cardIds: [],
        readAt: received,
        updatedAt: received
      });
    });
    chatAppArray(envelope.spacetime).forEach((item) => {
      if (!item || !String(item.content || "").trim()) return;
      const received = Number(item.receivedTime) || Date.now();
      letters.push({
        id: item.id || uid("letter_"),
        direction: "incoming",
        fromName: partnerName,
        toName: myName,
        body: String(item.content),
        signature: "",
        dateText: "",
        createdAt: received,
        deliverAt: received,
        deliveredAt: received,
        status: "read",
        replyToId: null,
        cardIds: [],
        readAt: received,
        updatedAt: received
      });
    });
    const callEvents = messagesRaw.filter((message) => message.type === "call-event");
    const partnerAvatarRef = chatAppRef(settings.partnerAvatar)
      || chatAppRef(find("partnerAvatar"))
      || chatAppRef(backup.localStorage && backup.localStorage.home_avatar_partner);
    const myAvatarRef = chatAppRef(settings.myAvatar)
      || chatAppRef(find("myAvatar"))
      || chatAppRef(backup.localStorage && backup.localStorage.home_avatar_me);
    return {
      backup,
      settings,
      media,
      messages: sourceMessages,
      totalMessages: messagesRaw.length,
      imageRefs,
      stickerRefs,
      cards,
      packets: Array.from(packetMap.values()),
      transfer,
      letters,
      calls: callEvents,
      moods,
      periods,
      myName,
      partnerName,
      mySignature: chatAppCleanText(meProfile.signature),
      partnerSignature: chatAppCleanText(partnerProfile.signature),
      partnerMood: chatAppCleanText(settings.partnerStatus),
      myAvatarRef,
      partnerAvatarRef
    };
  }

  function cardsFromExternalEntries(entries) {
    const groups = [];
    const items = [];
    const groupKeys = new Map();
    const seen = new Set();
    entries.forEach((entry, index) => {
      const text = String(entry.text || "").trim().slice(0, 4000);
      if (!text) return;
      const purpose = CARD_PURPOSES[entry.purpose] ? entry.purpose : "chat";
      const name = String(entry.groupName || "").trim().slice(0, 40);
      let groupId = null;
      if (name) {
        const key = `${name}::${purpose}`;
        let group = groupKeys.get(key);
        if (!group) {
          group = { id: uid("group_"), name, muted: false, purpose };
          groups.push(group);
          groupKeys.set(key, group);
        }
        groupId = group.id;
      }
      const dedupe = `${groupId || ""}|${normalizeText(text)}`;
      if (seen.has(dedupe)) return;
      seen.add(dedupe);
      items.push({ id: uid("card_"), groupId, text, muted: false, createdAt: Date.now() + index });
    });
    return { groups, items, sort: "newest", purposeSeeded: true, purposeVersion: 5 };
  }

  function dataUrlToFile(src, name = "image") {
    const match = /^data:([^;,]+)?(;base64)?,([\s\S]*)$/.exec(String(src || ""));
    if (!match) return null;
    const mime = match[1] || "image/jpeg";
    const binary = match[2] ? atob(match[3]) : decodeURIComponent(match[3]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new File([bytes], name, { type: mime });
  }

  async function buildChatAppState(backup, options = {}, onProgress = () => {}) {
    const plan = chatAppBackupPlan(backup);
    const includeMedia = options.includeMedia !== false;
    const next = normalizeState(JSON.parse(JSON.stringify(state)));
    next.profile.user = Object.assign({}, next.profile.user, {
      name: plan.myName,
      signature: plan.mySignature || next.profile.user.signature
    });
    next.profile.partner = Object.assign({}, next.profile.partner, {
      name: plan.partnerName,
      signature: plan.partnerSignature || next.profile.partner.signature,
      mood: plan.partnerMood || next.profile.partner.mood,
      moodUpdatedAt: Date.now(),
      moodNextAt: Date.now() + 35 * 60000
    });
    next.profile.showName = true;
    next.profile.showAvatar = true;
    next.profile.group.members = [];
    const previousPools = {};
    ["mood", "motto", "pat", "status"].forEach((purpose) => {
      previousPools[purpose] = next.cards.items
        .filter((card) => card.groupId && next.cards.groups.some((group) => group.id === card.groupId && group.purpose === purpose))
        .map((card) => Object.assign({}, card));
    });
    if (plan.cards.length) {
      next.cards = cardsFromExternalEntries(plan.cards);
      ["mood", "motto", "pat", "status"].forEach((purpose) => {
        const hasPool = next.cards.items.some((card) => card.groupId
          && next.cards.groups.some((group) => group.id === card.groupId && group.purpose === purpose));
        if (hasPool || !previousPools[purpose].length) return;
        let group = next.cards.groups.find((item) => item.purpose === purpose);
        if (!group) {
          group = { id: uid("group_"), name: CARD_PURPOSE_NAMES[purpose] || "分组", muted: false, purpose };
          next.cards.groups.push(group);
        }
        previousPools[purpose].forEach((card, index) => {
          next.cards.items.push({
            id: uid("card_"),
            groupId: group.id,
            text: card.text,
            muted: !!card.muted,
            createdAt: Date.now() + index
          });
        });
      });
      const statusGroupIds = new Set(next.cards.groups.filter((group) => group.purpose === "status").map((group) => group.id));
      const statusPool = next.cards.items.filter((card) => card.groupId && statusGroupIds.has(card.groupId));
      const statusCard = statusPool.find((card) => card.text === plan.partnerMood) || null;
      next.statusState = {
        current: plan.partnerMood || "",
        cardId: statusCard ? statusCard.id : null,
        updatedAt: Date.now()
      };
    }
    const replyMin = Math.max(1, Math.round((Number(plan.settings.replyDelayMin) || 3000) / 1000));
    const replyMax = Math.max(replyMin, Math.round((Number(plan.settings.replyDelayMax) || 7000) / 1000));
    next.settings.replyMin = clamp(replyMin, 1, 120);
    next.settings.replyMax = clamp(replyMax, next.settings.replyMin, 180);
    next.settings.showRead = plan.settings.readReceiptsEnabled !== false;
    next.settings.noReplyEnabled = !!plan.settings.allowReadNoReply;
    next.settings.noReplyChance = clamp(Math.round((Number(plan.settings.readNoReplyChance) || 0) * 100), 0, 95);
    next.settings.enterToSend = !!plan.settings.enterKeySendEnabled;
    if (Number(plan.settings.fontSize)) next.settings.fontSize = clamp(Number(plan.settings.fontSize), 12, 22);
    if (typeof plan.settings.soundEnabled === "boolean") next.settings.soundEnabled = plan.settings.soundEnabled;

    const totalCompress = includeMedia
      ? plan.imageRefs.length + plan.stickerRefs.length + (plan.partnerAvatarRef ? 1 : 0) + (plan.myAvatarRef ? 1 : 0)
      : 0;
    let doneCompress = 0;
    const compressCache = new Map();
    const compress = async (ref, maxSize, targetBytes, label) => {
      if (!ref) return null;
      const key = `${ref}|${maxSize}|${targetBytes}`;
      if (compressCache.has(key)) return compressCache.get(key);
      const src = plan.media[ref];
      if (!src || !String(src).startsWith("data:image/")) return null;
      doneCompress += 1;
      onProgress(`正在压缩${label} ${Math.min(doneCompress, totalCompress)}/${totalCompress}…`);
      try {
        const file = dataUrlToFile(src, "backup-image");
        if (!file) return null;
        const result = await compressImageFile(file, maxSize, targetBytes);
        compressCache.set(key, result);
        return result;
      } catch (error) {
        compressCache.set(key, null);
        return null;
      }
    };

    if (includeMedia) {
      const partnerAvatar = await compress(plan.partnerAvatarRef, 256, 70000, "头像");
      const myAvatar = await compress(plan.myAvatarRef, 256, 70000, "头像");
      if (partnerAvatar) next.profile.partner.avatar = partnerAvatar.src;
      if (myAvatar) next.profile.user.avatar = myAvatar.src;
      if (plan.stickerRefs.length) {
        const stickers = [];
        for (let index = 0; index < plan.stickerRefs.length && stickers.length < 80; index += 1) {
          const result = await compress(plan.stickerRefs[index], 300, 80000, "表情");
          if (!result) continue;
          stickers.push({ id: uid("sticker_"), name: `表情 ${index + 1}`, src: result.src, createdAt: Date.now() + index });
        }
        if (stickers.length) next.stickers.custom = stickers;
      }
    }

    const messages = [];
    for (let index = 0; index < plan.messages.length; index += 1) {
      const source = plan.messages[index];
      const ts = source.__ts || Date.now();
      const base = {
        id: String(source.id || uid("msg_")),
        threadId: "partner",
        ts,
        updatedAt: ts,
        read: source.sender === "user" ? source.status === "read" : true,
        quote: source.replyTo && String(source.replyTo.text || "").trim()
          ? {
              text: String(source.replyTo.text).slice(0, 500),
              name: source.replyTo.sender === "user" ? plan.myName : plan.partnerName
            }
          : null
      };
      if (source.type === "system" || source.type === "call-event") {
        messages.push(Object.assign(base, { role: "system", type: "system", text: String(source.text || "").slice(0, 8000) }));
        continue;
      }
      if (source.type === "red-packet") {
        const packetId = source.redPacket && source.redPacket.id ? String(source.redPacket.id) : String(source.id || "");
        messages.push(Object.assign(base, {
          role: source.sender === "user" ? "user" : "other",
          type: "redpacket",
          text: String(source.text || "").slice(0, 8000),
          redPacketId: packetId
        }));
        continue;
      }
      const imageRef = chatAppRef(source.image);
      if (imageRef) {
        if (includeMedia) {
          const image = await compress(imageRef, 720, 80000, "图片");
          if (image) {
            messages.push(Object.assign(base, {
              role: source.sender === "user" ? "user" : "other",
              type: "image",
              text: "",
              image: { src: image.src, width: image.width, height: image.height }
            }));
            continue;
          }
        }
        messages.push(Object.assign(base, { role: source.sender === "user" ? "user" : "other", type: "text", text: "[图片]" }));
        continue;
      }
      messages.push(Object.assign(base, {
        role: source.sender === "user" ? "user" : "other",
        type: "text",
        text: String(source.text || "").slice(0, 8000)
      }));
    }
    if (messages.length) next.messages = messages;

    if (plan.packets.length) {
      next.redPackets = plan.packets.map((packet) => ({
        id: String(packet.id),
        messageId: null,
        fromRole: packet.from === "me" ? "user" : "other",
        amountCents: Math.max(1, Math.round(Number(packet.amount) || 0)),
        blessing: String(packet.message || "恭喜发财").slice(0, 80),
        status: packet.status === "received" ? "claimed" : "unclaimed",
        claimedBy: packet.status === "received" ? (packet.from === "me" ? "other" : "user") : null,
        createdAt: Number(packet.createdAt) || Date.now(),
        claimedAt: Number(packet.receivedAt) || 0,
        updatedAt: Number(packet.receivedAt) || Number(packet.createdAt) || Date.now(),
        deletedAt: 0
      }));
    }

    if (Array.isArray(plan.transfer.records)) {
      const ledger = plan.transfer.records.map((record) => ({
        id: String(record.id || uid("wallet_")),
        at: Number(record.createdAt) || Date.now(),
        amountCents: Math.max(1, Math.round(Number(record.amount) || 0)),
        direction: record.from === "me" ? "out" : "in",
        source: record.from === "me" ? "redpacket_sent" : "redpacket_received",
        refId: record.id ? String(record.id) : null,
        note: String(record.message || "").slice(0, 120)
      }));
      const target = Number.isFinite(Number(plan.transfer.myBalance))
        ? Math.max(0, Math.round(Number(plan.transfer.myBalance)))
        : null;
      if (target != null) {
        const net = ledger.reduce((sum, entry) => sum + (entry.direction === "out" ? -entry.amountCents : entry.amountCents), 0);
        const delta = target - net;
        if (delta) {
          ledger.push({
            id: uid("wallet_"),
            at: Date.now(),
            amountCents: Math.abs(delta),
            direction: delta > 0 ? "in" : "out",
            source: "import",
            refId: null,
            note: "ChatApp 备份余额校准"
          });
        }
      }
      next.wallet = { ledger };
    }

    if (plan.calls.length) {
      next.calls = plan.calls.map((call) => {
        const ts = call.__ts || Date.now();
        return {
          id: String(call.id || uid("call_")),
          name: plan.partnerName,
          avatar: next.profile.partner.avatar || null,
          memberId: null,
          result: chatAppCallResult(call.text),
          startedAt: ts,
          ts,
          duration: 0,
          seen: true
        };
      });
    }
    if (plan.letters.length) next.letters = plan.letters;
    if (plan.moods.length) next.calendar.moods = plan.moods;
    if (plan.periods.length) next.calendar.periods = plan.periods;
    const packetTimes = plan.packets.map((packet) => Number(packet.createdAt) || 0);
    const claimedTimes = plan.packets.map((packet) => Number(packet.receivedAt) || 0);
    next.partnerActivity = {
      lastPacketAt: Math.max(Number(next.partnerActivity.lastPacketAt) || 0, 0, ...packetTimes),
      lastTransferAt: Math.max(Number(next.partnerActivity.lastTransferAt) || 0, 0, ...claimedTimes)
    };
    next.unread = 0;
    const now = Date.now();
    next.moduleUpdatedAt = Object.assign({}, next.moduleUpdatedAt, {
      chat: now,
      stickers: now,
      wallet: now,
      letters: now,
      status: now
    });
    return normalizeState(next);
  }

  async function runChatAppImport(backup, options = {}) {
    const api = showSheet({
      title: "正在导入备份",
      body: `
        <p class="sheet-message" data-import-progress>正在读取备份…</p>
        <div class="import-progress"><span data-import-bar></span></div>
      `
    });
    const update = (text) => {
      const label = document.querySelector("[data-import-progress]");
      if (label) label.textContent = text;
    };
    await new Promise((resolve) => setTimeout(resolve, 40));
    try {
      const next = await buildChatAppState(backup, options, update);
      update("正在写入本地数据…");
      state = next;
      state.moduleScope = moduleIdentity().scope;
      applyTheme();
      applyAppearance();
      renderHome();
      pendingSave = true;
      clearTimeout(saveTimer);
      await flushState();
      await saveModuleCache(activeModuleScope || moduleIdentity().scope);
      scheduleActiveMessage();
      api.close();
      showToast("ChatApp 备份已导入");
      setTimeout(() => location.reload(), 420);
    } catch (error) {
      api.close();
      showToast("备份导入失败，请重试");
      console.error(error);
    }
  }

  function openChatAppImportSheet(backup, filename = "") {
    const plan = chatAppBackupPlan(backup);
    const displayName = filename.length > 36 ? `${filename.slice(0, 16)}…${filename.slice(-16)}` : filename;
    const exportDate = backup.timestamp ? new Date(backup.timestamp) : null;
    const dateText = exportDate && !Number.isNaN(exportDate.getTime())
      ? `${exportDate.getFullYear()}/${exportDate.getMonth() + 1}/${exportDate.getDate()}`
      : "";
    const recentCount = plan.messages.length;
    const imageCount = plan.messages.filter((message) => chatAppRef(message.image)).length;
    const packetCount = plan.packets.length;
    const ledgerCount = Array.isArray(plan.transfer.records) ? plan.transfer.records.length : 0;
    const balance = Number(plan.transfer.myBalance) || 0;
    const rows = [
      ["聊天记录", `${plan.totalMessages} 条 · 导入最近 ${recentCount} 条`],
      ["图片消息", `${imageCount} 条 · ${plan.imageRefs.length} 张原图`],
      ["表情包", `${plan.stickerRefs.length} 个`],
      ["自定义字卡", `${plan.cards.length} 张`],
      ["角色资料", `${plan.partnerName} / ${plan.myName}`],
      ["红包与余额", `${packetCount} 个红包 · ${ledgerCount} 条流水 · ${moneyText(balance)}`],
      ["信件", `${plan.letters.length} 封`],
      ["通话记录", `${plan.calls.length} 条`],
      ["心情与经期", `${plan.moods.length} 天心情 · ${plan.periods.length} 段经期`]
    ];
    const api = showSheet({
      title: "导入 ChatApp 备份",
      className: "modal-sheet--tall",
      body: `
        <p class="sheet-message">${displayName ? `来自 ${escapeHTML(displayName)}，` : ""}识别为 ChatApp 完整备份${dateText ? `（导出于 ${dateText}）` : ""}。</p>
        <div class="backup-summary">
          ${rows.map(([label, value]) => `
            <div class="backup-summary-row">
              <span>${escapeHTML(label)}</span>
              <b>${escapeHTML(value)}</b>
            </div>
          `).join("")}
        </div>
        <p class="sheet-message">将覆盖当前的聊天记录、角色资料、自定义回复、表情包、余额、信件与通话记录；外观、日记、小插件等保持不变。</p>
        <div class="sheet-buttons">
          <button type="button" data-chatapp-import="text">仅文字导入</button>
          <button type="button" class="is-primary" data-chatapp-import="full">完整导入（含图片）</button>
        </div>
      `,
      onMount: (body) => {
        $$("[data-chatapp-import]", body).forEach((button) => {
          button.addEventListener("click", async () => {
            const mode = button.dataset.chatappImport;
            const ok = await confirmSheet({
              title: "导入 ChatApp 备份",
              message: mode === "full"
                ? `将导入最近 ${recentCount} 条聊天、${imageCount} 条图片消息与 ${plan.stickerRefs.length} 个表情，并覆盖当前相关数据。`
                : `将导入最近 ${recentCount} 条聊天（图片以文字占位），并覆盖当前相关数据。`,
              confirmText: "导入",
              danger: true
            });
            if (!ok) return;
            api.close();
            await runChatAppImport(backup, { includeMedia: mode === "full" });
          });
        });
      }
    });
  }

  function importChatAppBackupFile() {
    chooseFile(".json,application/json", async (file) => {
      let parsed;
      try {
        parsed = JSON.parse(await file.text());
      } catch (error) {
        showToast("文件无法读取");
        return;
      }
      if (!isChatAppBackup(parsed)) {
        showToast("不是 ChatApp 备份文件");
        return;
      }
      openChatAppImportSheet(parsed, file.name);
    });
  }

  function collectSelectedCardItems(fileGroups, selected) {
    const entries = [];
    fileGroups.forEach((group, key) => {
      if (!selected.has(key)) return;
      group.items.forEach((item) => {
        entries.push({
          text: item.text,
          groupName: group.name === "未分组" ? "" : group.name,
          purpose: group.purpose,
          groupId: null
        });
      });
    });
    return entries;
  }

  function cleanDuplicateCards() {
    const seen = new Set();
    const kept = [];
    let removed = 0;
    state.cards.items
      .slice()
      .sort((a, b) => a.createdAt - b.createdAt)
      .forEach((card) => {
        const key = `${card.groupId || ""}|${normalizeText(card.text)}`;
        if (seen.has(key)) {
          removed += 1;
        } else {
          seen.add(key);
          kept.push(card);
        }
      });
    state.cards.items = kept;
    saveState();
    renderLibrary();
    showToast(removed ? `已清理 ${removed} 张重复` : "没有重复");
  }

  function openLibraryMenu() {
    showActions("自定义回复", [
      { label: "批量管理", icon: icons.sliders, onClick: () => toggleBulkMode(true) },
      { label: "管理分组与用途", icon: icons.folder, onClick: openGroupManager },
      { label: "导入自定义回复 / 外部字卡库", icon: icons.upload, onClick: importCardsFromFile },
      { label: "导出自定义回复", icon: icons.download, onClick: openCardExportSheet },
      { label: "清理重复", icon: icons.spark, onClick: cleanDuplicateCards }
    ]);
  }

  function bindLibrary() {
    $("#library-search")?.addEventListener("input", (event) => {
      libraryUi.search = event.target.value;
      renderLibrary();
    });
    $("#library-sort")?.addEventListener("click", openGroupPicker);
    $("#library-groups")?.addEventListener("click", openGroupManager);
    $("#library-bulk")?.addEventListener("click", () => toggleBulkMode(true));
    $("#library-export")?.addEventListener("click", openCardExportSheet);
    $("#library-import")?.addEventListener("click", importCardsFromFile);
    $("#library-add")?.addEventListener("click", () => {
      if (libraryUi.category === "chat" && libraryUi.subtype === "stickers") addCustomSticker();
      else openAddCardsSheet("single");
    });
    $("#library-categories")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-category]");
      if (!button) return;
      if (libraryUi.category === button.dataset.category) return;
      libraryUi.category = button.dataset.category;
      libraryUi.subtype = libraryUi.category === "vibe" ? "pat" : "cards";
      libraryUi.group = "all";
      libraryUi.selected.clear();
      renderLibrary();
    });
    $("#library-subtypes")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-subtype]");
      if (!button || libraryUi.subtype === button.dataset.subtype) return;
      libraryUi.subtype = button.dataset.subtype;
      libraryUi.group = "all";
      libraryUi.selected.clear();
      renderLibrary();
    });
    $("#library-search-toggle")?.addEventListener("click", () => {
      const row = $("#library-search-row");
      const input = $("#library-search");
      if (!row) return;
      const open = row.hidden;
      row.hidden = !open;
      if (open) setTimeout(() => input?.focus(), 80);
      else if (input) {
        input.value = "";
        libraryUi.search = "";
        renderLibrary();
      }
    });
    $("#library-search")?.addEventListener("blur", () => {
      const row = $("#library-search-row");
      if (!row || row.hidden) return;
      if (!libraryUi.search.trim()) row.hidden = true;
    });
    $("#group-tabs")?.addEventListener("click", (event) => {
      const add = event.target.closest("[data-group-add]");
      if (add) return openGroupCreate(libraryUi.category === "vibe" ? libraryUi.subtype : (libraryUi.category === "status" ? "status" : "chat"));
      const button = event.target.closest("[data-group]");
      if (!button) return;
      libraryUi.group = button.dataset.group;
      libraryUi.selected.clear();
      renderLibrary();
    });
    $("#card-list")?.addEventListener("click", async (event) => {
      if (event.target.closest("[data-sticker-add]")) {
        addCustomSticker();
        return;
      }
      if (event.target.closest("[data-sticker-transfer]")) {
        openDataKindActions("stickers");
        return;
      }
      const stickerDelete = event.target.closest("[data-sticker-delete]");
      if (stickerDelete) {
        const ok = await confirmSheet({
          title: "删除表情包",
          message: "这个自定义表情会被删除，聊天里的历史表情仍会保留。",
          confirmText: "删除",
          danger: true
        });
        if (!ok) return;
        state.stickers.custom = state.stickers.custom.filter((sticker) => sticker.id !== stickerDelete.dataset.stickerDelete);
        markModule("stickers");
        saveState();
        renderLibrary();
        showToast("表情已删除");
        return;
      }
      const more = event.target.closest("[data-card-more]");
      if (more) {
        event.stopPropagation();
        openCardMenu(state.cards.items.find((card) => card.id === more.dataset.cardMore));
        return;
      }
      const item = event.target.closest("[data-card-id]");
      if (!item) return;
      const card = state.cards.items.find((entry) => entry.id === item.dataset.cardId);
      if (!card) return;
      touchPresence();
      if (libraryUi.bulk) {
        if (libraryUi.selected.has(card.id)) libraryUi.selected.delete(card.id);
        else libraryUi.selected.add(card.id);
        renderLibrary();
      } else {
        openCardEditSheet(card);
      }
    });
    $("#bulk-bar")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-bulk-action]");
      if (!button) return;
      const action = button.dataset.bulkAction;
      if (action === "done") toggleBulkMode(false);
      else if (action === "select-all") {
        const visible = filteredCards();
        const allSelected = visible.length > 0 && visible.every((card) => libraryUi.selected.has(card.id));
        visible.forEach((card) => {
          if (allSelected) libraryUi.selected.delete(card.id);
          else libraryUi.selected.add(card.id);
        });
        renderLibrary();
      }
      else if (action === "move") openMoveCardSheet(Array.from(libraryUi.selected));
      else if (action === "mute") toggleSelectedCardsMute();
      else if (action === "delete") deleteSelectedCards();
    });
  }

  /* ————— 角色 ————— */

  function roleAvatarSection(person, target, fallback) {
    return `
      <div class="role-avatar-wrap">
        ${avatarMarkup(person, { size: "avatar--lg", fallback })}
        <button type="button" class="avatar-upload" data-avatar-target="${target}" aria-label="更换头像">
          ${icons.camera}
        </button>
      </div>
    `;
  }

  function renderRoles() {
    const container = $("#role-content");
    if (!container) return;
    const user = state.profile.user;
    const partner = state.profile.partner;
    const hasPartner = partnerIsVisible(partner);
    const group = state.profile.group;
    const groupIds = Array.isArray(group.memberIds) ? group.memberIds : [];
    const groupMembers = groupIds.length
      ? group.members.filter((member) => groupIds.includes(member.id))
      : (group.enabled ? group.members.slice() : []);
    const groupCount = groupMembers.length;
    const groupStatus = groupCount
      ? (group.enabled ? "群聊已开启" : "群聊已关闭")
      : "未创建群聊";
    container.innerHTML = `
      <button type="button" class="contact-me" data-contact-open="user">
        ${avatarMarkup(user, { fallback: "Z" })}
        <span class="contact-me-copy">
          <b>${escapeHTML(user.name || "我")}</b>
          <small>${escapeHTML(user.signature || "写一句签名…")}</small>
        </span>
        <span class="contact-me-arrow">${icons.chevronRight}</span>
      </button>

      <div class="section-heading"><span>联系人</span><span>${group.members.length + (hasPartner ? 1 : 0)} 位</span></div>
      <div class="contact-list">
        ${hasPartner ? `<button type="button" class="contact-row" data-contact-open="partner">
          ${avatarMarkup(partner, { fallback: (partner.name || "林").slice(0, 1) })}
          <span class="contact-row-copy">
            <b>${escapeHTML(partner.name || "对方")}</b>
            <small>${escapeHTML(partner.region || "")}${partner.mood ? ` · ${escapeHTML(partner.mood)}` : ""}</small>
          </span>
          <span class="contact-row-arrow">${icons.chevronRight}</span>
        </button>` : ""}
        ${group.members.map((member) => `
          <button type="button" class="contact-row" data-contact-open="${member.id}">
            ${avatarMarkup(member, { fallback: (member.name || "未").slice(0, 1) })}
            <span class="contact-row-copy">
              <b>${escapeHTML(member.name)}</b>
              <small>${escapeHTML(member.region || "")}${member.mood ? ` · ${escapeHTML(member.mood)}` : ""}</small>
            </span>
            <span class="contact-row-arrow">${icons.chevronRight}</span>
          </button>
        `).join("")}
        ${group.members.length || hasPartner ? "" : `<div class="empty-state contact-empty"><p>还没有联系人</p><small>点下方「添加联系人」开始</small></div>`}
      </div>
      <button type="button" class="contact-add" data-contact-add>${icons.plus}<span>添加联系人</span></button>

      <div class="section-heading"><span>群聊</span><span>${groupCount} 人</span></div>
      <div class="group-panel${groupCount ? "" : " is-empty"}">
        <div class="group-panel-head">
          ${groupCount
            ? avatarStackMarkup(groupMembers, "群")
            : avatarMarkup({ name: "群", avatar: null }, { fallback: "群" })}
          <div class="group-panel-copy">
            <span class="group-name-label">群聊名称</span>
            <input class="group-name-input" type="text" maxlength="40" value="${escapeAttr(group.name)}" placeholder="给群聊起个名字" data-group-name-input autocomplete="off">
            <span class="group-panel-status">${groupCount ? `${groupCount} 位成员 · ${groupStatus}` : groupStatus}</span>
          </div>
          <button type="button" class="switch${group.enabled ? " is-on" : ""}" data-role-toggle="groupEnabled" role="switch" aria-checked="${group.enabled}" ${groupCount < 2 ? "disabled" : ""}></button>
        </div>
        <div class="group-panel-actions">
          <button type="button" class="group-action is-primary" data-group-edit>${groupCount ? "编辑群聊" : "创建群聊"}</button>
          ${groupCount ? `<button type="button" class="group-action" data-group-open-chat>进入群聊</button>` : ""}
        </div>
        ${groupCount ? `<div class="member-list group-member-list">
          ${groupMembers.map((member) => `
            <div class="member-row" data-member-row="${member.id}">
              <div class="role-avatar-wrap">
                ${avatarMarkup(member, { fallback: member.name.slice(0, 1) })}
                <button type="button" class="avatar-upload" data-avatar-target="member:${member.id}" aria-label="更换头像">${icons.camera}</button>
              </div>
              <button type="button" class="member-name-link" data-contact-open="${member.id}">${escapeHTML(member.name)}</button>
              <button type="button" class="group-member-remove" data-group-member-remove="${member.id}" aria-label="移出群聊">${icons.close}</button>
            </div>
          `).join("")}
        </div>` : `<p class="group-empty">${group.members.length >= 2 ? "选择至少两位群成员，创建群聊并设置名称。" : (group.members.length ? "再添加 1 位联系人，即可创建群聊。" : "群聊需要至少 2 位联系人（主角色之外），先添加联系人。")}</p>`}
      </div>

      <div class="section-heading"><span>显示</span></div>
      <div class="settings-card">
        <div class="settings-row">
          <div class="settings-row-copy"><div class="settings-row-label">名称</div></div>
          <button type="button" class="switch${state.profile.showName ? " is-on" : ""}" data-role-toggle="showName" role="switch" aria-checked="${state.profile.showName}"></button>
        </div>
        <div class="settings-row">
          <div class="settings-row-copy"><div class="settings-row-label">头像</div></div>
          <button type="button" class="switch${state.profile.showAvatar ? " is-on" : ""}" data-role-toggle="showAvatar" role="switch" aria-checked="${state.profile.showAvatar}"></button>
        </div>
      </div>
      <div class="role-note"><i class="pick-dot"></i><span>${group.enabled ? "群聊已开启" : "单人对话"}</span></div>
    `;
  }

  async function uploadAvatar(target) {
    chooseFile("image/*", async (file) => {
      try {
        const data = await imageFileToDataURL(file, 480, 0.86);
        if (target === "user") state.profile.user.avatar = data;
        else if (target === "partner") state.profile.partner.avatar = data;
        else if (target.startsWith("member:")) {
          const member = memberById(target.slice(7));
          if (member) member.avatar = data;
        }
        saveState();
        renderRoles();
        if (currentApp === "profile") renderProfileApp();
        updateHomeProfile();
        showToast("头像已更换");
      } catch (error) {
        showToast("图片读取失败");
      }
    });
  }

  function openContactCreate() {
    if (state.profile.group.members.length >= 12) {
      showToast("联系人已达上限");
      return;
    }
    const api = showSheet({
      title: "添加联系人",
      className: "modal-sheet--tall",
      body: `
        <div class="sheet-form">
          <label class="sheet-field"><span>名称</span><input class="sheet-input" id="contact-name" type="text" maxlength="40" placeholder="联系人名称"></label>
          <label class="sheet-field"><span>微信号</span><input class="sheet-input" id="contact-wechat" type="text" maxlength="40" placeholder="自动生成，可修改"></label>
          <label class="sheet-field"><span>ID 号</span><input class="sheet-input" id="contact-account" type="text" maxlength="40" placeholder="自动生成，可修改"></label>
          <label class="sheet-field"><span>地区列表</span><input class="sheet-input" id="contact-regions" type="text" maxlength="200" placeholder="格陵兰，冰岛，京都"></label>
          <label class="sheet-field"><span>当前心情</span><input class="sheet-input" id="contact-mood" type="text" maxlength="80" placeholder="由心情主字卡自动轮换"></label>
        </div>
        <div class="sheet-buttons">
          <button type="button" data-contact-cancel>取消</button>
          <button type="button" class="is-primary" data-contact-save>添加</button>
        </div>
      `,
      onMount: (body) => {
        $("[data-contact-cancel]", body).addEventListener("click", () => api.close());
        $("[data-contact-save]", body).addEventListener("click", () => {
          const name = $("#contact-name", body).value.trim();
          if (!name) return showToast("请填写联系人名称");
          const draft = {
            name: name.slice(0, 40),
            avatar: null,
            wechatId: $("#contact-wechat", body).value.trim() || null,
            accountId: $("#contact-account", body).value.trim() || null,
            regions: $("#contact-regions", body).value.trim() || null,
            mood: $("#contact-mood", body).value.trim() || null
          };
          if (!partnerIsVisible()) {
            Object.assign(state.profile.partner, {
              name: draft.name,
              avatar: draft.avatar,
              wechatId: draft.wechatId,
              accountId: draft.accountId,
              regions: draft.regions,
              region: "",
              mood: draft.mood,
              regionUpdatedAt: 0,
              regionNextAt: 0,
              moodUpdatedAt: 0,
              moodNextAt: 0
            });
            normalizePersonProfile(state.profile.partner, 0);
            saveState();
            api.close();
            renderRoles();
            showToast("主角色已添加");
            openPersonProfile("partner");
            return;
          }
          const member = Object.assign({ id: uid("member_") }, draft);
          normalizePersonProfile(member, state.profile.group.members.length + 1);
          state.profile.group.members.push(member);
          saveState();
          api.close();
          renderRoles();
          showToast("联系人已添加");
          openPersonProfile(member.id);
        });
      }
    });
    return api;
  }

  function bindRoles() {
    const container = $("#role-content");
    $("#role-add")?.addEventListener("click", openContactCreate);
    container?.addEventListener("click", async (event) => {
      const contact = event.target.closest("[data-contact-open]");
      if (contact) {
        openPersonProfile(contact.dataset.contactOpen);
        return;
      }
      if (event.target.closest("[data-contact-add]")) {
        openContactCreate();
        return;
      }
      if (event.target.closest("[data-group-edit]")) {
        openGroupBuilder();
        return;
      }
      if (event.target.closest("[data-group-open-chat]")) {
        const ids = Array.isArray(state.profile.group.memberIds) && state.profile.group.memberIds.length
          ? state.profile.group.memberIds
          : state.profile.group.members.map((member) => member.id);
        if (ids.length < 2) {
          showToast("群聊至少需要 2 位成员");
          return;
        }
        state.profile.group.enabled = true;
        saveState();
        chatEntryThread = "group";
        pushNav("chat");
        return;
      }
      const groupMemberRemove = event.target.closest("[data-group-member-remove]");
      if (groupMemberRemove) {
        const currentIds = Array.isArray(state.profile.group.memberIds) && state.profile.group.memberIds.length
          ? state.profile.group.memberIds.slice()
          : state.profile.group.members.map((member) => member.id);
        if (currentIds.length <= 2) {
          showToast("群聊至少保留 2 位成员");
          return;
        }
        state.profile.group.memberIds = currentIds.filter((id) => id !== groupMemberRemove.dataset.groupMemberRemove);
        saveState();
        renderRoles();
        showToast("已移出群聊");
        return;
      }
      const avatar = event.target.closest("[data-avatar-target]");
      if (avatar) {
        uploadAvatar(avatar.dataset.avatarTarget);
        return;
      }
      const profile = event.target.closest("[data-person-profile]");
      if (profile) {
        openPersonProfileEditor(profile.dataset.personProfile);
        return;
      }
      const addMember = event.target.closest("[data-add-member]");
      if (addMember) {
        if (state.profile.group.members.length >= 12) {
          showToast("群员已满");
          return;
        }
        const member = { id: uid("member_"), name: "新群员", avatar: null };
        normalizePersonProfile(member, state.profile.group.members.length + 1);
        state.profile.group.members.push(member);
        saveState();
        renderRoles();
        setTimeout(() => {
          const input = $(`[data-member-name="${member.id}"]`, container);
          input?.focus();
          input?.select();
        }, 60);
        return;
      }
      const remove = event.target.closest("[data-member-delete]");
      if (remove) {
        if (state.profile.group.members.length <= 1) {
          showToast("至少保留一位群员");
          return;
        }
        const member = memberById(remove.dataset.memberDelete);
        if (!member) return;
        const ok = await confirmSheet({
          title: "删除联系人",
          message: `「${member.name}」会从通讯录与群聊中移除，并删除其聊天记录。`,
          confirmText: "删除",
          danger: true
        });
        if (!ok) return;
        state.profile.group.members = state.profile.group.members.filter((item) => item.id !== member.id);
        state.profile.group.memberIds = (state.profile.group.memberIds || []).filter((id) => id !== member.id);
        if (state.profile.group.memberIds.length < 2) state.profile.group.enabled = false;
        state.messages = state.messages.filter((message) => threadIdOfMessage(message) !== member.id);
        if (activeChatThread === member.id) activeChatThread = "partner";
        if (chatEntryThread === member.id) chatEntryThread = null;
        saveState();
        renderRoles();
        showToast("联系人已删除");
        return;
      }
      const toggle = event.target.closest("[data-role-toggle]");
      if (toggle) {
        const key = toggle.dataset.roleToggle;
        if (key === "groupEnabled") {
          state.profile.group.enabled = !state.profile.group.enabled;
          toggle.classList.toggle("is-on", state.profile.group.enabled);
          toggle.setAttribute("aria-checked", String(state.profile.group.enabled));
          const note = $(".role-note span", container);
          if (note) note.textContent = state.profile.group.enabled ? "群聊已开启" : "单人对话";
        } else if (key === "showName") {
          state.profile.showName = !state.profile.showName;
          toggle.classList.toggle("is-on", state.profile.showName);
          toggle.setAttribute("aria-checked", String(state.profile.showName));
          updateHomeProfile();
        } else if (key === "showAvatar") {
          state.profile.showAvatar = !state.profile.showAvatar;
          toggle.classList.toggle("is-on", state.profile.showAvatar);
          toggle.setAttribute("aria-checked", String(state.profile.showAvatar));
          updateHomeProfile();
        }
        saveState();
      }
    });

    container?.addEventListener("change", (event) => {
      const signatureInput = event.target.closest("[data-person-signature]");
      if (signatureInput) {
        state.profile.user.signature = signatureInput.value.trim().slice(0, 60);
        saveState();
        if (currentApp === "moments") renderMoments();
        return;
      }
      const personInput = event.target.closest("[data-person-name]");
      if (personInput) {
        const key = personInput.dataset.personName;
        const value = personInput.value.trim() || (key === "user" ? "我" : "对方");
        state.profile[key].name = value.slice(0, 40);
        personInput.value = value;
        saveState();
        updateHomeProfile();
        return;
      }
      const groupInput = event.target.closest("[data-group-name-input]");
      if (groupInput) {
        const value = groupInput.value.trim().slice(0, 40);
        state.profile.group.name = value;
        groupInput.value = value;
        saveState();
        return;
      }
      const memberInput = event.target.closest("[data-member-name]");
      if (memberInput) {
        const member = memberById(memberInput.dataset.memberName);
        if (!member) return;
        const value = memberInput.value.trim() || "未命名";
        member.name = value.slice(0, 40);
        memberInput.value = value;
        saveState();
      }
    });

    container?.addEventListener("input", (event) => {
      const groupInput = event.target.closest("[data-group-name-input]");
      if (!groupInput) return;
      state.profile.group.name = groupInput.value.slice(0, 40);
      saveState();
    });
  }

  /* ————— 角色资料（微信式） ————— */

  let profileUi = { id: "partner", view: "card" };

  function roleMomentPosts(personId) {
    return state.moments
      .filter((post) => {
        if (post.deletedAt) return false;
        if (personId === "user") return post.author === "user";
        if (post.author !== "other") return false;
        if (personId === "partner") return !post.memberId || post.memberId === "partner";
        return post.memberId === personId;
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  function profileThumbMarkup(posts, person) {
    const images = [];
    posts.forEach((post) => {
      (post.images || []).forEach((image) => {
        if (image && image.src && images.length < 4) images.push(image.src);
      });
    });
    if (!images.length) {
      return `<span class="wx-profile-thumbs-empty">暂无照片</span>`;
    }
    return images.map((src) => `
      <span class="wx-profile-thumb"><img src="${escapeAttr(src)}" alt="" loading="lazy"></span>
    `).join("");
  }

  function profileCardMarkup(person, personId) {
    const posts = roleMomentPosts(personId);
    const index = personId === "user" ? 0 : (personId === "partner" ? 0 : state.profile.group.members.findIndex((member) => member.id === personId) + 1);
    normalizePersonProfile(person, Math.max(0, index));
    const isUser = personId === "user";
    const canDelete = personId !== "user" && personId !== "partner";
    return `
      <div class="wx-profile-card">
        <div class="wx-profile-avatar">
          ${avatarMarkup(person, { fallback: (person.name || "Z").slice(0, 1) })}
          <button type="button" class="wx-profile-avatar-edit" data-profile-avatar="${escapeAttr(personId)}" aria-label="更换头像">${icons.camera}</button>
        </div>
        <div class="wx-profile-info">
          <h2 class="wx-profile-name">${escapeHTML(person.name || "对方")}</h2>
          ${isUser ? `<p class="wx-profile-line">签名：<b>${escapeHTML(person.signature || "写一句签名…")}</b></p>` : ""}
          <p class="wx-profile-line">微信号：<b>${escapeHTML(person.wechatId || "")}</b></p>
          <p class="wx-profile-line">地区：<b>${escapeHTML(person.region || "未知")}</b></p>
          <p class="wx-profile-line">ID：<b>${escapeHTML(person.accountId || "")}</b></p>
          <p class="wx-profile-line">心情：<b>${escapeHTML(person.mood || "心情平静")}</b></p>
        </div>
      </div>
      <button type="button" class="wx-profile-moments" data-profile-moments>
        <span class="wx-profile-moments-label">朋友圈</span>
        <span class="wx-profile-thumbs">${profileThumbMarkup(posts, person)}</span>
        <span class="wx-profile-chevron">${icons.chevronRight}</span>
      </button>
      ${isUser ? "" : `<button type="button" class="wx-profile-message" data-profile-message>
        ${icons.chat}<span>发消息</span>
      </button>`}
      <button type="button" class="wx-profile-edit" data-profile-edit>编辑资料</button>
      ${canDelete ? `<button type="button" class="wx-profile-delete" data-profile-delete="${escapeAttr(personId)}">删除联系人</button>` : ""}
    `;
  }

  function roleMomentsPageMarkup(person, personId) {
    const posts = roleMomentPosts(personId);
    const cover = posts.find((post) => (post.images || []).some((image) => image && image.src));
    const coverImage = cover ? cover.images.find((image) => image && image.src) : null;
    return `
      <div class="wx-role-cover${coverImage ? " has-image" : ""}">
        ${coverImage ? `<span class="wx-role-cover-bg" style="background-image:url('${escapeAttr(coverImage.src)}')"></span>` : ""}
        <div class="wx-role-cover-person">
          <span class="wx-role-cover-avatar">${avatarMarkup(person, { fallback: (person.name || "Z").slice(0, 1) })}</span>
          <b>${escapeHTML(person.name || "对方")}</b>
        </div>
      </div>
      <div class="wx-role-feed">
        ${posts.length
          ? posts.slice(0, 40).map(momentPostMarkup).join("")
          : `<div class="empty-state" style="min-height:180px"><p>TA 还没有发过朋友圈</p></div>`}
      </div>
    `;
  }

  function renderProfileApp() {
    const container = $("#profile-content");
    if (!container) return;
    const person = personById(profileUi.id);
    const title = $("#profile-title");
    if (!person) {
      container.innerHTML = `<div class="empty-state" style="min-height:200px"><p>找不到这个角色</p></div>`;
      return;
    }
    if (profileUi.view === "moments") {
      if (title) title.textContent = "朋友圈";
      document.title = "朋友圈 · Z";
      container.innerHTML = roleMomentsPageMarkup(person, profileUi.id);
    } else {
      if (title) title.textContent = profileUi.id === "user" ? "我的资料" : "详细资料";
      document.title = profileUi.id === "user" ? "我的资料 · Z" : "详细资料 · Z";
      container.innerHTML = profileCardMarkup(person, profileUi.id);
    }
    container.classList.remove("is-sliding");
    void container.offsetWidth;
    container.classList.add("is-sliding");
    container.scrollTop = 0;
  }

  function openPersonProfile(personId) {
    if (currentApp === "chat") chatEntryThread = activeChatThread;
    profileUi = { id: personId || "partner", view: "card" };
    pushNav("profile", profileUi.id);
    if (currentApp === "profile") renderProfileApp();
  }

  function openRoleMoments(personId) {
    profileUi = { id: personId || "partner", view: "moments" };
    if (currentApp === "profile") renderProfileApp();
  }

  function bindProfileApp() {
    $("#profile-back")?.addEventListener("click", () => {
      if (profileUi.view === "moments") {
        profileUi.view = "card";
        renderProfileApp();
        return;
      }
      goBack();
    });
    $("#profile-content")?.addEventListener("click", (event) => {
      if (event.target.closest("[data-profile-moments]")) {
        openRoleMoments(profileUi.id);
        return;
      }
      if (event.target.closest("[data-profile-message]")) {
        chatEntryThread = profileUi.id;
        pushNav("chat");
        return;
      }
      if (event.target.closest("[data-profile-edit]")) {
        openPersonProfileEditor(profileUi.id);
        return;
      }
      const avatar = event.target.closest("[data-profile-avatar]");
      if (avatar) {
        const id = avatar.dataset.profileAvatar;
        uploadAvatar(id === "user" || id === "partner" ? id : `member:${id}`);
        return;
      }
      const remove = event.target.closest("[data-profile-delete]");
      if (remove) {
        const memberId = remove.dataset.profileDelete;
        const member = memberById(memberId);
        if (!member) return;
        confirmSheet({
          title: "删除联系人",
          message: `删除「${member.name}」及其聊天记录？`,
          confirmText: "删除",
          danger: true
        }).then((ok) => {
          if (!ok) return;
          const removed = removeContact(memberId);
          if (!removed) return;
          goBack();
          showToast("联系人已删除");
        });
        return;
      }
      const avatarTarget = event.target.closest("[data-profile]");
      if (avatarTarget) {
        openPersonProfile(avatarTarget.dataset.profile);
      }
    });
  }

  function openPersonProfileEditor(personId) {
    const person = personById(personId);
    if (!person) return;
    normalizePersonProfile(person, personId === "partner" ? 0 : state.profile.group.members.findIndex((member) => member.id === personId) + 1);
    const api = showSheet({
      title: "编辑资料",
      className: "modal-sheet--tall",
      body: `
        <div class="sheet-form">
          <label class="sheet-field"><span>名称</span><input class="sheet-input" id="person-profile-name" type="text" maxlength="40" value="${escapeAttr(person.name || "")}"></label>
          <label class="sheet-field"><span>微信号</span><input class="sheet-input" id="person-profile-wechat" type="text" maxlength="40" value="${escapeAttr(person.wechatId || "")}"></label>
          <label class="sheet-field"><span>ID 号</span><input class="sheet-input" id="person-profile-account" type="text" maxlength="40" value="${escapeAttr(person.accountId || "")}"></label>
          <label class="sheet-field"><span>地区列表（用逗号分隔）</span><input class="sheet-input" id="person-profile-regions" type="text" maxlength="200" value="${escapeAttr((person.regions || []).join("，"))}" placeholder="格陵兰，冰岛，京都"></label>
          <label class="sheet-field"><span>当前地区</span><input class="sheet-input" id="person-profile-region" type="text" maxlength="40" value="${escapeAttr(person.region || "")}"></label>
          <label class="sheet-field"><span>当前心情</span><input class="sheet-input" id="person-profile-mood" type="text" maxlength="80" value="${escapeAttr(person.mood || "")}" placeholder="由心情主字卡自动轮换"></label>
          ${personId === "user" ? `<label class="sheet-field"><span>个性签名</span><input class="sheet-input" id="person-profile-signature" type="text" maxlength="60" value="${escapeAttr(person.signature || "")}" placeholder="写一句签名…"></label>` : ""}
          <div class="field-hint">地区列表会每隔约 45–150 分钟随机挑一个作为当前地区；也可以直接修改当前地区。</div>
        </div>
        <div class="sheet-buttons">
          <button type="button" data-profile-cancel>取消</button>
          <button type="button" class="is-primary" data-profile-save>保存</button>
        </div>
      `,
      onMount: (body) => {
        $("[data-profile-cancel]", body).addEventListener("click", () => api.close());
        $("[data-profile-save]", body).addEventListener("click", () => {
          const name = $("#person-profile-name", body).value.trim() || person.name || "对方";
          const wechatId = $("#person-profile-wechat", body).value.trim();
          const accountId = $("#person-profile-account", body).value.trim();
          const regions = $("#person-profile-regions", body).value.split(/[,，、;；\s]+/).map((item) => item.trim()).filter(Boolean);
          const region = $("#person-profile-region", body).value.trim();
          const mood = $("#person-profile-mood", body).value.trim();
          const signature = $("#person-profile-signature", body)?.value.trim();
          person.name = name.slice(0, 40);
          person.wechatId = (wechatId || person.wechatId).slice(0, 40);
          person.accountId = (accountId || person.accountId).slice(0, 40);
          person.regions = regions.length ? regions.slice(0, 12) : person.regions;
          person.region = region || person.regions[0];
          if (!person.regions.includes(person.region)) person.regions.unshift(person.region);
          if (mood) {
            person.mood = mood.slice(0, 80);
            person.moodUpdatedAt = Date.now();
            person.moodNextAt = Date.now() + randInt(30 * 60000, 120 * 60000);
          }
          if (personId === "user" && signature != null) person.signature = signature.slice(0, 60);
          saveState();
          api.close();
          if (currentApp === "profile") renderProfileApp();
          if (currentApp === "roles") renderRoles();
          if (currentApp === "chat") renderChat({ scroll: false });
          showToast("资料已保存");
        });
      }
    });
  }



  const CALL_RESULT_LABELS = {
    answered: "已接听",
    rejected: "已拒接",
    missed: "未接来电",
    remote: "对方挂断"
  };

  const CALL_PRESETS = [
    { id: "night", label: "夜幕", tone: "light" },
    { id: "light", label: "晨光", tone: "dark" },
    { id: "frost", label: "雾面", tone: "dark" },
    { id: "ink", label: "墨色", tone: "light" },
    { id: "dusk", label: "暮色", tone: "light" },
    { id: "dune", label: "沙野", tone: "dark" }
  ];

  let call = null;
  let callSecretUnlocked = false;
  let callTickTimer = 0;
  let ringTimeoutTimer = 0;
  let remoteHangupTimer = 0;
  let connectTimer = 0;
  let incomingCallTimer = 0;
  let capsulePos = null;

  function formatCallDuration(seconds) {
    const value = Math.max(0, Math.floor(Number(seconds) || 0));
    return `${pad2(Math.floor(value / 60))}:${pad2(value % 60)}`;
  }

  function callPersonFrom(record) {
    if (record && record.name) {
      return { id: record.memberId || null, name: record.name, avatar: record.avatar || null };
    }
    return pickCallPerson();
  }

  function pickCallPerson() {
    if (groupIsActive()) {
      const member = pick(activeGroupMembers());
      if (member) return { id: member.id, name: member.name, avatar: member.avatar || null };
    }
    if (activeChatThread !== "partner" && activeChatThread !== "group") {
      const member = memberById(activeChatThread);
      if (member) return { id: member.id, name: member.name, avatar: member.avatar || null };
    }
    return {
      id: state.profile.partner.id || null,
      name: state.profile.partner.name || "对方",
      avatar: state.profile.partner.avatar || null
    };
  }

  function callElapsed() {
    if (!call || !call.connectedAt) return 0;
    return Math.max(0, Math.floor((Date.now() - call.connectedAt) / 1000));
  }

  function openCallStyleSheet() {
    const cfg = state.settings.callBackground;
    const api = showSheet({
      title: "通话背景",
      body: `
        <div class="call-preset-grid">
          ${CALL_PRESETS.map((preset) => `<button type="button" class="call-preset${cfg.preset === preset.id && !cfg.image && !cfg.video ? " is-active" : ""}" data-call-preset="${preset.id}">${preset.label}</button>`).join("")}
        </div>
        <div class="call-style-media">
          <button type="button" class="wide-button" data-call-style-image>${icons.camera}<span>选择图片背景</span></button>
          ${cfg.image ? `<button type="button" class="wide-button" data-call-style-clear>${icons.trash}<span>移除图片背景</span></button>` : ""}
        </div>
        <p class="sheet-hint">图片会压缩后保存在本机，仅用于通话界面背景。</p>
      `,
      onMount: (body) => {
        $$("[data-call-preset]", body).forEach((button) => {
          button.addEventListener("click", () => {
            const next = state.settings.callBackground;
            next.preset = button.dataset.callPreset;
            next.image = null;
            next.video = null;
            saveState();
            applyCallBackground();
            $$("[data-call-preset]", body).forEach((item) => item.classList.toggle("is-active", item === button));
          });
        });
        $("[data-call-style-image]", body)?.addEventListener("click", () => {
          chooseFile("image/*", async (file) => {
            try {
              const data = await imageFileToDataURL(file, 2000, 0.86);
              state.settings.callBackground.image = data;
              state.settings.callBackground.video = null;
              saveState();
              applyCallBackground();
              api.close();
              setTimeout(() => openCallStyleSheet(), 180);
              showToast("通话背景已更新");
            } catch (error) {
              showToast("图片读取失败");
            }
          });
        });
        $("[data-call-style-clear]", body)?.addEventListener("click", () => {
          state.settings.callBackground.image = null;
          saveState();
          applyCallBackground();
          api.close();
          setTimeout(() => openCallStyleSheet(), 180);
          showToast("已移除图片背景");
        });
      }
    });
    return api;
  }

  function applyCallBackground() {    const layer = $("#call-layer");
    const bg = $("#call-bg");
    const video = $("#call-video");
    const veil = $("#call-veil");
    if (!layer || !bg || !veil) return;
    const cfg = state.settings.callBackground || {};
    const preset = CALL_PRESETS.find((item) => item.id === cfg.preset) || CALL_PRESETS[0];
    const hasMedia = !!(cfg.video || cfg.image);
    layer.dataset.tone = hasMedia ? "light" : preset.tone;

    if (cfg.video) {
      bg.removeAttribute("data-preset");
      bg.style.backgroundImage = "";
      if (video && !video.hidden && video.src === cfg.video) {
        video.play().catch(() => {});
      } else if (video) {
        video.hidden = false;
        video.src = cfg.video;
        video.play().catch(() => {});
      }
    } else if (cfg.image) {
      bg.removeAttribute("data-preset");
      bg.style.backgroundImage = `url(${JSON.stringify(cfg.image)})`;
      if (video) {
        video.pause();
        video.hidden = true;
        video.removeAttribute("src");
      }
    } else {
      bg.style.backgroundImage = "";
      bg.dataset.preset = preset.id;
      if (video) {
        video.pause();
        video.hidden = true;
        video.removeAttribute("src");
      }
    }

    bg.style.filter = `blur(${clamp(cfg.blur, 0, 20)}px) brightness(${clamp(cfg.brightness || 100, 55, 140)}%)`;
    bg.style.transform = cfg.blur ? "scale(1.045)" : "";
    const wash = layer.dataset.tone === "light" ? "8, 8, 10" : "246, 243, 236";
    const washColor = `rgba(${wash}, ${(clamp(cfg.overlay, 0, 85) / 100).toFixed(2)})`;
    veil.style.background = washColor;

    const previewBg = $("#call-preview-bg");
    if (previewBg) {
      previewBg.style.backgroundImage = "";
      if (cfg.video) {
        previewBg.dataset.preset = "ink";
      } else if (cfg.image) {
        previewBg.removeAttribute("data-preset");
        previewBg.style.backgroundImage = `url(${JSON.stringify(cfg.image)})`;
      } else {
        previewBg.dataset.preset = preset.id;
      }
      previewBg.style.filter = bg.style.filter;
      previewBg.style.transform = bg.style.transform;
      const preview = $("#call-preview");
      if (preview) preview.dataset.tone = layer.dataset.tone;
      const previewVeil = $("#call-preview-veil");
      if (previewVeil) previewVeil.style.background = washColor;
    }
  }

  function renderCallLayer() {
    const layer = $("#call-layer");
    if (!layer || !call) return;
    layer.hidden = false;
    layer.classList.toggle("is-ringing", call.status === "incoming");
    applyCallBackground();

    avatarInto($("#call-avatar"), call.person, (call.person.name || "·").slice(0, 1));
    $("#call-name").textContent = call.person.name || "对方";
    const active = call.status === "active";
    $("#call-status").textContent = call.status === "incoming" ? "来电" : call.status === "outgoing" ? "正在呼叫" : "通话中";
    const timer = $("#call-timer");
    timer.hidden = !active;
    timer.textContent = formatCallDuration(active ? callElapsed() : 0);
    updateCallFullscreenIcon();

    const key = (action, icon, className = "", label = "") =>
      `<button type="button" class="call-key ${className}" data-call-action="${action}" aria-label="${label}">${icon}</button>`;

    let actions = "";
    if (call.status === "incoming") {
      actions = key("reject", icons.phone, "is-hangup", "拒接") + key("accept", icons.phone, "is-accept", "接听");
    } else if (call.status === "outgoing") {
      actions = key("hangup", icons.phone, "is-hangup", "挂断");
    } else {
      actions = key("mute", call.muted ? icons.micOff : icons.mic, call.muted ? "is-muted" : "", call.muted ? "取消静音" : "静音")
        + key("hangup", icons.phone, "is-hangup", "挂断");
    }
    $("#call-actions").innerHTML = actions;
  }

  function placeCapsule() {
    const phone = $("#phone");
    const cap = $("#call-capsule");
    if (!phone || !cap) return;
    if (!capsulePos) {
      capsulePos = {
        x: Math.max(10, phone.clientWidth - cap.offsetWidth - 14),
        y: 78
      };
    }
    setCapsulePosition(capsulePos.x, capsulePos.y);
  }

  function setCapsulePosition(x, y) {
    const phone = $("#phone");
    const cap = $("#call-capsule");
    if (!phone || !cap) return;
    const maxX = Math.max(8, phone.clientWidth - cap.offsetWidth - 8);
    const maxY = Math.max(8, phone.clientHeight - cap.offsetHeight - 8);
    capsulePos = { x: clamp(x, 8, maxX), y: clamp(y, 8, maxY) };
    cap.style.left = `${capsulePos.x}px`;
    cap.style.top = `${capsulePos.y}px`;
    cap.style.right = "auto";
  }

  function renderCallCapsule() {
    const cap = $("#call-capsule");
    if (!cap) return;
    if (!call || !call.minimized || call.status !== "active") {
      cap.hidden = true;
      return;
    }
    cap.hidden = false;
    avatarInto($("#call-capsule-avatar"), call.person, (call.person.name || "·").slice(0, 1));
    $("#call-capsule-time").textContent = formatCallDuration(callElapsed());
    const mic = $("#call-capsule-mic");
    mic.innerHTML = call.muted ? icons.micOff : icons.mic;
    mic.classList.toggle("is-muted", !!call.muted);
    if (!capsulePos) requestAnimationFrame(placeCapsule);
    else setCapsulePosition(capsulePos.x, capsulePos.y);
  }

  function startCallTick() {
    clearInterval(callTickTimer);
    callTickTimer = setInterval(() => {
      if (!call || call.status !== "active") {
        clearInterval(callTickTimer);
        callTickTimer = 0;
        return;
      }
      const text = formatCallDuration(callElapsed());
      const timer = $("#call-timer");
      if (timer && !timer.hidden) timer.textContent = text;
      const capTime = $("#call-capsule-time");
      if (capTime && call.minimized) capTime.textContent = text;
    }, 1000);
  }

  function minimizeCall() {
    if (!call || call.status !== "active") return;
    if (document.fullscreenElement) {
      exitCallFullscreen();
    }
    call.minimized = true;
    const layer = $("#call-layer");
    if (layer) layer.hidden = true;
    renderCallCapsule();
  }

  function expandCall() {
    if (!call) return;
    call.minimized = false;
    const cap = $("#call-capsule");
    if (cap) cap.hidden = true;
    renderCallLayer();
  }

  function updateCallFullscreenIcon() {
    const button = $("#call-fullscreen");
    if (!button) return;
    button.innerHTML = icons.shrink;
    button.setAttribute("aria-label", "缩小通话");
    button.setAttribute("title", "缩小通话");
  }

  async function toggleCallFullscreen() {
    const layer = $("#call-layer");
    const phone = $("#phone");
    if (!layer || !phone) return;
    if (phone.classList.contains("call-expanded")) {
      phone.classList.remove("call-expanded");
      if (document.fullscreenElement && document.exitFullscreen) {
        try { await document.exitFullscreen(); } catch (error) {}
      }
      updateCallFullscreenIcon();
      return;
    }
    phone.classList.add("call-expanded");
    try {
      if (layer.requestFullscreen) await layer.requestFullscreen();
    } catch (error) {}
    updateCallFullscreenIcon();
  }

  function exitCallFullscreen() {
    const phone = $("#phone");
    if (phone) phone.classList.remove("call-expanded");
    try {
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    } catch (error) {}
  }

  function clearCallTimers() {
    clearTimeout(ringTimeoutTimer);
    clearTimeout(remoteHangupTimer);
    clearTimeout(connectTimer);
    clearInterval(callTickTimer);
    ringTimeoutTimer = 0;
    remoteHangupTimer = 0;
    connectTimer = 0;
    callTickTimer = 0;
  }

  function recordCall(result) {
    if (!call) return null;
    const connected = call.status === "active";
    const duration = connected ? callElapsed() : 0;
    const record = {
      id: uid("call_"),
      name: call.person.name || "对方",
      avatar: call.person.avatar || null,
      memberId: call.person.id || null,
      result,
      startedAt: call.startedAt,
      ts: Date.now(),
      duration,
      seen: result !== "missed"
    };
    state.calls.push(record);
    if (state.calls.length > 400) state.calls = state.calls.slice(-400);
    if (result === "missed") {
      state.calls.forEach((item) => {
        if (item.result === "missed") item.seen = true;
      });
      record.seen = false;
    }
    saveState();
    if (currentApp === "calls") renderCalls();
    if (currentApp === "chat") renderMissedBanner();
    return record;
  }

  function finishCall() {
    stopCallRingtone();
    clearCallTimers();
    exitCallFullscreen();
    call = null;
    const layer = $("#call-layer");
    if (layer) {
      layer.hidden = true;
      layer.classList.remove("is-ringing");
    }
    const video = $("#call-video");
    if (video) video.pause();
    const cap = $("#call-capsule");
    if (cap) cap.hidden = true;
    scheduleIncomingCall();
  }

  function endCallByUser() {
    if (!call) return;
    if (call.status === "incoming") {
      recordCall("rejected");
      finishCall();
      showToast("已拒接");
      return;
    }
    if (call.status === "active") {
      recordCall("answered");
      finishCall();
      showToast("通话已结束");
      return;
    }
    finishCall();
    showToast("已取消");
  }

  function remoteEndCall() {
    if (!call) return;
    const wasActive = call.status === "active";
    const name = call.person.name || "对方";
    recordCall("remote");
    finishCall();
    showToast(wasActive ? `${name}挂断了通话` : `${name}取消了通话`);
  }

  function missIncomingCall() {
    if (!call || call.status !== "incoming") return;
    recordCall("missed");
    finishCall();
    showToast("未接来电");
  }

  function connectCall() {
    if (!call || (call.status !== "incoming" && call.status !== "outgoing")) return;
    stopCallRingtone();
    clearTimeout(ringTimeoutTimer);
    clearTimeout(remoteHangupTimer);
    clearTimeout(connectTimer);
    ringTimeoutTimer = 0;
    remoteHangupTimer = 0;
    connectTimer = 0;
    call.status = "active";
    call.connectedAt = Date.now();
    call.minimized = false;
    renderCallLayer();
    startCallTick();
    playSound();

    const chance = clamp(state.settings.callRemoteHangup, 0, 100);
    if (Math.random() * 100 < chance) {
      remoteHangupTimer = setTimeout(remoteEndCall, randInt(20, 80) * 1000);
    }
  }

  function scheduleRemoteHangupDuringRing() {
    const chance = clamp(state.settings.callRemoteHangup, 0, 100);
    if (Math.random() * 100 >= chance) return;
    const ringSeconds = clamp(state.settings.callRingTimeout || 20, 5, 120);
    const upper = Math.max(3, Math.min(9, ringSeconds - 2));
    remoteHangupTimer = setTimeout(remoteEndCall, randInt(3, upper) * 1000);
  }

  let ringToneAudio = null;
  let ringToneTimer = 0;

  function playCallRingPattern() {
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      if (!audioContext) audioContext = new Context();
      if (audioContext.state === "suspended") audioContext.resume();
      const now = audioContext.currentTime;
      const tone = (frequency, start, duration, peak) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(peak, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.start(start);
        osc.stop(start + duration + 0.05);
      };
      tone(740, now, 0.26, 0.05);
      tone(560, now + 0.3, 0.42, 0.045);
    } catch (error) {}
  }

  function startDefaultRingLoop() {
    clearInterval(ringToneTimer);
    playCallRingPattern();
    ringToneTimer = setInterval(playCallRingPattern, 2600);
  }

  function startCallRingtone() {
    stopCallRingtone();
    if (!state.settings.callRingEnabled) return;
    if (state.settings.callRingSound) {
      try {
        ringToneAudio = new Audio(state.settings.callRingSound);
        ringToneAudio.loop = true;
        ringToneAudio.volume = 0.7;
        ringToneAudio.play().catch(() => {
          ringToneAudio = null;
          startDefaultRingLoop();
        });
        return;
      } catch (error) {
        ringToneAudio = null;
      }
    }
    startDefaultRingLoop();
  }

  function stopCallRingtone() {
    clearInterval(ringToneTimer);
    ringToneTimer = 0;
    if (ringToneAudio) {
      try {
        ringToneAudio.pause();
        ringToneAudio.currentTime = 0;
      } catch (error) {}
      ringToneAudio = null;
    }
  }

  function previewCallRing() {
    stopCallRingtone();
    if (state.settings.callRingSound) {
      try {
        const audio = new Audio(state.settings.callRingSound);
        audio.volume = 0.75;
        audio.play().catch(() => playCallRingPattern());
        return;
      } catch (error) {}
    }
    playCallRingPattern();
  }

  function uploadCallRing() {
    chooseFile("audio/*", async (file) => {
      if (file.size > 15 * 1024 * 1024) {
        showToast("铃声文件过大");
        return;
      }
      try {
        const data = await readFileAsDataURL(file);
        state.settings.callRingSound = data;
        state.settings.callRingName = file.name || "自定义铃声";
        saveState();
        renderSoundApp();
        showToast("铃声已导入");
        previewCallRing();
      } catch (error) {
        showToast("铃声读取失败");
      }
    });
  }

  function beginIncomingCall() {
    if (call) {
      if (call.minimized) expandCall();
      return;
    }
    hideMessagePopup();
    closeSheet();
    const person = pickCallPerson();
    call = {
      direction: "incoming",
      status: "incoming",
      person,
      startedAt: Date.now(),
      connectedAt: null,
      muted: false,
      minimized: false
    };
    renderCallLayer();
    startCallRingtone();
    const ringSeconds = clamp(state.settings.callRingTimeout || 20, 5, 120);
    ringTimeoutTimer = setTimeout(missIncomingCall, ringSeconds * 1000);
    scheduleRemoteHangupDuringRing();
    notifyIncoming(person.name, "邀请你语音通话");
  }

  function startOutgoingCall(record) {
    if (call) {
      if (call.minimized) expandCall();
      return;
    }
    hideMessagePopup();
    closeSheet();
    const person = callPersonFrom(record);
    call = {
      direction: "outgoing",
      status: "outgoing",
      person,
      startedAt: Date.now(),
      connectedAt: null,
      muted: false,
      minimized: false
    };
    renderCallLayer();
    const chance = clamp(state.settings.callRemoteHangup, 0, 100) / 2;
    if (Math.random() * 100 < chance) {
      remoteHangupTimer = setTimeout(remoteEndCall, randInt(4, 7) * 1000);
      return;
    }
    connectTimer = setTimeout(connectCall, randInt(2600, 4300));
  }

  function scheduleIncomingCall() {
    clearTimeout(incomingCallTimer);
    incomingCallTimer = 0;
    if (!state.settings.callIncomingEnabled) return;
    const min = clamp(state.settings.callIncomingMin || 20, 1, 1440);
    const max = clamp(state.settings.callIncomingMax || 60, min, 1440);
    const delay = randInt(min * 60, max * 60) * 1000;
    incomingCallTimer = setTimeout(() => {
      incomingCallTimer = 0;
      if (call) {
        scheduleIncomingCall();
        return;
      }
      if (Math.random() * 100 >= clamp(state.settings.callIncomingChance, 0, 100)) {
        scheduleIncomingCall();
        return;
      }
      beginIncomingCall();
    }, delay);
  }

  function latestMissedCall() {
    const missed = state.calls.filter((item) => item.result === "missed" && !item.seen);
    return missed.length ? missed[missed.length - 1] : null;
  }

  function renderMissedBanner() {
    const holder = $("#chat-missed");
    if (!holder) return;
    const record = latestMissedCall();
    if (!record) {
      holder.hidden = true;
      holder.innerHTML = "";
      return;
    }
    holder.hidden = false;
    holder.innerHTML = `
      <button type="button" class="missed-call" data-missed-call="${record.id}">
        <span class="missed-call-icon">${icons.phoneMiss}</span>
        <span class="missed-call-copy">
          <span class="missed-call-name">${escapeHTML(record.name)}</span>
          <span class="missed-call-sub">未接来电 · ${timeText(record.ts)}</span>
        </span>
        <span class="missed-call-action">回拨</span>
      </button>
    `;
  }

  function callbackMissedCall(id) {
    const record = state.calls.find((item) => item.id === id);
    if (!record) return;
    record.seen = true;
    saveState();
    renderMissedBanner();
    startOutgoingCall(record);
  }

  function renderCalls() {
    const list = $("#call-list");
    if (!list) return;
    const calls = state.calls.slice().sort((a, b) => b.startedAt - a.startedAt);
    if (!calls.length) {
      list.innerHTML = `
        <div class="call-empty">
          ${icons.phone}
          <span>暂无通话</span>
        </div>
      `;
      return;
    }
    list.innerHTML = calls.map((record) => {
      const missed = record.result === "missed";
      const duration = record.result === "answered" ? ` · ${formatCallDuration(record.duration)}` : "";
      return `
        <div class="call-entry${missed ? " is-missed" : ""}" data-call-id="${record.id}" role="button" tabindex="0">
          ${avatarMarkup({ name: record.name, avatar: record.avatar }, { className: "call-entry-avatar", fallback: (record.name || "·").slice(0, 1) })}
          <div class="call-entry-main">
            <div class="call-entry-name">${escapeHTML(record.name)}${missed ? icons.phoneMiss : ""}</div>
            <div class="call-entry-sub">语音通话 · ${CALL_RESULT_LABELS[record.result] || ""}${duration}</div>
          </div>
          <div class="call-entry-time">${dayText(record.ts)}<br>${timeText(record.ts)}</div>
          <button type="button" class="call-entry-delete" data-call-delete="${record.id}" aria-label="删除记录">${icons.trash}</button>
        </div>
      `;
    }).join("");
  }

  function bindCalls() {
    $("#calls-settings")?.addEventListener("click", (event) => {
      pushNav("settings", "call", event.currentTarget);
    });

    $("#calls-clear")?.addEventListener("click", async () => {
      if (!state.calls.length) {
        showToast("还没有通话记录");
        return;
      }
      const ok = await confirmSheet({
        title: "清空通话记录",
        message: "所有通话记录都会被删除。",
        confirmText: "清空",
        danger: true
      });
      if (!ok) return;
      state.calls = [];
      saveState();
      renderCalls();
      renderMissedBanner();
      showToast("通话记录已清空");
    });

    const list = $("#call-list");
    list?.addEventListener("click", async (event) => {
      const remove = event.target.closest("[data-call-delete]");
      if (remove) {
        event.stopPropagation();
        const record = state.calls.find((item) => item.id === remove.dataset.callDelete);
        if (!record) return;
        const ok = await confirmSheet({
          title: "删除记录",
          message: "这条通话记录将被删除。",
          confirmText: "删除",
          danger: true
        });
        if (!ok) return;
        state.calls = state.calls.filter((item) => item.id !== record.id);
        saveState();
        renderCalls();
        renderMissedBanner();
        return;
      }
      const row = event.target.closest("[data-call-id]");
      if (!row) return;
      const record = state.calls.find((item) => item.id === row.dataset.callId);
      if (record) startOutgoingCall(record);
    });
  }

  function bindCall() {
    $("#call-actions")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-call-action]");
      if (!button) return;
      const action = button.dataset.callAction;
      if (action === "accept") connectCall();
      else if (action === "reject" || action === "hangup") endCallByUser();
      else if (action === "minimize") minimizeCall();
      else if (action === "mute" && call) {
        call.muted = !call.muted;
        renderCallLayer();
        renderCallCapsule();
      }
    });

    $("#call-fullscreen")?.addEventListener("click", () => minimizeCall());
    const styleButton = $("#call-style");
    if (styleButton) {
      styleButton.innerHTML = icons.palette;
      styleButton.addEventListener("click", openCallStyleSheet);
    }
    document.addEventListener("fullscreenchange", () => {
      if (!call) return;
      if (!document.fullscreenElement) $("#phone")?.classList.remove("call-expanded");
      updateCallFullscreenIcon();
    });

    const cap = $("#call-capsule");
    if (!cap) return;
    let drag = null;
    cap.addEventListener("pointerdown", (event) => {
      if (event.button && event.button !== 0) return;
      drag = {
        startX: event.clientX,
        startY: event.clientY,
        originX: capsulePos ? capsulePos.x : cap.offsetLeft,
        originY: capsulePos ? capsulePos.y : cap.offsetTop,
        moved: false
      };
      cap.classList.add("is-dragging");
      try { cap.setPointerCapture(event.pointerId); } catch (error) {}
    });
    cap.addEventListener("pointermove", (event) => {
      if (!drag) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) drag.moved = true;
      if (drag.moved) setCapsulePosition(drag.originX + dx, drag.originY + dy);
    });
    const finishDrag = () => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      cap.classList.remove("is-dragging");
      if (!moved) expandCall();
    };
    cap.addEventListener("pointerup", finishDrag);
    cap.addEventListener("pointercancel", () => {
      drag = null;
      cap.classList.remove("is-dragging");
    });
    cap.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        expandCall();
      }
    });
  }

  /* ————— 天气 ————— */

  const WEATHER_LABELS = {
    0: "晴",
    1: "晴间多云",
    2: "多云",
    3: "阴",
    45: "雾",
    48: "雾凇",
    51: "毛毛雨",
    53: "毛毛雨",
    55: "毛毛雨",
    56: "冻雨",
    57: "冻雨",
    61: "小雨",
    63: "中雨",
    65: "大雨",
    66: "冻雨",
    67: "冻雨",
    71: "小雪",
    73: "中雪",
    75: "大雪",
    77: "雪粒",
    80: "阵雨",
    81: "阵雨",
    82: "强阵雨",
    85: "阵雪",
    86: "阵雪",
    95: "雷雨",
    96: "雷雨冰雹",
    99: "雷雨冰雹"
  };

  let weatherUi = { query: "", results: [], loading: false };
  let weatherSearchTimer = 0;
  let weatherSearchToken = 0;

  function weatherText(code) {
    return WEATHER_LABELS[Number(code)] || "多云";
  }

  function weatherIcon(code) {
    const value = Number(code);
    const rain = (value >= 51 && value <= 67) || (value >= 80 && value <= 82);
    const snow = (value >= 71 && value <= 77) || value === 85 || value === 86;
    const storm = value >= 95;
    const fog = value === 45 || value === 48;
    const cloud = value >= 2 && value <= 3;
    let body = `<circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.3"/><path d="M12 3.2v2M12 18.8v2M3.2 12h2M18.8 12h2M5.8 5.8l1.4 1.4M16.8 16.8l1.4 1.4M18.2 5.8l-1.4 1.4M7.2 16.8l-1.4 1.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>`;
    if (cloud || rain || snow || storm) {
      body = `<path d="M6.4 17.5h10.9a3 3 0 0 0 .2-6 4.2 4.2 0 0 0-8-.3 2.9 2.9 0 0 0-3.1 6.3Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>`;
    }
    if (rain) body += `<path d="M8 20v1.6M12 20v1.6M16 20v1.6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>`;
    if (snow) body += `<circle cx="8" cy="21" r=".9" fill="currentColor"/><circle cx="12" cy="21" r=".9" fill="currentColor"/><circle cx="16" cy="21" r=".9" fill="currentColor"/>`;
    if (storm) body += `<path d="m12.8 19.2-2 3h2.4l-1 2.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (fog) body = `<path d="M4.5 9.5h15M6 13h12M4.5 16.5h15M6 20h12" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${body}</svg>`;
  }

  function weatherRegionText(city) {
    if (!city) return "";
    const parts = [city.admin1, city.admin2, city.admin3, city.admin4, city.country];
    const seen = new Set();
    const unique = [];
    parts.forEach((part) => {
      const value = String(part || "").trim();
      if (!value || seen.has(value) || value === city.name) return;
      seen.add(value);
      unique.push(value);
    });
    return unique.join(" · ");
  }

  function weatherLevel(item) {
    const code = String(item && (item.feature || item.feature_code) || "");
    const name = String(item && item.name || "");
    if (code === "PPLC") return "首都";
    if (/市$/.test(name) && !/省$/.test(name)) return "市";
    if (/[县区]$/.test(name)) return "县/区";
    if (/镇$|乡$|街道$/.test(name)) return "镇/街道";
    if (code === "PPLA") return "省会";
    if (code === "PPLA2" || code === "ADM2") return "市";
    if (code === "PPLA3" || code === "ADM3") return "县/区";
    if (code === "PPLA4" || code === "ADM4") return "区/镇";
    if (code === "PPL" || code === "PPLX") return "城镇";
    if (code === "ADM1") return "省";
    return "";
  }

  function weatherLevelTag(item) {
    const level = weatherLevel(item);
    if (!level) return "";
    const name = String(item && item.name || "");
    return /[市县区镇乡]$/.test(name) ? "" : level;
  }

  function weatherResultRank(item) {
    const code = String(item.feature_code || "");
    const name = String(item.name || "");
    if (/市$/.test(name) && !/省$/.test(name)) return 11;
    if (/[县区]$/.test(name)) return 10;
    if (code === "PPLA2" || code === "PPLA3") return 10;
    if (code === "PPLC") return 9;
    if (code === "PPLA") return 8;
    if (code === "PPLA4") return 8;
    if (code === "PPL" || code === "PPLX") return 6;
    if (code === "ADM3") return 5;
    if (code === "ADM2") return 4;
    if (code === "ADM1") return 2;
    return 1;
  }

  function weatherResultMarkup() {
    return weatherUi.results.map((result, index) => {
      const level = weatherLevelTag(result);
      return `
        <button type="button" class="weather-result" data-weather-result="${index}">
          <span class="weather-result-name">${escapeHTML(result.name)}${level ? `<em>${level}</em>` : ""}</span>
          <small>${escapeHTML(weatherRegionText(result))}</small>
        </button>
      `;
    }).join("");
  }

  function renderWeatherResults() {
    const holder = $("#weather-results");
    if (holder) holder.innerHTML = weatherResultMarkup();
  }

  function weatherDayLabel(dateText, index) {
    if (index === 0) return "今天";
    const date = new Date(`${dateText}T12:00:00`);
    return WEEKDAYS[date.getDay()];
  }

  function renderWeather() {
    const container = $("#weather-content");
    if (!container) return;
    const weather = state.weather || {};
    const city = weather.city;
    const data = weather.data;
    let body = "";
    if (!city) {
      body = `<div class="empty-state weather-empty">${weatherIcon(0)}<p>还没有选择城市</p></div>`;
    } else if (!data) {
      body = `
        <div class="weather-loading">
          <div class="weather-loading-icon">${weatherIcon(2)}</div>
          <p>${weatherUi.loading ? "正在获取天气" : "还没有天气数据"}</p>
        </div>
      `;
    } else {
      const current = data.current || {};
      const daily = Array.isArray(data.daily) ? data.daily : [];
      const cityLevel = weatherLevelTag(city);
      body = `
        <div class="weather-hero">
          <div class="weather-hero-icon">${weatherIcon(current.code)}</div>
          <div class="weather-city">${escapeHTML(city.name)}${cityLevel ? `<span class="weather-level">${cityLevel}</span>` : ""}</div>
          <div class="weather-sub">${escapeHTML(weatherRegionText(city))} · ${timeText(weather.updatedAt)}</div>
          <div class="weather-temp">${Math.round(Number(current.temp) || 0)}<span>°</span></div>
          <div class="weather-desc">${weatherText(current.code)}</div>
          <div class="weather-metrics">
            <div><span>体感</span><b>${Math.round(Number(current.apparent) || 0)}°</b></div>
            <div><span>湿度</span><b>${Math.round(Number(current.humidity) || 0)}%</b></div>
            <div><span>风速</span><b>${Math.round(Number(current.wind) || 0)} km/h</b></div>
          </div>
        </div>
        <div class="weather-days">
          ${daily.map((day, index) => `
            <div class="weather-day">
              <span class="weather-day-name">${weatherDayLabel(day.date, index)}</span>
              <span class="weather-day-icon">${weatherIcon(day.code)}</span>
              <span class="weather-day-desc">${weatherText(day.code)}</span>
              <span class="weather-day-temp">${Math.round(day.min)}° / ${Math.round(day.max)}°</span>
            </div>
          `).join("")}
        </div>
      `;
    }
    container.innerHTML = `
      <div class="weather-search" id="weather-search">
        <button type="button" class="weather-search-icon" id="weather-search-toggle" aria-label="搜索城市">
          <svg viewBox="0 0 24 24" fill="none"><circle cx="10.8" cy="10.8" r="5.6" stroke="currentColor" stroke-width="1.25"/><path d="m15 15 4.2 4.2" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>
        </button>
        <input id="weather-city-input" class="weather-search-input" type="search" placeholder="搜索城市 / 区县" value="${escapeAttr(weatherUi.query)}" autocomplete="off">
      </div>
      <div class="weather-results" id="weather-results">${weatherResultMarkup()}</div>
      ${body}
    `;
  }

  async function searchWeatherCities(query) {
    const value = String(query || "").trim();
    const token = ++weatherSearchToken;
    if (!value) {
      weatherUi.results = [];
      renderWeatherResults();
      return;
    }
    const load = async (name, count = 20) => {
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=${count}&language=zh&format=json`);
      if (!response.ok) throw new Error("request");
      const data = await response.json();
      return Array.isArray(data.results) ? data.results : [];
    };
    try {
      let raw = await load(value);
      // 中文地名经常有大量同名村庄。总是再查一次“xx市”，让真正的城市级结果进入候选。
      if (!/[市县区]$/.test(value)) {
        const cityResults = await load(`${value}市`, 12);
        const merged = new Map();
        raw.concat(cityResults).forEach((item) => {
          merged.set(`${item.latitude},${item.longitude},${item.name}`, item);
        });
        raw = Array.from(merged.values());
      }
      if (token !== weatherSearchToken) return;
      // 只保留行政地名（首都 / 省会 / 市 / 区县 / 行政区域），过滤同名村庄。
      const adminPattern = /^(PPLC|PPLA|PPLA2|PPLA3|PPLA4|ADM1|ADM2|ADM3)$/;
      const admin = raw.filter((item) => adminPattern.test(String(item.feature_code || "")));
      // 没有行政地名时，只接受有常住人口的非行政地点，避免把零散同名村庄当成城市。
      let pool = admin.length ? admin : raw.filter((item) => Number(item.population) > 0);
      // 如果存在城市级结果，只展示城市级结果，避免同名小镇被误认为其他省份的城市。
      const cityTier = pool.filter((item) => /^(PPLC|PPLA|PPLA2)$/.test(String(item.feature_code || "")));
      if (cityTier.length) {
        pool = cityTier;
      } else {
        const districtTier = pool.filter((item) => /^(PPLA3|PPLA4|ADM1|ADM2|ADM3)$/.test(String(item.feature_code || "")));
        if (districtTier.length) pool = districtTier;
      }
      pool.sort((a, b) => {
        const rank = weatherResultRank(b) - weatherResultRank(a);
        if (rank) return rank;
        return (Number(b.population) || 0) - (Number(a.population) || 0);
      });
      // “福州”与“福州市”指向同一行政区域时只保留一条，避免重复。
      const seen = new Set();
      const unique = pool.filter((item) => {
        const key = [
          String(item.name || "").replace(/[市县区]$/, ""),
          item.admin1 || "",
          item.admin2 || ""
        ].join("|");
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      weatherUi.results = unique.slice(0, 8).map((item) => ({
        name: item.name,
        admin1: item.admin1 || "",
        admin2: item.admin2 || "",
        admin3: item.admin3 || "",
        admin4: item.admin4 || "",
        country: item.country || "",
        latitude: item.latitude,
        longitude: item.longitude,
        feature: item.feature_code || "",
        population: Number(item.population) || 0
      }));
    } catch (error) {
      if (token !== weatherSearchToken) return;
      weatherUi.results = [];
    }
    if (currentApp === "weather") renderWeatherResults();
  }

  async function fetchWeather(force = false) {
    const weather = state.weather || {};
    const city = weather.city;
    if (!city || weatherUi.loading) return;
    weatherUi.loading = true;
    if (currentApp === "weather") renderWeather();
    try {
      const params = new URLSearchParams({
        latitude: city.latitude,
        longitude: city.longitude,
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
        timezone: "auto",
        past_days: "1",
        forecast_days: "7"
      });
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
      if (!response.ok) throw new Error("request");
      const data = await response.json();
      const dailyDates = data.daily.time || [];
      const currentDate = String((data.current && data.current.time) || "").slice(0, 10);
      let todayIndex = dailyDates.indexOf(currentDate);
      if (todayIndex < 0) todayIndex = dailyDates.length > 1 ? 1 : 0;
      const dailyEntries = dailyDates.map((date, index) => ({
        date,
        code: data.daily.weather_code[index],
        max: data.daily.temperature_2m_max[index],
        min: data.daily.temperature_2m_min[index],
        precip: data.daily.precipitation_probability_max ? data.daily.precipitation_probability_max[index] : null
      }));
      state.weather.data = {
        current: {
          temp: data.current.temperature_2m,
          apparent: data.current.apparent_temperature,
          humidity: data.current.relative_humidity_2m,
          wind: data.current.wind_speed_10m,
          code: data.current.weather_code,
          time: data.current.time
        },
        daily: dailyEntries.slice(todayIndex),
        yesterday: todayIndex > 0 ? dailyEntries[todayIndex - 1] : null
      };
      state.weather.updatedAt = Date.now();
      maybeSendWeatherAlerts(state.weather.data);
      saveState();
      updateHomeWeather();
    } catch (error) {
      if (currentApp === "weather") showToast("天气获取失败");
    }
    weatherUi.loading = false;
    if (currentApp === "weather") renderWeather();
  }

  function refreshWeatherIfNeeded() {
    const weather = state.weather || {};
    if (!weather.city) return;
    if (!weather.data || Date.now() - (weather.updatedAt || 0) > 30 * 60 * 1000) {
      fetchWeather();
    }
  }

  function weatherAlertFlags(date) {
    const weather = state.weather || (state.weather = {});
    if (!weather.alerts || typeof weather.alerts !== "object") {
      weather.alerts = { date: "", rain: false, haze: false, cooling: false, warming: false };
    }
    const alerts = weather.alerts;
    if (alerts.date !== date) {
      alerts.date = date;
      alerts.rain = false;
      alerts.haze = false;
      alerts.cooling = false;
      alerts.warming = false;
    }
    return alerts;
  }

  function maybeSendWeatherAlerts(data) {
    if (!data || !Array.isArray(data.daily) || !data.daily.length) return;
    if (!partnerIsVisible()) return;
    const today = data.daily[0];
    const yesterday = data.yesterday || null;
    if (!today || !today.date) return;
    const alerts = weatherAlertFlags(today.date);
    const advice = [];
    const precipitation = Number(today.precip);
    if (Number.isFinite(precipitation) && precipitation > 50 && !alerts.rain) {
      advice.push({ key: "rain", text: "记得带伞" });
    }
    const code = Number(today.code);
    if ((code === 45 || code === 48) && !alerts.haze) {
      advice.push({ key: "haze", text: "记得戴口罩" });
    }
    const todayMax = Number(today.max);
    const todayMin = Number(today.min);
    const yesterdayMax = Number(yesterday && yesterday.max);
    const yesterdayMin = Number(yesterday && yesterday.min);
    if ([todayMax, todayMin, yesterdayMax, yesterdayMin].every(Number.isFinite)) {
      const highDelta = todayMax - yesterdayMax;
      const lowDelta = todayMin - yesterdayMin;
      const delta = Math.abs(highDelta) >= Math.abs(lowDelta) ? highDelta : lowDelta;
      if (delta <= -5 && !alerts.cooling) {
        advice.push({ key: "cooling", text: "今天降温，记得添衣" });
      } else if (delta >= 5 && !alerts.warming) {
        advice.push({ key: "warming", text: "今天升温了，可以适当少穿一点" });
      }
    }
    if (!advice.length) return;
    const current = data.current || {};
    pushChatMessage({
      role: "other",
      type: "weather",
      threadId: "partner",
      memberId: null,
      text: advice.map((item) => item.text).join("；"),
      weather: {
        city: state.weather.city ? state.weather.city.name : "",
        code: Number(current.code) || 0,
        temp: Number(current.temp) || 0,
        max: todayMax || 0,
        min: todayMin || 0,
        precip: Number.isFinite(precipitation) ? precipitation : 0,
        date: today.date
      }
    }, { unread: true, notify: true });
    advice.forEach((item) => { alerts[item.key] = true; });
  }

  function bindWeather() {
    $("#weather-refresh")?.addEventListener("click", () => {
      if (!state.weather.city) {
        showToast("先选择城市");
        return;
      }
      fetchWeather(true);
    });
    const content = $("#weather-content");
    content?.addEventListener("focusout", (event) => {
      if (event.target.id !== "weather-city-input") return;
      const wrap = $("#weather-search");
      if (wrap && !weatherUi.query.trim()) wrap.classList.remove("is-open");
    });
    content?.addEventListener("input", (event) => {
      if (event.target.id !== "weather-city-input") return;
      weatherUi.query = event.target.value;
      weatherUi.results = [];
      renderWeatherResults();
      clearTimeout(weatherSearchTimer);
      weatherSearchTimer = setTimeout(() => searchWeatherCities(weatherUi.query), 360);
    });
    content?.addEventListener("click", (event) => {
      if (event.target.closest("#weather-search-toggle")) {
        const wrap = $("#weather-search");
        const input = $("#weather-city-input");
        if (!wrap) return;
        const open = !wrap.classList.contains("is-open");
        wrap.classList.toggle("is-open", open);
        if (open) setTimeout(() => input?.focus(), 80);
        return;
      }
      const result = event.target.closest("[data-weather-result]");
      if (!result) return;
      const city = weatherUi.results[Number(result.dataset.weatherResult)];
      if (!city) return;
      clearTimeout(weatherSearchTimer);
      weatherSearchToken += 1;
      state.weather.city = city;
      state.weather.data = null;
      state.weather.alerts = { date: "", rain: false, haze: false, cooling: false, warming: false };
      state.weather.updatedAt = 0;
      weatherUi.query = "";
      weatherUi.results = [];
      saveState();
      renderWeather();
      fetchWeather(true);
    });
  }

  /* ————— 首页插件 ————— */

  let statusRotateTimer = 0;

  function currentStatusWidget() {
    return state.widgets.find((widget) => widget.type === "status") || null;
  }

  function pickStatus(force = false) {
    const pool = statusCardPool();
    if (!pool.length) {
      if (state.statusState.current) {
        state.statusState = { current: "", cardId: null, updatedAt: Date.now() };
        markModule("status");
        renderHomeWidgets();
        if (currentApp === "widgets") renderWidgets();
      }
      return false;
    }
    if (!force && state.statusState.current && state.statusState.cardId
      && pool.some((card) => card.id === state.statusState.cardId)) {
      return false;
    }
    const alternatives = pool.length > 1 && state.statusState.cardId
      ? pool.filter((card) => card.id !== state.statusState.cardId)
      : pool;
    const card = pick(alternatives) || pick(pool);
    if (!card) return false;
    state.statusState = {
      current: card.text,
      cardId: card.id,
      updatedAt: Date.now()
    };
    markModule("status");
    renderHomeWidgets();
    if (currentApp === "widgets") renderWidgets();
    return true;
  }

  function startStatusRotation() {
    if (statusRotateTimer) return;
    statusRotateTimer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (!statusCardPool().length) return;
      pickStatus(true);
    }, 60000);
  }

  function statusCardRowMarkup(card) {
    return `
      <div class="status-card-row" data-status-card-row="${card.id}">
        <span class="status-card-quote">“</span>
        <span class="status-card-text">${escapeHTML(card.text)}</span>
        <button type="button" class="status-card-delete" data-status-delete="${card.id}" aria-label="删除状态字卡">${icons.trash}</button>
      </div>
    `;
  }

  function openStatusCardsSheet() {
    const group = ensureCardGroupByPurpose("status", "状态");
    const api = showSheet({
      title: "状态字卡",
      className: "modal-sheet--tall",
      body: `
        <div class="status-card-intro">这些字卡取自「字卡 · 状态」分组，会随机出现在实时状态里，每隔一分钟换一次。</div>
        <div class="status-card-list" data-status-card-list></div>
        <div class="status-card-add">
          <input class="sheet-input" id="status-card-input" type="text" maxlength="120" placeholder="写一个此刻的状态…" autocomplete="off">
          <button type="button" class="is-primary" data-status-add>添加</button>
        </div>
      `,
      onMount: (body) => {
        const input = $("#status-card-input", body);
        const list = $("[data-status-card-list]", body);
        const rows = () => state.cards.items.filter((card) => card.groupId === group.id);
        const refresh = () => {
          if (!list) return;
          list.innerHTML = rows().length
            ? rows().map(statusCardRowMarkup).join("")
            : `<div class="status-card-empty">还没有状态字卡</div>`;
        };
        const add = () => {
          const text = String(input?.value || "").trim();
          if (!text) return showToast("写一个状态吧");
          state.cards.items.push({
            id: uid("card_"),
            groupId: group.id,
            text: text.slice(0, 120),
            muted: false,
            createdAt: Date.now()
          });
          state.cards.purposeSeeded = true;
          markModule("status");
          saveState();
          pickStatus(true);
          if (input) input.value = "";
          refresh();
          if (currentApp === "library") renderLibrary();
          showToast("状态字卡已添加");
        };
        $("[data-status-add]", body)?.addEventListener("click", add);
        input?.addEventListener("keydown", (event) => {
          if (event.key === "Enter" && !event.isComposing) {
            event.preventDefault();
            add();
          }
        });
        list?.addEventListener("click", (event) => {
          const remove = event.target.closest("[data-status-delete]");
          if (!remove) return;
          state.cards.items = state.cards.items.filter((card) => card.id !== remove.dataset.statusDelete);
          if (state.statusState.cardId === remove.dataset.statusDelete) {
            state.statusState = { current: "", cardId: null, updatedAt: 0 };
          }
          markModule("status");
          saveState();
          if (!state.statusState.current) pickStatus(true);
          renderHomeWidgets();
          if (currentApp === "widgets") renderWidgets();
          if (currentApp === "library") renderLibrary();
          refresh();
          showToast("状态字卡已删除");
        });
        refresh();
        setTimeout(() => input?.focus(), 320);
      }
    });
    return api;
  }

  function createStatusWidget() {
    const existing = currentStatusWidget();
    if (existing) {
      openStatusWidgetSettings(existing);
      return;
    }
    state.widgets.push({
      id: uid("widget_"),
      type: "status",
      title: "实时状态",
      text: "",
      image: null,
      backgroundImage: null,
      glassOpacity: 0,
      frost: 18,
      x: 32,
      y: 32,
      width: 196,
      height: 100,
      radius: 22,
      createdAt: Date.now()
    });
    saveState();
    renderWidgets();
    renderHomeWidgets();
    showToast("实时状态已添加到首页");
  }

  function openStatusWidgetSettings(widget) {
    if (!widget) return;
    const draft = Object.assign({}, widget);
    const api = showSheet({
      title: "实时状态",
      className: "modal-sheet--tall",
      body: `
        <div class="status-settings-preview" data-status-settings-preview style="--status-preview-opacity:${clamp(draft.glassOpacity == null ? 0 : draft.glassOpacity, 0, 95) / 100};--status-preview-frost:${clamp(draft.frost == null ? 18 : draft.frost, 0, 30)}px">
          <span class="status-settings-preview-bg${draft.backgroundImage ? " has-image" : ""}" data-status-settings-bg style="${draft.backgroundImage ? escapeAttr(`background-image:url(${JSON.stringify(draft.backgroundImage)})`) : ""}"></span>
          <span class="status-live-dot"></span>
          <div>
            <b>${escapeHTML(state.profile.partner.name || "对方")} 此刻</b>
            <p data-status-settings-current>${escapeHTML(state.statusState.current || "还没有状态")}</p>
          </div>
        </div>
        <div class="sheet-form">
          <label class="sheet-field"><span>标题</span><input class="sheet-input" id="status-widget-title" type="text" maxlength="40" value="${escapeAttr(draft.title || "实时状态")}"></label>
          <div class="field-block">
            <div class="field-label-line"><span>插件背景</span><span>${draft.backgroundImage ? "图片" : "玻璃"}</span></div>
            <button type="button" class="upload-tile" data-status-widget-upload>
              <span class="upload-thumb${draft.backgroundImage ? " has-image" : ""}"${draft.backgroundImage ? ` style="${escapeAttr(`background-image:url(${JSON.stringify(draft.backgroundImage)})`)}"` : ""}></span>
              <span data-status-upload-label>${draft.backgroundImage ? "更换背景图片" : "选择背景图片"}</span>
              ${icons.upload}
            </button>
            ${draft.backgroundImage ? `<button type="button" class="wide-button is-danger" style="margin-top:8px;height:36px" data-status-widget-remove-bg>移除背景图片</button>` : ""}
            <div class="status-bg-hint">未设置图片时使用半透明磨砂玻璃。</div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>透明度</span><span data-status-widget-output="glassOpacity">${clamp(draft.glassOpacity == null ? 0 : draft.glassOpacity, 0, 95)}%</span></div>
            <div class="range-wrap">
              <input type="range" min="0" max="95" step="1" value="${draft.glassOpacity}" data-status-widget-range="glassOpacity" style="--range-fill:${rangeFill(draft.glassOpacity, 0, 95)}">
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>磨砂</span><span data-status-widget-output="frost">${draft.frost}px</span></div>
            <div class="range-wrap">
              <input type="range" min="0" max="30" step="1" value="${draft.frost}" data-status-widget-range="frost" style="--range-fill:${rangeFill(draft.frost, 0, 30)}">
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>宽度</span></div>
            <div class="range-wrap">
              <input type="range" min="120" max="340" step="1" value="${draft.width}" data-status-widget-range="width" style="--range-fill:${rangeFill(draft.width, 120, 340)}">
              <output data-status-widget-output="width">${draft.width}px</output>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>高度</span></div>
            <div class="range-wrap">
              <input type="range" min="80" max="200" step="1" value="${draft.height}" data-status-widget-range="height" style="--range-fill:${rangeFill(draft.height, 80, 200)}">
              <output data-status-widget-output="height">${draft.height}px</output>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>圆角</span></div>
            <div class="range-wrap">
              <input type="range" min="0" max="36" step="1" value="${draft.radius}" data-status-widget-range="radius" style="--range-fill:${rangeFill(draft.radius, 0, 36)}">
              <output data-status-widget-output="radius">${draft.radius}px</output>
            </div>
          </div>
        </div>
        <div class="status-settings-actions">
          <button type="button" data-status-manage>${icons.card}<span>状态字卡</span></button>
          <button type="button" data-status-refresh>${icons.spark}<span>换一个</span></button>
        </div>
        <div class="sheet-buttons">
          <button type="button" class="is-danger" data-status-widget-delete>删除</button>
          <button type="button" class="is-primary" data-status-widget-save>保存</button>
        </div>
      `,
      onMount: (body) => {
        const preview = $("[data-status-settings-preview]", body);
        const previewBg = $("[data-status-settings-bg]", body);
        const syncPreview = () => {
          if (preview) {
            preview.style.setProperty("--status-preview-opacity", String(clamp(draft.glassOpacity, 0, 95) / 100));
            preview.style.setProperty("--status-preview-frost", `${clamp(draft.frost, 0, 30)}px`);
          }
          if (previewBg) {
            previewBg.style.backgroundImage = draft.backgroundImage ? `url(${JSON.stringify(draft.backgroundImage)})` : "";
            previewBg.classList.toggle("has-image", !!draft.backgroundImage);
          }
          const thumb = $("[data-status-widget-upload] .upload-thumb", body);
          if (thumb) {
            thumb.style.backgroundImage = draft.backgroundImage ? `url(${JSON.stringify(draft.backgroundImage)})` : "";
            thumb.classList.toggle("has-image", !!draft.backgroundImage);
          }
          const label = $("[data-status-upload-label]", body);
          if (label) label.textContent = draft.backgroundImage ? "更换背景图片" : "选择背景图片";
        };
        $$("[data-status-widget-range]", body).forEach((range) => {
          range.addEventListener("input", () => {
            const key = range.dataset.statusWidgetRange;
            draft[key] = Number(range.value);
            wireRangeFill(range);
            const output = $(`[data-status-widget-output="${key}"]`, body);
            if (output) output.textContent = key === "frost" ? `${range.value}px` : `${range.value}%`;
            syncPreview();
          });
        });
        $("[data-status-widget-upload]", body)?.addEventListener("click", () => {
          chooseFile("image/*", async (file) => {
            try {
              const data = await imageFileToDataURL(file, 1600, 0.84);
              draft.backgroundImage = data;
              syncPreview();
              showToast("背景图片已选择，保存后生效");
            } catch (error) {
              showToast("图片读取失败");
            }
          });
        });
        $("[data-status-widget-remove-bg]", body)?.addEventListener("click", () => {
          draft.backgroundImage = null;
          syncPreview();
          showToast("背景图片已移除，保存后生效");
        });
        $("[data-status-manage]", body)?.addEventListener("click", () => {
          api.close();
          openStatusCardsSheet();
        });
        $("[data-status-refresh]", body)?.addEventListener("click", () => {
          pickStatus(true);
          const current = $("[data-status-settings-current]", body);
          if (current) current.textContent = state.statusState.current || "还没有状态";
        });
        $("[data-status-widget-save]", body)?.addEventListener("click", () => {
          widget.title = String($("#status-widget-title", body).value || "实时状态").trim().slice(0, 40) || "实时状态";
          widget.width = clamp(draft.width, 120, 340);
          widget.height = clamp(draft.height, 80, 200);
          widget.radius = clamp(draft.radius, 0, 36);
          widget.backgroundImage = draft.backgroundImage || null;
          widget.glassOpacity = clamp(draft.glassOpacity, 0, 95);
          widget.frost = clamp(draft.frost, 0, 30);
          saveState();
          api.close();
          renderWidgets();
          renderHomeWidgets();
          showToast("实时状态已更新");
        });
        $("[data-status-widget-delete]", body)?.addEventListener("click", () => {
          api.close();
          state.widgets = state.widgets.filter((item) => item.id !== widget.id);
          saveState();
          renderWidgets();
          renderHomeWidgets();
          showToast("实时状态已从首页移除");
        });
      }
    });
    return api;
  }

  /* ————— 日记 ————— */

  let notesUi = {
    editingId: null,
    draftIsNew: false,
    focusTitle: false,
    tab: "diary",
    widgetTimer: 0
  };

  function noteById(id) {
    if (!id || !state.notes || !Array.isArray(state.notes.items)) return null;
    return state.notes.items.find((note) => note.id === id) || null;
  }

  function noteClock(timestamp) {
    const date = new Date(timestamp || Date.now());
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }

  function noteListDate(timestamp) {
    const date = new Date(timestamp || Date.now());
    const now = new Date();
    const sameDay = date.getFullYear() === now.getFullYear()
      && date.getMonth() === now.getMonth()
      && date.getDate() === now.getDate();
    if (sameDay) return noteClock(timestamp);
    if (date.getFullYear() === now.getFullYear()) return `${date.getMonth() + 1}月${date.getDate()}日`;
    return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
  }

  function noteWidgetDate(timestamp) {
    const date = new Date(timestamp || Date.now());
    const now = new Date();
    const sameDay = date.getFullYear() === now.getFullYear()
      && date.getMonth() === now.getMonth()
      && date.getDate() === now.getDate();
    return sameDay ? `今天 ${noteClock(timestamp)}` : `${date.getMonth() + 1}月${date.getDate()}日`;
  }

  function sortedNotes() {
    const items = state.notes && Array.isArray(state.notes.items) ? state.notes.items : [];
    return items.slice().sort((a, b) => Number(b.pinned) - Number(a.pinned) || (b.updatedAt || 0) - (a.updatedAt || 0));
  }

  function diaryTabsMarkup() {
    return `
      <div class="shop-tabs diary-tabs">
        <button type="button" class="${notesUi.tab !== "album" ? "is-active" : ""}" data-diary-tab="diary">日记</button>
        <button type="button" class="${notesUi.tab === "album" ? "is-active" : ""}" data-diary-tab="album">相册<small>${(state.notes.album || []).length}</small></button>
      </div>
    `;
  }

  function diaryAlbumMarkup() {
    const album = (state.notes.album || []).slice().sort((a, b) => b.createdAt - a.createdAt);
    return `
      ${diaryTabsMarkup()}
      <div class="album-toolbar">
        <span>${album.length} 张照片</span>
        <button type="button" class="album-add" data-album-add>${icons.plus}<span>添加照片</span></button>
      </div>
      ${album.length ? `<div class="album-grid">${album.map((image) => `
        <div class="album-cell">
          <button type="button" class="album-open" data-album-open="${escapeAttr(image.id)}" aria-label="查看照片">
            <img src="${escapeAttr(image.src)}" alt="" loading="lazy">
          </button>
          <button type="button" class="album-remove" data-album-delete="${escapeAttr(image.id)}" aria-label="删除照片">${icons.close}</button>
        </div>
      `).join("")}</div>` : `<div class="notes-empty"><span class="notes-empty-mark">${icons.camera}</span><b>相册还是空的</b><p>把想留住的画面放进这里。</p><button type="button" class="notes-empty-add" data-album-add>${icons.plus}<span>添加照片</span></button></div>`}
    `;
  }

  function notesListMarkup() {
    if (notesUi.tab === "album") return diaryAlbumMarkup();
    const items = sortedNotes();
    const tabs = diaryTabsMarkup();
    if (!items.length) {
      return `
        ${tabs}
        <div class="notes-empty">
          <span class="notes-empty-mark">${icons.note}</span>
          <b>还没有日记</b>
          <p>把今天的心情和做过的事留在这里。</p>
          <button type="button" class="notes-empty-add" data-note-new>${icons.plus}<span>写一篇日记</span></button>
        </div>
      `;
    }
    return `
      ${tabs}
      <div class="notes-toolbar">
        <span>${items.length} 篇日记</span>
        <small>自动保存在本机</small>
      </div>
      <div class="notes-list">
        ${items.map((note) => {
          const title = String(note.title || "").trim() || "无标题日记";
          const body = String(note.body || "").replace(/\s+/g, " ").trim();
          const images = Array.isArray(note.images) ? note.images.length : 0;
          const stickers = Array.isArray(note.stickers) ? note.stickers.length : 0;
          const preview = body || (images ? "图片日记" : stickers ? "表情日记" : "空白日记");
          const mediaText = [images ? `${images} 张图片` : "", stickers ? `${stickers} 个表情` : ""].filter(Boolean).join(" · ");
          return `
            <button type="button" class="note-card${note.pinned ? " is-pinned" : ""}" data-note-open="${escapeAttr(note.id)}">
              <span class="note-card-head">
                <b>${escapeHTML(title)}</b>
                <small>${noteListDate(note.updatedAt)}</small>
              </span>
              <span class="note-card-body">${escapeHTML(preview.slice(0, 120))}</span>
              <span class="note-card-foot">
                <small>${note.pinned ? "已置顶" : (mediaText || `${String(note.body || "").length} 字`)}</small>
                ${note.pinned ? `<i class="note-pin-mark">${icons.pin}</i>` : ""}
              </span>
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderNotes() {
    const container = $("#notes-content");
    if (!container) return;
    const title = $("#notes-title");
    const newButton = $("#notes-new");
    const note = noteById(notesUi.editingId);
    if (!note) notesUi.editingId = null;
    if (note) {
      if (title) title.textContent = "编辑日记";
      if (newButton) newButton.hidden = true;
      container.classList.add("is-editor");
      const images = Array.isArray(note.images) ? note.images : [];
      const stickers = Array.isArray(note.stickers) ? note.stickers : [];
      container.innerHTML = `
        <div class="note-editor">
          <input class="note-title-input" id="note-title-input" type="text" maxlength="120" placeholder="标题" value="${escapeAttr(note.title)}" autocomplete="off">
          <textarea class="note-body-input" id="note-body-input" maxlength="8000" placeholder="今天发生了什么…" spellcheck="false">${escapeHTML(note.body)}</textarea>
          ${images.length ? `<div class="note-image-grid">${images.map((image, index) => `
            <div class="note-image-cell">
              <button type="button" class="note-image-open" data-note-image="${index}" aria-label="查看图片">
                <img src="${escapeAttr(image.src)}" alt="" loading="lazy">
              </button>
              <button type="button" class="note-image-remove" data-note-image-remove="${index}" aria-label="删除图片">${icons.close}</button>
            </div>
          `).join("")}</div>` : ""}
          ${stickers.length ? `<div class="note-sticker-grid">${stickers.map((sticker, index) => `
            <div class="note-sticker-cell">
              <button type="button" class="note-sticker-open" data-note-sticker="${index}" aria-label="查看表情">
                <img src="${escapeAttr(sticker.src)}" alt="${escapeAttr(sticker.name)}" loading="lazy">
              </button>
              <button type="button" class="note-sticker-remove" data-note-sticker-remove="${index}" aria-label="删除表情">${icons.close}</button>
            </div>
          `).join("")}</div>` : ""}
          <div class="note-editor-bar">
            <span class="note-save-state" id="note-save-state">自动保存</span>
            <div class="note-editor-actions">
              <button type="button" class="note-tool" data-note-add-image>${icons.camera}<span>图片</span></button>
              <button type="button" class="note-tool" data-note-add-sticker>${icons.spark}<span>表情</span></button>
              <button type="button" class="note-tool${note.pinned ? " is-on" : ""}" data-note-pin>${icons.pin}<span>${note.pinned ? "已置顶" : "置顶"}</span></button>
              <button type="button" class="note-tool is-danger" data-note-delete>${icons.trash}<span>删除</span></button>
            </div>
          </div>
        </div>
      `;
      if (notesUi.focusTitle) {
        notesUi.focusTitle = false;
        requestAnimationFrame(() => {
          const input = $("#note-title-input");
          input?.focus();
        });
      }
    } else {
      if (title) title.textContent = notesUi.tab === "album" ? "相册" : "日记";
      if (newButton) newButton.hidden = notesUi.tab === "album";
      container.classList.remove("is-editor");
      container.innerHTML = notesListMarkup();
    }
    if (currentApp === "notes") {
      document.title = note ? "编辑日记 · Z" : notesUi.tab === "album" ? "相册 · Z" : "日记 · Z";
    }
  }

  function refreshNotesWidget() {
    if (!state.widgets.some((widget) => widget.type === "notes")) return;
    clearTimeout(notesUi.widgetTimer);
    notesUi.widgetTimer = setTimeout(() => {
      if (state.widgets.some((widget) => widget.type === "notes")) renderHomeWidgets();
    }, 350);
  }

  function createNote() {
    const note = {
      id: uid("note_"),
      title: "",
      body: "",
      pinned: false,
      images: [],
      stickers: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      deletedAt: 0
    };
    state.notes.items.push(note);
    notesUi.editingId = note.id;
    notesUi.draftIsNew = true;
    notesUi.focusTitle = true;
    saveState();
    renderNotes();
    refreshNotesWidget();
  }

  function openNoteEditor(id) {
    if (!noteById(id)) return;
    notesUi.editingId = id;
    notesUi.draftIsNew = false;
    notesUi.focusTitle = false;
    renderNotes();
  }

  function leaveNoteEditor() {
    const note = noteById(notesUi.editingId);
    if (note && notesUi.draftIsNew && !note.title.trim() && !note.body.trim()
      && !(note.images && note.images.length) && !(note.stickers && note.stickers.length)) {
      state.notes.items = state.notes.items.filter((item) => item.id !== note.id);
      saveState();
    }
    notesUi.editingId = null;
    notesUi.draftIsNew = false;
    notesUi.focusTitle = false;
    renderNotes();
    refreshNotesWidget();
  }

  async function deleteCurrentNote() {
    const note = noteById(notesUi.editingId);
    if (!note) return;
    const ok = await confirmSheet({
      title: "删除日记",
      message: `「${note.title.trim() || "无标题日记"}」会被删除。`,
      confirmText: "删除",
      danger: true
    });
    if (!ok) return;
    state.notes.items = state.notes.items.filter((item) => item.id !== note.id);
    notesUi.editingId = null;
    notesUi.draftIsNew = false;
    saveState();
    renderNotes();
    refreshNotesWidget();
    showToast("日记已删除");
  }

  function addDiaryImage() {
    const note = noteById(notesUi.editingId);
    if (!note) return;
    if ((note.images || []).length >= 9) {
      showToast("一篇日记最多 9 张图片");
      return;
    }
    chooseFile("image/*", async (file) => {
      try {
        const image = await compressImageFile(file, 1000, 220000);
        note.images = Array.isArray(note.images) ? note.images : [];
        note.images.push({ src: image.src, width: image.width, height: image.height });
        note.updatedAt = Date.now();
        notesUi.draftIsNew = false;
        saveState();
        renderNotes();
        const saveEl = $("#note-save-state");
        if (saveEl) saveEl.textContent = `已保存 ${noteClock(note.updatedAt)}`;
        refreshNotesWidget();
        showToast("图片已添加");
      } catch (error) {
        showToast("图片读取失败");
      }
    });
  }

  function openDiaryStickerPicker() {
    const note = noteById(notesUi.editingId);
    if (!note) return;
    if ((note.stickers || []).length >= 12) {
      showToast("一篇日记最多 12 个表情");
      return;
    }
    const stickers = [
      ...BUILTIN_STICKERS.map((sticker) => ({ id: `builtin:${sticker.id}`, name: sticker.name, src: sticker.src })),
      ...state.stickers.custom.map((sticker) => ({ id: `custom:${sticker.id}`, name: sticker.name, src: sticker.src }))
    ];
    const api = showSheet({
      title: "添加表情",
      className: "modal-sheet--tall",
      body: `<div class="sticker-grid">${stickers.map((sticker) => `
        <button type="button" class="sticker-choice" data-diary-sticker="${escapeAttr(sticker.id)}" aria-label="${escapeAttr(sticker.name)}">
          <img src="${escapeAttr(sticker.src)}" alt="${escapeAttr(sticker.name)}" loading="lazy">
        </button>
      `).join("")}</div>`,
      onMount: (body) => {
        $$("[data-diary-sticker]", body).forEach((button) => {
          button.addEventListener("click", () => {
            const sticker = stickers.find((item) => item.id === button.dataset.diarySticker);
            if (!sticker) return;
            note.stickers = Array.isArray(note.stickers) ? note.stickers : [];
            note.stickers.push({ id: sticker.id, name: sticker.name, src: sticker.src });
            note.updatedAt = Date.now();
            notesUi.draftIsNew = false;
            saveState();
            api.close();
            renderNotes();
            const saveEl = $("#note-save-state");
            if (saveEl) saveEl.textContent = `已保存 ${noteClock(note.updatedAt)}`;
            refreshNotesWidget();
            showToast("表情已添加");
          });
        });
      }
    });
  }

  function addAlbumImage() {
    if ((state.notes.album || []).length >= 60) {
      showToast("相册最多保存 60 张照片");
      return;
    }
    chooseFile("image/*", async (file) => {
      try {
        const image = await compressImageFile(file, 900, 150000);
        state.notes.album = Array.isArray(state.notes.album) ? state.notes.album : [];
        state.notes.album.push({
          id: uid("album_"),
          src: image.src,
          width: image.width,
          height: image.height,
          createdAt: Date.now()
        });
        state.notes.album = state.notes.album.slice(-60);
        saveState();
        renderNotes();
        showToast("照片已存入相册");
      } catch (error) {
        showToast("图片读取失败");
      }
    });
  }

  async function deleteAlbumImage(id) {
    const image = (state.notes.album || []).find((item) => item.id === id);
    if (!image) return;
    const ok = await confirmSheet({
      title: "删除照片",
      message: "这张照片会从相册中移除。",
      confirmText: "删除",
      danger: true
    });
    if (!ok) return;
    state.notes.album = state.notes.album.filter((item) => item.id !== id);
    saveState();
    renderNotes();
    showToast("照片已删除");
  }

  function bindNotes() {
    $("#notes-back")?.addEventListener("click", () => {
      if (notesUi.editingId) {
        leaveNoteEditor();
        return;
      }
      if (notesUi.tab === "album") {
        notesUi.tab = "diary";
        renderNotes();
        return;
      }
      goBack();
    });
    $("#notes-new")?.addEventListener("click", () => {
      notesUi.tab = "diary";
      createNote();
    });
    const content = $("#notes-content");
    content?.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-diary-tab]");
      if (tab) {
        notesUi.tab = tab.dataset.diaryTab === "album" ? "album" : "diary";
        notesUi.editingId = null;
        renderNotes();
        return;
      }
      if (event.target.closest("[data-album-add]")) {
        addAlbumImage();
        return;
      }
      const albumOpen = event.target.closest("[data-album-open]");
      if (albumOpen) {
        const image = (state.notes.album || []).find((item) => item.id === albumOpen.dataset.albumOpen);
        if (image) openImagePreview(image.src);
        return;
      }
      const albumDelete = event.target.closest("[data-album-delete]");
      if (albumDelete) {
        deleteAlbumImage(albumDelete.dataset.albumDelete);
        return;
      }
      const open = event.target.closest("[data-note-open]");
      if (open) {
        notesUi.tab = "diary";
        openNoteEditor(open.dataset.noteOpen);
        return;
      }
      if (event.target.closest("[data-note-new]")) {
        notesUi.tab = "diary";
        createNote();
        return;
      }
      if (event.target.closest("[data-note-add-image]")) {
        addDiaryImage();
        return;
      }
      if (event.target.closest("[data-note-add-sticker]")) {
        openDiaryStickerPicker();
        return;
      }
      const noteImage = event.target.closest("[data-note-image]");
      if (noteImage) {
        const note = noteById(notesUi.editingId);
        const image = note && note.images && note.images[Number(noteImage.dataset.noteImage)];
        if (image) openImagePreview(image.src);
        return;
      }
      const noteImageRemove = event.target.closest("[data-note-image-remove]");
      if (noteImageRemove) {
        const note = noteById(notesUi.editingId);
        if (!note) return;
        note.images = note.images.filter((_, index) => index !== Number(noteImageRemove.dataset.noteImageRemove));
        note.updatedAt = Date.now();
        saveState();
        renderNotes();
        const saveEl = $("#note-save-state");
        if (saveEl) saveEl.textContent = `已保存 ${noteClock(note.updatedAt)}`;
        refreshNotesWidget();
        return;
      }
      const noteSticker = event.target.closest("[data-note-sticker]");
      if (noteSticker) {
        const note = noteById(notesUi.editingId);
        const sticker = note && note.stickers && note.stickers[Number(noteSticker.dataset.noteSticker)];
        if (sticker) openImagePreview(sticker.src);
        return;
      }
      const noteStickerRemove = event.target.closest("[data-note-sticker-remove]");
      if (noteStickerRemove) {
        const note = noteById(notesUi.editingId);
        if (!note) return;
        note.stickers = note.stickers.filter((_, index) => index !== Number(noteStickerRemove.dataset.noteStickerRemove));
        note.updatedAt = Date.now();
        saveState();
        renderNotes();
        const saveEl = $("#note-save-state");
        if (saveEl) saveEl.textContent = `已保存 ${noteClock(note.updatedAt)}`;
        refreshNotesWidget();
        return;
      }
      const pin = event.target.closest("[data-note-pin]");
      if (pin) {
        const note = noteById(notesUi.editingId);
        if (!note) return;
        note.pinned = !note.pinned;
        note.updatedAt = Date.now();
        saveState();
        pin.classList.toggle("is-on", note.pinned);
        const label = $("span", pin);
        if (label) label.textContent = note.pinned ? "已置顶" : "置顶";
        refreshNotesWidget();
        return;
      }
      if (event.target.closest("[data-note-delete]")) {
        deleteCurrentNote();
      }
    });
    content?.addEventListener("input", (event) => {
      const note = noteById(notesUi.editingId);
      if (!note) return;
      const isTitle = event.target.id === "note-title-input";
      const isBody = event.target.id === "note-body-input";
      if (!isTitle && !isBody) return;
      if (isTitle) note.title = event.target.value.slice(0, 120);
      else note.body = event.target.value.slice(0, 8000);
      note.updatedAt = Date.now();
      notesUi.draftIsNew = false;
      saveState();
      const saveStateEl = $("#note-save-state");
      if (saveStateEl) saveStateEl.textContent = `已保存 ${noteClock(note.updatedAt)}`;
      refreshNotesWidget();
    });
  }


  /* ————— 他的手机 ————— */

  let phoneUi = { tab: "favorites" };

  function phoneDiaryDayText(date) {
    const key = String(date || "");
    const today = dateKey(Date.now());
    const yesterday = dateKey(Date.now() - 86400000);
    if (key === today) return "今天";
    if (key === yesterday) return "昨天";
    const parts = key.split("-");
    if (parts.length === 3) return `${Number(parts[1])} 月 ${Number(parts[2])} 日`;
    return key;
  }

  function ensurePartnerDiaryEntry(date = dateKey(Date.now())) {
    if (!partnerIsVisible()) return null;
    if (!state.phone) state.phone = { favorites: [], diary: [] };
    const existing = state.phone.diary.find((entry) => entry.date === date);
    if (existing) return existing;
    const chatPool = cardsForPurpose("chat").map((card) => String(card.text || "").trim()).filter(Boolean);
    const wordCount = Math.min(chatPool.length, Math.max(5, randInt(5, 10)));
    const words = wordCount ? sample(chatPool, wordCount) : [];
    const didPool = didCardPool().map((card) => String(card.text || "").trim()).filter(Boolean);
    const did = didPool.length ? sample(didPool, Math.min(didPool.length, randInt(1, 3))) : [];
    const mood = String(state.profile.partner.mood || "").trim()
      || (moodCardPool().length ? pick(moodCardPool()).text : "平静");
    const entry = {
      id: uid("pdiary_"),
      date,
      mood: mood.slice(0, 80),
      words,
      did,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    state.phone.diary.push(entry);
    state.phone.diary = state.phone.diary.sort((a, b) => a.date.localeCompare(b.date)).slice(-365);
    saveState();
    return entry;
  }

  function phoneFavoriteGroups() {
    const map = new Map();
    (state.phone.favorites || []).forEach((favorite) => {
      const key = favorite.messageId || favorite.id;
      const current = map.get(key);
      if (!current) {
        map.set(key, Object.assign({}, favorite, {
          byUser: favorite.by === "user",
          byPartner: favorite.by === "partner",
          favoriteIds: [favorite.id]
        }));
        return;
      }
      current.byUser = current.byUser || favorite.by === "user";
      current.byPartner = current.byPartner || favorite.by === "partner";
      current.favoriteIds.push(favorite.id);
    });
    return Array.from(map.values()).sort((a, b) => b.ts - a.ts);
  }

  function phoneFavoritesMarkup() {
    const items = phoneFavoriteGroups();
    if (!items.length) {
      return `<div class="empty-state" style="min-height:220px"><p>还没有收藏的消息</p></div>`;
    }
    let lastDay = "";
    return `<div class="phone-favorite-list">${items.map((item) => {
      const key = dateKey(item.ts);
      const day = key !== lastDay ? `<div class="phone-day"><span>${dayText(item.ts)}</span></div>` : "";
      lastDay = key;
      const badges = [item.byPartner ? "他收藏" : "", item.byUser ? "我收藏" : ""].filter(Boolean).join(" · ");
      const media = item.image && item.image.src
        ? `<button type="button" class="phone-favorite-image" data-phone-image="${escapeAttr(item.id)}"><img src="${escapeAttr(item.image.src)}" alt="" loading="lazy"></button>`
        : item.sticker && item.sticker.src
          ? `<img class="phone-favorite-sticker" src="${escapeAttr(item.sticker.src)}" alt="${escapeAttr(item.sticker.name)}" loading="lazy">`
          : `<p class="phone-favorite-text">${escapeHTML(item.text || "")}</p>`;
      return `${day}
        <article class="phone-favorite-card">
          <header>
            <span>${escapeHTML(item.senderName || (item.sender === "user" ? "我" : "他"))}</span>
            <small>${escapeHTML(timeText(item.ts))}</small>
            <em>${escapeHTML(badges)}</em>
            ${item.byUser ? `<button type="button" class="phone-favorite-remove" data-phone-unfav="${escapeAttr(item.messageId)}" aria-label="取消我的收藏">${icons.close}</button>` : ""}
          </header>
          ${media}
        </article>`;
    }).join("")}</div>`;
  }

  function phoneDiaryMarkup() {
    ensurePartnerDiaryEntry();
    const entries = (state.phone.diary || []).slice().sort((a, b) => b.date.localeCompare(a.date));
    if (!entries.length) {
      return `<div class="empty-state" style="min-height:220px"><p>他还没有写下今天</p></div>`;
    }
    return `
      <p class="phone-diary-note">每天打开时，他会把当天的心情、想说的话和做过的事写在这里。</p>
      <div class="phone-diary-list">
        ${entries.map((entry) => `
          <article class="phone-diary-card">
            <header>
              <b>${escapeHTML(phoneDiaryDayText(entry.date))}</b>
              <span>心情 · ${escapeHTML(entry.mood)}</span>
            </header>
            <section>
              <h4>他想说</h4>
              ${entry.words.length ? entry.words.map((word) => `<p>${escapeHTML(word)}</p>`).join("") : `<p class="phone-diary-empty">今天没有留下想说的话。</p>`}
            </section>
            <section>
              <h4>今天做了什么</h4>
              ${entry.did.length ? `<ul>${entry.did.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}</ul>` : `<p class="phone-diary-empty">今天没有记录做过的事。</p>`}
            </section>
          </article>
        `).join("")}
      </div>
    `;
  }

  function renderPhone() {
    const container = $("#phone-content");
    if (!container) return;
    const tab = phoneUi.tab === "diary" ? "diary" : "favorites";
    const favoriteCount = phoneFavoriteGroups().length;
    container.innerHTML = `
      <div class="shop-tabs phone-tabs">
        <button type="button" class="${tab === "favorites" ? "is-active" : ""}" data-phone-tab="favorites">收藏<small>${favoriteCount}</small></button>
        <button type="button" class="${tab === "diary" ? "is-active" : ""}" data-phone-tab="diary">他的日记</button>
      </div>
      ${tab === "favorites" ? phoneFavoritesMarkup() : phoneDiaryMarkup()}
      <div class="settings-footer">Z</div>
    `;
    container.classList.remove("is-sliding");
    void container.offsetWidth;
    container.classList.add("is-sliding");
    if (currentApp === "phone") document.title = "他的手机 · Z";
  }

  function bindPhone() {
    $("#phone-content")?.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-phone-tab]");
      if (tab) {
        phoneUi.tab = tab.dataset.phoneTab === "diary" ? "diary" : "favorites";
        renderPhone();
        return;
      }
      const image = event.target.closest("[data-phone-image]");
      if (image) {
        const favorite = state.phone.favorites.find((item) => item.id === image.dataset.phoneImage);
        if (favorite && favorite.image) openImagePreview(favorite.image.src);
        return;
      }
      const remove = event.target.closest("[data-phone-unfav]");
      if (remove) {
        state.phone.favorites = state.phone.favorites.filter((item) => !(String(item.messageId) === String(remove.dataset.phoneUnfav) && item.by === "user"));
        saveState();
        renderPhone();
        showToast("已取消我的收藏");
      }
    });
  }

  /* ————— 提问与提问库 ————— */

  let questionUi = {
    tab: "compose",
    text: "",
    options: ["", ""],
    save: false,
    contact: "partner"
  };

  function questionContacts() {
    const contacts = [{
      id: "partner",
      threadId: "partner",
      memberId: null,
      name: state.profile.partner.name || "对方"
    }];
    (state.profile.group.members || []).forEach((member) => {
      if (!member || !member.id) return;
      if (contacts.some((contact) => contact.name === member.name)) return;
      contacts.push({
        id: member.id,
        threadId: member.id,
        memberId: member.id,
        name: member.name || "联系人"
      });
    });
    return contacts;
  }

  function ensureQuestionDraft() {
    if (!state.questions) state.questions = { library: [], askChance: 0.05, nextAskAt: 0 };
    if (!Array.isArray(questionUi.options) || questionUi.options.length < 2) questionUi.options = ["", ""];
    if (questionUi.options.length > 8) questionUi.options = questionUi.options.slice(0, 8);
    if (!questionContacts().some((contact) => contact.threadId === questionUi.contact)) questionUi.contact = "partner";
  }

  function saveQuestionLibrary(text, options) {
    if (!state.questions) state.questions = { library: [], askChance: 0.05, nextAskAt: 0 };
    const cleanText = String(text || "").trim().slice(0, 300);
    const cleanOptions = normalizeQuestionOptions(options);
    if (!cleanText || cleanOptions.length < 2) return false;
    const fingerprint = `${cleanText}|${cleanOptions.map((option) => option.text).join("|")}`;
    const exists = state.questions.library.some((item) => `${item.text}|${item.options.map((option) => option.text).join("|")}` === fingerprint);
    if (exists) return false;
    state.questions.library.push({
      id: uid("qbank_"),
      text: cleanText,
      options: cleanOptions,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
    state.questions.library = state.questions.library.slice(-200);
    saveState();
    return true;
  }

  function sendQuestionMessage({ text, options, contact, save = false }) {
    ensureQuestionDraft();
    const cleanText = String(text || "").trim().slice(0, 300);
    const cleanOptions = normalizeQuestionOptions(options);
    if (!cleanText) {
      showToast("先写下要问的问题");
      return null;
    }
    if (cleanOptions.length < 2) {
      showToast("至少需要两个选项");
      return null;
    }
    const target = contact || questionContacts()[0];
    const message = pushChatMessage({
      role: "user",
      type: "question",
      threadId: target.threadId || "partner",
      memberId: target.memberId || null,
      text: cleanText,
      question: {
        id: uid("question_"),
        text: cleanText,
        options: cleanOptions,
        asker: "user",
        status: "pending",
        answerAt: 0,
        answeredAt: 0
      }
    });
    message.question.answerAt = Date.now() + Math.max(1000, userReadRemaining()) + randInt(1500, 4000);
    if (save) saveQuestionLibrary(cleanText, cleanOptions);
    saveState(true);
    if (currentApp === "chat") renderChat({ scroll: true, smooth: true });
    showToast(`已发送给${target.name || "对方"}`);
    return message;
  }

  function answerIncomingQuestion(messageId, key) {
    const message = state.messages.find((item) => item.id === messageId && item.type === "question");
    if (!message || !message.question || message.question.asker !== "other" || message.question.status !== "pending") return;
    const option = message.question.options.find((item) => item.key === key);
    if (!option) return;
    message.question.status = "answered";
    message.question.answerKey = option.key;
    message.question.answerText = option.text;
    message.question.answeredAt = Date.now();
    message.updatedAt = Date.now();
    saveState(true);
    if (currentApp === "chat") renderChat({ scroll: false });
    else renderChatList();
    showToast(`已选择 ${option.key}`);
  }

  function declineIncomingQuestion(messageId) {
    const message = state.messages.find((item) => item.id === messageId && item.type === "question");
    if (!message || !message.question || message.question.asker !== "other" || message.question.status !== "pending") return;
    message.question.status = "declined";
    message.question.answerKey = null;
    message.question.answerText = "";
    message.question.answeredAt = Date.now();
    message.updatedAt = Date.now();
    saveState(true);
    if (currentApp === "chat") renderChat({ scroll: false });
    else renderChatList();
    showToast("已拒绝回答");
  }

  function processQuestionAnswers() {
    const now = Date.now();
    let changed = false;
    state.messages.forEach((message) => {
      const question = message.question;
      if (message.type !== "question" || !question || question.asker !== "user" || question.status !== "pending") return;
      if (!question.answerAt) {
        question.answerAt = now + randInt(1200, 3500);
        message.updatedAt = now;
        changed = true;
        return;
      }
      if (question.answerAt > now) return;
      if (hasUnreadUserMessages()) {
        const readChanged = markUserMessagesRead();
        if (readChanged) changed = true;
      }
      const declined = Math.random() < 0.05;
      if (declined) {
        question.status = "declined";
        question.answerKey = null;
        question.answerText = "";
      } else {
        const option = question.options[randInt(0, question.options.length - 1)];
        question.status = "answered";
        question.answerKey = option.key;
        question.answerText = option.text;
      }
      question.answeredAt = now;
      message.updatedAt = now;
      changed = true;
      pushChatMessage({
        role: "other",
        type: "text",
        threadId: message.threadId || "partner",
        memberId: message.memberId || null,
        text: declined ? "这次先不回答。" : `我选 ${question.answerKey}。`,
        notify: true
      });
    });
    if (changed) {
      saveState();
      if (currentApp === "chat") renderChat({ scroll: false });
    }
  }

  function processQuestionBankAsk() {
    if (!state.questions) state.questions = { library: [], askChance: 0.05, nextAskAt: 0 };
    if (!state.questions.library.length) return false;
    if (state.messages.some((message) => message.type === "question"
      && message.question
      && message.question.asker === "other"
      && message.question.status === "pending")) return false;
    const now = Date.now();
    if (!state.questions.nextAskAt) {
      state.questions.nextAskAt = now + randInt(10, 30) * 60000;
      saveState();
      return false;
    }
    if (now < state.questions.nextAskAt) return false;
    const chance = clamp((Number(state.questions.askChance) || 0.05) + rand(-0.03, 0.03), 0.01, 0.2);
    state.questions.askChance = chance;
    state.questions.nextAskAt = now + randInt(10, 40) * 60000;
    saveState();
    if (currentApp === "questions" && questionUi.tab === "library") renderQuestions();
    if (Math.random() >= chance) return false;
    const item = pick(state.questions.library);
    if (!item) return false;
    pushChatMessage({
      role: "other",
      type: "question",
      threadId: "partner",
      text: item.text,
      question: {
        id: uid("question_"),
        text: item.text,
        options: item.options.map((option) => ({ key: option.key, text: option.text })),
        asker: "other",
        status: "pending",
        answerAt: 0,
        answeredAt: 0
      },
      notify: true
    });
    saveState();
    return true;
  }

  function openQuestionContactSheet(item) {
    if (!item) return;
    showActions("选择联系人", questionContacts().map((contact) => ({
      label: contact.name,
      icon: icons.people,
      onClick: () => sendQuestionMessage({
        text: item.text,
        options: item.options,
        contact
      })
    })));
  }

  function renderQuestions() {
    const container = $("#questions-content");
    if (!container) return;
    ensureQuestionDraft();
    const tab = questionUi.tab === "library" ? "library" : "compose";
    const contacts = questionContacts();
    const contactsMarkup = contacts.map((contact) => `<option value="${escapeAttr(contact.threadId)}"${questionUi.contact === contact.threadId ? " selected" : ""}>${escapeHTML(contact.name)}</option>`).join("");
    const optionsMarkup = questionUi.options.map((option, index) => `
      <div class="question-option-row">
        <span class="question-option-key">${String.fromCharCode(65 + index)}</span>
        <input class="question-option-input" data-question-option="${index}" maxlength="100" value="${escapeAttr(option)}" placeholder="选项 ${String.fromCharCode(65 + index)}" autocomplete="off">
        <button type="button" class="question-option-remove" data-question-remove="${index}" aria-label="删除选项" ${questionUi.options.length <= 2 ? "disabled" : ""}>${icons.close}</button>
      </div>
    `).join("");
    const library = state.questions.library.slice().sort((a, b) => b.createdAt - a.createdAt);
    const chance = Math.round((Number(state.questions.askChance) || 0.05) * 100);
    container.innerHTML = `
      <div class="shop-tabs question-tabs">
        <button type="button" class="${tab === "compose" ? "is-active" : ""}" data-question-tab="compose">提问</button>
        <button type="button" class="${tab === "library" ? "is-active" : ""}" data-question-tab="library">提问库<small>${library.length}</small></button>
      </div>
      ${tab === "compose" ? `
        <div class="question-compose">
          <label class="question-field-label" for="question-text">问题</label>
          <textarea class="question-text-input" id="question-text" maxlength="300" placeholder="写下你想问的问题…" spellcheck="false">${escapeHTML(questionUi.text)}</textarea>
          <div class="question-field-label">选项</div>
          <div class="question-option-list">${optionsMarkup}</div>
          <button type="button" class="question-add-option" data-question-add ${questionUi.options.length >= 8 ? "disabled" : ""}>${icons.plus}<span>添加选项</span></button>
          <label class="question-select-row">
            <span>发给</span>
            <select id="question-contact" class="question-contact-select">${contactsMarkup}</select>
          </label>
          <label class="question-save-row">
            <input type="checkbox" id="question-save"${questionUi.save ? " checked" : ""}>
            <span>保存到提问库</span>
          </label>
          <button type="button" class="question-send-button" data-question-send>发送提问</button>
        </div>
      ` : `
        <p class="question-chance-line">TA 主动提问的概率约 ${chance}% · 会随时间变化</p>
        ${library.length ? `<div class="question-library-list">${library.map((item) => `
          <article class="question-library-card">
            <b>${escapeHTML(item.text)}</b>
            <div class="question-library-options">${item.options.map((option) => `<span><i>${option.key}</i>${escapeHTML(option.text)}</span>`).join("")}</div>
            <footer>
              <small>${dayText(item.createdAt)}</small>
              <div>
                <button type="button" data-question-library-send="${escapeAttr(item.id)}">发送</button>
                <button type="button" class="is-danger" data-question-library-delete="${escapeAttr(item.id)}">删除</button>
              </div>
            </footer>
          </article>
        `).join("")}</div>` : `<div class="empty-state" style="min-height:220px"><p>提问库还是空的</p></div>`}
      `}
      <div class="settings-footer">Z</div>
    `;
    container.classList.remove("is-sliding");
    void container.offsetWidth;
    container.classList.add("is-sliding");
    if (currentApp === "questions") document.title = "提问 · Z";
  }

  function bindQuestions() {
    $("#questions-content")?.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-question-tab]");
      if (tab) {
        questionUi.tab = tab.dataset.questionTab === "library" ? "library" : "compose";
        renderQuestions();
        return;
      }
      if (event.target.closest("[data-question-add]")) {
        if (questionUi.options.length >= 8) return showToast("最多 8 个选项");
        questionUi.options.push("");
        renderQuestions();
        return;
      }
      const remove = event.target.closest("[data-question-remove]");
      if (remove) {
        if (questionUi.options.length <= 2) return;
        questionUi.options.splice(Number(remove.dataset.questionRemove), 1);
        renderQuestions();
        return;
      }
      if (event.target.closest("[data-question-send]")) {
        const contact = questionContacts().find((item) => item.threadId === questionUi.contact) || questionContacts()[0];
        const message = sendQuestionMessage({
          text: questionUi.text,
          options: questionUi.options,
          contact,
          save: questionUi.save
        });
        if (!message) return;
        questionUi.text = "";
        questionUi.options = ["", ""];
        questionUi.save = false;
        renderQuestions();
        return;
      }
      const sendLibrary = event.target.closest("[data-question-library-send]");
      if (sendLibrary) {
        const item = state.questions.library.find((entry) => entry.id === sendLibrary.dataset.questionLibrarySend);
        openQuestionContactSheet(item);
        return;
      }
      const deleteLibrary = event.target.closest("[data-question-library-delete]");
      if (deleteLibrary) {
        const item = state.questions.library.find((entry) => entry.id === deleteLibrary.dataset.questionLibraryDelete);
        if (!item) return;
        confirmSheet({
          title: "删除提问",
          message: `「${item.text}」会从提问库中移除。`,
          confirmText: "删除",
          danger: true
        }).then((ok) => {
          if (!ok) return;
          state.questions.library = state.questions.library.filter((entry) => entry.id !== item.id);
          saveState();
          renderQuestions();
          showToast("已从提问库删除");
        });
      }
    });
    $("#questions-content")?.addEventListener("input", (event) => {
      if (event.target.id === "question-text") {
        questionUi.text = event.target.value.slice(0, 300);
        return;
      }
      const option = event.target.closest("[data-question-option]");
      if (option) {
        questionUi.options[Number(option.dataset.questionOption)] = event.target.value.slice(0, 100);
      }
    });
    $("#questions-content")?.addEventListener("change", (event) => {
      if (event.target.id === "question-save") questionUi.save = !!event.target.checked;
      else if (event.target.id === "question-contact") questionUi.contact = event.target.value;
    });
  }

  /* ————— 在你身边 · 感应探测 ————— */

  // 触发「他来了」的概率：0.05 = 5%，按需调整即可。
  const TRIGGER_PROBABILITY = 0.05;
  const BESIDE_EMOTIONS = [
    "强烈", "平静", "波动", "欢喜", "愤怒", "悲伤", "恐惧", "惊讶", "厌恶", "期待",
    "嫉妒", "羞耻", "焦虑", "孤独", "温暖", "失落", "懊悔", "满足", "痛苦", "兴奋",
    "疲惫", "宁静", "烦躁", "甜蜜", "苦涩", "绝望", "希望", "释然", "紧张", "麻木",
    "激动", "委屈", "骄傲", "怜悯", "贪婪", "慷慨", "忧郁", "狂喜", "空虚", "踏实",
    "震惊", "惭愧", "羡慕", "憎恨", "疼惜", "惶恐", "镇定", "浮躁", "感激", "畅快",
    "纠结", "迷茫"
  ];
  const BESIDE_CONCLUSIONS = [
    "ta在看着你",
    "ta在你卧室门口",
    "ta在你的床边",
    "ta正在浴室门口",
    "ta在厨房里",
    "ta在你的卧室里",
    "ta在浴室里",
    "ta在你的左边",
    "ta在看着你睡觉",
    "ta在看着你工作/学习",
    "ta在陪你做饭",
    "ta在陪你做家务"
  ];
  const BESIDE_DIRECTIONS = [
    "北", "东北偏北", "东北", "东北偏东", "东", "东南偏东", "东南", "东南偏南",
    "南", "西南偏南", "西南", "西南偏西", "西", "西北偏西", "西北", "西北偏北"
  ];
  const BESIDE_SCAN_MIN_ROUNDS = 2;
  const BESIDE_SCAN_MAX_ROUNDS = 10;
  const BESIDE_SCAN_ROUND_MS = 850;

  const besideUi = {
    mode: "standby",
    emotion: "平静",
    strength: 72,
    distance: 3.4,
    angle: 0,
    direction: "北",
    conclusion: "ta在看着你",
    markerX: 50,
    markerY: 50,
    rounds: 2,
    sensing: false,
    scanning: false,
    found: false,
    hint: "轻触感知，寻找靠近的信号。",
    senseTimer: 0,
    scanTimer: 0,
    pendingArrival: null,
    forcedArrival: false
  };

  function besideRandomEmotion() {
    return BESIDE_EMOTIONS[Math.floor(Math.random() * BESIDE_EMOTIONS.length)];
  }

  function besideRandomDistance() {
    return Math.round((0.1 + Math.random() * 9.9) * 10) / 10;
  }

  function besideDirectionLabel(angle) {
    const index = Math.round((((angle % 360) + 360) % 360) / 22.5) % 16;
    return BESIDE_DIRECTIONS[index];
  }

  function besideRandomize() {
    besideUi.emotion = besideRandomEmotion();
    besideUi.strength = 24 + Math.floor(Math.random() * 74);
    besideUi.distance = besideRandomDistance();
  }

  function besideDialMarkup(options = {}) {
    const alert = !!options.alert;
    const prompt = !!options.prompt;
    const signals = Array.from({ length: 7 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const radius = 13 + Math.random() * 31;
      const x = 50 + Math.cos(angle) * radius;
      const y = 50 + Math.sin(angle) * radius;
      return `<span class="beside-signal" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--delay:${(Math.random() * 4).toFixed(2)}s;--dur:${(3.8 + Math.random() * 3).toFixed(2)}s"></span>`;
    }).join("");
    return `
      <div class="beside-dial${alert ? " is-alert" : ""}${options.small ? " is-small" : ""}">
        <span class="beside-sweep"></span>
        <span class="beside-ripple r1"></span>
        <span class="beside-ripple r2"></span>
        <span class="beside-ripple r3"></span>
        <span class="beside-dial-cross"></span>
        <span class="beside-core"></span>
        ${signals}
        ${prompt ? `<span class="beside-arrival"><b>他来了</b><small>SIGNAL DETECTED</small></span>` : ""}
      </div>
    `;
  }

  function besideCompassMarkup(flush = false) {
    const ticks = Array.from({ length: 36 }, (_, index) => (
      `<i class="beside-tick${index % 9 === 0 ? " is-major" : ""}" style="--a:${index * 10}deg"></i>`
    )).join("");
    const cardinals = [["北", 0], ["东", 90], ["南", 180], ["西", 270]].map(([label, angle]) => {
      const radians = angle * Math.PI / 180;
      return `<span class="beside-cardinal" style="left:${(50 + 42 * Math.sin(radians)).toFixed(2)}%;top:${(50 - 42 * Math.cos(radians)).toFixed(2)}%">${label}</span>`;
    }).join("");
    return `
      <div class="beside-compass${flush ? " is-flush" : ""}" id="beside-compass">
        ${ticks}
        ${cardinals}
        <span class="beside-needle" id="beside-needle"></span>
        <span class="beside-compass-cap"></span>
      </div>
    `;
  }

  function besideDetectMarkup() {
    const scanning = besideUi.scanning;
    const found = besideUi.found;
    const status = scanning ? "正在扫描空间…" : found ? "信号已锁定" : "方向已锁定 · 可以开始勘测";
    return `
      <div class="beside-detect">
        <div class="beside-dial beside-merged">
          <span class="beside-sweep"></span>
          <span class="beside-ripple r1"></span>
          <span class="beside-ripple r2"></span>
          <span class="beside-ripple r3"></span>
          <span class="beside-dial-cross"></span>
          <span class="beside-survey-sweep beside-scan-sweep" style="animation-duration:${BESIDE_SCAN_ROUND_MS}ms;animation-iteration-count:${besideUi.rounds}"></span>
          ${besideCompassMarkup(true)}
          <span class="beside-marker" style="left:${besideUi.markerX.toFixed(2)}%;top:${besideUi.markerY.toFixed(2)}%">
            <i class="beside-marker-dot"></i>
            <span class="beside-marker-label">${besideUi.distance.toFixed(1)} 米</span>
          </span>
        </div>
        <div class="beside-readout is-compact">
          <div><span>情绪状态</span><b>${escapeHTML(besideUi.emotion)}</b></div>
          <div><span>信号强度</span><b>${besideUi.strength}%</b></div>
          <div><span>识别距离</span><b>${besideUi.distance.toFixed(1)} m</b></div>
        </div>
        <div class="beside-direction">
          <span>方向识别</span>
          <b>${besideUi.angle}°</b>
          <em>${besideUi.direction}</em>
        </div>
        <div class="beside-survey-status" id="beside-detect-status">${status}</div>
        <div class="beside-survey-result" id="beside-detect-result" ${found ? "" : "hidden"}>
          <b>${escapeHTML(besideUi.conclusion)}</b>
          <span>方向 ${besideUi.angle}° · ${besideUi.direction} · 识别距离 ${besideUi.distance.toFixed(1)} 米</span>
        </div>
        <div class="beside-detect-actions">
          <button type="button" class="beside-action is-strong" data-beside-start ${scanning || found ? "hidden" : ""}>开始勘测</button>
          <button type="button" class="beside-action" data-beside-return ${found ? "" : "hidden"}>返回</button>
        </div>
      </div>
    `;
  }

  function besideRender() {
    const stage = $("#beside-stage");
    if (!stage) return;
    const mode = besideUi.mode;
    const detect = mode === "detect";
    let content = "";
    if (detect) {
      content = besideDetectMarkup();
    } else {
      content = `
        <div class="beside-standby">
          ${besideDialMarkup({})}
          <div class="beside-readout">
            <div><span>情绪状态</span><b class="is-empty">---</b></div>
            <div><span>信号强度</span><b class="is-empty">---</b></div>
            <div><span>识别距离</span><b class="is-empty">---</b></div>
          </div>
          <button type="button" class="beside-action${besideUi.sensing ? " is-loading" : ""}" data-beside-sense ${besideUi.sensing ? "disabled" : ""}>
            <span class="beside-action-dot"></span>
            <span>${besideUi.sensing ? "感知中" : "感知"}</span>
          </button>
          <p class="beside-hint">${escapeHTML(besideUi.hint)}</p>
        </div>
      `;
    }
    stage.className = `beside-stage${detect ? " is-detect" : ""}${detect && besideUi.scanning ? " is-scanning" : ""}${detect && besideUi.found ? " is-found" : ""}`;
    const topLabel = detect
      ? (besideUi.scanning || besideUi.found ? "空间勘测" : "他来了")
      : "感应探测";
    const topSub = detect
      ? (besideUi.scanning ? "SCANNING" : besideUi.found ? "TARGET LOCKED" : "SIGNAL DETECTED")
      : "SENSOR / NEARBY";
    stage.innerHTML = `
      <button type="button" class="beside-exit" data-beside-exit aria-label="返回">${icons.chevron}</button>
      <button type="button" class="beside-history-btn" data-beside-history aria-label="记录">${icons.clock}<span>记录</span></button>
      <div class="beside-topline">
        <span id="beside-mode-label">${topLabel}</span>
        <small id="beside-mode-sub">${topSub}</small>
      </div>
      ${content}
    `;
    if (detect) {
      requestAnimationFrame(() => {
        const needle = $("#beside-needle");
        if (needle) needle.style.transform = `rotate(${besideUi.angle + 720}deg)`;
      });
    }
  }

  function besideSense() {
    if (besideUi.sensing || besideUi.mode !== "standby") return;
    besideUi.sensing = true;
    besideUi.hint = "正在读取周围的信号…";
    besideRender();
    clearTimeout(besideUi.senseTimer);
    besideUi.senseTimer = setTimeout(() => {
      besideUi.sensing = false;
      besideRandomize();
      const triggered = Math.random() < TRIGGER_PROBABILITY;
      if (triggered) {
        besideUi.mode = "detect";
        besideUi.scanning = false;
        besideUi.found = false;
        besideUi.angle = Math.floor(Math.random() * 360);
        besideUi.direction = besideDirectionLabel(besideUi.angle);
        besideUi.rounds = BESIDE_SCAN_MIN_ROUNDS + Math.floor(Math.random() * (BESIDE_SCAN_MAX_ROUNDS - BESIDE_SCAN_MIN_ROUNDS + 1));
        besideUi.conclusion = BESIDE_CONCLUSIONS[Math.floor(Math.random() * BESIDE_CONCLUSIONS.length)];
        // 识别距离与方向共同决定标记点在表盘上的位置。
        const radius = 8 + (besideUi.distance / 10) * 62;
        const radians = besideUi.angle * Math.PI / 180;
        besideUi.markerX = 50 + Math.sin(radians) * radius;
        besideUi.markerY = 50 - Math.cos(radians) * radius;
      } else {
        besideUi.angle = 0;
        besideUi.direction = "";
        besideUi.conclusion = "";
        besideUi.hint = "没有捕捉到明确的方向。";
      }
      recordBesideSense(triggered);
      if (triggered) {
        recordBesideArrival("app", {
          emotion: besideUi.emotion,
          strength: besideUi.strength,
          distance: besideUi.distance,
          angle: besideUi.angle,
          direction: besideUi.direction,
          conclusion: besideUi.conclusion
        });
      }
      besideRender();
    }, 900);
  }

  function besideStartSurvey() {
    if (besideUi.mode !== "detect" || besideUi.scanning || besideUi.found) return;
    const stage = $("#beside-stage");
    if (!stage) return;
    besideUi.scanning = true;
    stage.classList.add("is-scanning");
    const label = $("#beside-mode-label");
    if (label) label.textContent = "空间勘测";
    const sub = $("#beside-mode-sub");
    if (sub) sub.textContent = "SCANNING";
    const status = $("#beside-detect-status");
    if (status) status.textContent = "正在扫描空间…";
    const start = $("[data-beside-start]");
    if (start) start.hidden = true;
    const back = $("[data-beside-return]");
    if (back) back.hidden = true;
    const result = $("#beside-detect-result");
    if (result) result.hidden = true;
    clearTimeout(besideUi.scanTimer);
    besideUi.scanTimer = setTimeout(() => {
      if (!stage || besideUi.mode !== "detect") return;
      besideUi.scanning = false;
      besideUi.found = true;
      stage.classList.remove("is-scanning");
      stage.classList.add("is-found");
      if (sub) sub.textContent = "TARGET LOCKED";
      if (status) status.textContent = "信号已锁定";
      if (result) result.hidden = false;
      if (back) back.hidden = false;
    }, besideUi.rounds * BESIDE_SCAN_ROUND_MS + 220);
  }

  function besidePrepareArrival(data) {
    if (!data) {
      besideUi.pendingArrival = null;
      return;
    }
    besideUi.pendingArrival = {
      angle: Number(data.angle) || 0,
      direction: String(data.direction || ""),
      distance: Number(data.distance) || besideRandomDistance(),
      conclusion: String(data.conclusion || ""),
      emotion: String(data.emotion || ""),
      strength: Number(data.strength) || 0
    };
  }

  function besideReset() {
    clearTimeout(besideUi.senseTimer);
    clearTimeout(besideUi.scanTimer);
    besideUi.mode = "standby";
    besideUi.sensing = false;
    besideUi.scanning = false;
    besideUi.found = false;
    besideUi.pendingArrival = null;
    besideUi.forcedArrival = false;
    besideUi.hint = "轻触感知，寻找靠近的信号。";
    besideRandomize();
    besideRender();
  }

  function besideEnter() {
    clearTimeout(besideUi.senseTimer);
    clearTimeout(besideUi.scanTimer);
    const pending = besideUi.pendingArrival;
    besideUi.pendingArrival = null;
    besideUi.sensing = false;
    besideUi.scanning = false;
    besideUi.found = false;
    if (pending) {
      besideUi.mode = "detect";
      besideUi.emotion = pending.emotion || besideRandomEmotion();
      besideUi.strength = pending.strength || 24 + Math.floor(Math.random() * 74);
      besideUi.distance = pending.distance;
      besideUi.angle = pending.angle;
      besideUi.direction = pending.direction || besideDirectionLabel(pending.angle);
      besideUi.conclusion = pending.conclusion || BESIDE_CONCLUSIONS[Math.floor(Math.random() * BESIDE_CONCLUSIONS.length)];
      besideUi.rounds = BESIDE_SCAN_MIN_ROUNDS;
      const radius = 8 + (besideUi.distance / 10) * 62;
      const radians = besideUi.angle * Math.PI / 180;
      besideUi.markerX = 50 + Math.sin(radians) * radius;
      besideUi.markerY = 50 - Math.cos(radians) * radius;
      besideUi.forcedArrival = true;
      besideUi.hint = "";
      besideRender();
      return;
    }
    besideUi.mode = "standby";
    besideUi.forcedArrival = false;
    besideUi.hint = "轻触感知，寻找靠近的信号。";
    besideRandomize();
    besideRender();
  }

  function besideExit() {
    clearTimeout(besideUi.senseTimer);
    clearTimeout(besideUi.scanTimer);
    besideUi.senseTimer = 0;
    besideUi.scanTimer = 0;
    besideUi.sensing = false;
    besideUi.scanning = false;
    besideUi.found = false;
  }

  const ARRIVAL_FIRST_CHECK_MS = 20 * 1000;
  const ARRIVAL_CHECK_MS = 2 * 60 * 1000;
  let arrivalFirstTimer = 0;
  let arrivalWatcherTimer = 0;
  let arrivalPopupTimer = 0;
  let arrivalPopupData = null;

  function arrivalPopupVisible() {
    const pop = $("#arrival-pop");
    return !!pop && !pop.hidden;
  }

  function hideArrivalPopup() {
    const pop = $("#arrival-pop");
    if (!pop || pop.hidden) return;
    clearTimeout(arrivalPopupTimer);
    pop.classList.add("is-leaving");
    arrivalPopupTimer = setTimeout(() => {
      pop.hidden = true;
      pop.innerHTML = "";
      pop.classList.remove("is-leaving");
      arrivalPopupData = null;
    }, 260);
  }

  function showArrivalPopup() {
    if (state.settings.besideArrivalNotify === false) return;
    if (state.control && state.control.lockPending) return;
    const pop = $("#arrival-pop");
    if (!pop) return;
    clearTimeout(arrivalPopupTimer);
    const angle = Math.floor(Math.random() * 360);
    const direction = besideDirectionLabel(angle);
    const distance = besideRandomDistance();
    const conclusion = BESIDE_CONCLUSIONS[Math.floor(Math.random() * BESIDE_CONCLUSIONS.length)];
    const emotion = besideRandomEmotion();
    const strength = 24 + Math.floor(Math.random() * 74);
    arrivalPopupData = { angle, direction, distance, conclusion, emotion, strength };
    recordBesideArrival("global", arrivalPopupData);
    pop.hidden = false;
    pop.classList.remove("is-leaving");
    pop.innerHTML = `
      <div class="arrival-pop-card" role="dialog" aria-label="他来了">
        <span class="arrival-pop-kicker">SIGNAL DETECTED</span>
        <span class="arrival-pop-dot" aria-hidden="true"></span>
        <strong class="arrival-pop-title">他来了</strong>
        <p class="arrival-pop-text">${escapeHTML(conclusion)}</p>
        <p class="arrival-pop-meta">${angle}° · ${escapeHTML(direction)} · ${distance.toFixed(1)} 米</p>
        <div class="arrival-pop-actions">
          <button type="button" data-arrival-dismiss>知道了</button>
          <button type="button" class="is-primary" data-arrival-open>去感应</button>
        </div>
      </div>
    `;
    arrivalPopupTimer = setTimeout(hideArrivalPopup, 10000);
  }

  function maybeTriggerArrival() {
    if (document.visibilityState !== "visible") return;
    if (state.settings.besideArrivalNotify === false) return;
    if (state.control && state.control.lockPending) return;
    if (call) return;
    if (arrivalPopupVisible()) return;
    if (Math.random() >= TRIGGER_PROBABILITY) return;
    showArrivalPopup();
  }

  function startArrivalWatcher() {
    if (arrivalFirstTimer || arrivalWatcherTimer) return;
    arrivalFirstTimer = setTimeout(() => {
      arrivalFirstTimer = 0;
      maybeTriggerArrival();
    }, ARRIVAL_FIRST_CHECK_MS);
    arrivalWatcherTimer = setInterval(maybeTriggerArrival, ARRIVAL_CHECK_MS);
  }

  function bindArrivalPopup() {
    const pop = $("#arrival-pop");
    if (!pop || pop.dataset.bound === "1") return;
    pop.dataset.bound = "1";
    pop.addEventListener("click", (event) => {
      if (event.target.closest("[data-arrival-open]")) {
        const data = arrivalPopupData ? Object.assign({}, arrivalPopupData) : null;
        hideArrivalPopup();
        besidePrepareArrival(data);
        if (currentApp !== "beside") pushNav("beside");
        else besideEnter();
        return;
      }
      if (event.target.closest("[data-arrival-dismiss]") || event.target === pop) {
        hideArrivalPopup();
      }
    });
  }

  function recordBesideSense(triggered) {
    if (!state.besideLogs || typeof state.besideLogs !== "object") {
      state.besideLogs = { sense: [], arrival: [] };
    }
    if (!Array.isArray(state.besideLogs.sense)) state.besideLogs.sense = [];
    state.besideLogs.sense.unshift({
      id: uid("sense_"),
      at: Date.now(),
      emotion: besideUi.emotion,
      strength: besideUi.strength,
      distance: besideUi.distance,
      angle: triggered ? besideUi.angle : 0,
      direction: triggered ? besideUi.direction : "",
      conclusion: triggered ? besideUi.conclusion : "",
      result: triggered ? "yes" : "no",
      source: "app"
    });
    state.besideLogs.sense = state.besideLogs.sense.slice(0, 200);
    saveState();
  }

  function recordBesideArrival(source, data = {}) {
    if (!state.besideLogs || typeof state.besideLogs !== "object") {
      state.besideLogs = { sense: [], arrival: [] };
    }
    if (!Array.isArray(state.besideLogs.arrival)) state.besideLogs.arrival = [];
    state.besideLogs.arrival.unshift({
      id: uid("arrival_"),
      at: Date.now(),
      emotion: String(data.emotion || ""),
      strength: Number(data.strength) || 0,
      distance: Number(data.distance) || 0,
      angle: Number(data.angle) || 0,
      direction: String(data.direction || ""),
      conclusion: String(data.conclusion || ""),
      result: "yes",
      source: source === "global" ? "global" : "app"
    });
    state.besideLogs.arrival = state.besideLogs.arrival.slice(0, 200);
    saveState();
  }

  function openBesideHistory() {
    let activeTab = "sense";
    const api = showSheet({
      title: "记录",
      className: "modal-sheet--tall",
      body: `
        <div class="beside-history-tabs">
          <button type="button" class="is-active" data-beside-log-tab="sense">探测记录</button>
          <button type="button" data-beside-log-tab="arrival">他来了</button>
        </div>
        <div class="beside-history-list" id="beside-history-list"></div>
        <div class="beside-history-foot">
          <button type="button" class="field-action is-danger" data-beside-log-clear>清空当前记录</button>
        </div>
      `,
      onMount: (body) => {
        const render = () => {
          const list = $("#beside-history-list", body);
          if (!list) return;
          const items = state.besideLogs && Array.isArray(state.besideLogs[activeTab])
            ? state.besideLogs[activeTab]
            : [];
          list.innerHTML = items.length ? items.map((item) => {
            const time = `${dayText(item.at)} ${timeText(item.at)}`;
            if (activeTab === "arrival") {
              return `<article class="beside-history-item">
                <div class="beside-history-meta"><span>${escapeHTML(time)}</span><b>他来了</b></div>
                <p>${escapeHTML(item.conclusion || "信号已锁定")}</p>
                <small>${item.source === "global" ? "全站随机" : "应用内感知"} · ${item.angle}° · ${escapeHTML(item.direction || "未知方向")} · ${Number(item.distance || 0).toFixed(1)} 米</small>
              </article>`;
            }
            const hit = item.result === "yes";
            return `<article class="beside-history-item${hit ? " is-hit" : ""}">
              <div class="beside-history-meta"><span>${escapeHTML(time)}</span><b>${hit ? "触发" : "未触发"}</b></div>
              <p>${escapeHTML(item.emotion || "未知")} · 信号 ${Math.round(Number(item.strength) || 0)}% · ${Number(item.distance || 0).toFixed(1)} 米</p>
              <small>${item.direction ? `${item.angle}° · ${escapeHTML(item.direction)}` : "没有捕捉到明确方向"}${item.conclusion ? ` · ${escapeHTML(item.conclusion)}` : ""}</small>
            </article>`;
          }).join("") : `<div class="empty-state beside-history-empty"><p>还没有记录</p></div>`;
        };
        $$("[data-beside-log-tab]", body).forEach((button) => {
          button.addEventListener("click", () => {
            activeTab = button.dataset.besideLogTab === "arrival" ? "arrival" : "sense";
            $$("[data-beside-log-tab]", body).forEach((item) => item.classList.toggle("is-active", item === button));
            render();
          });
        });
        $("[data-beside-log-clear]", body)?.addEventListener("click", () => {
          if (state.besideLogs && Array.isArray(state.besideLogs[activeTab])) {
            state.besideLogs[activeTab] = [];
            saveState();
            render();
            showToast("记录已清空");
          }
        });
        render();
      }
    });
    return api;
  }

  function bindBeside() {
    const stage = $("#beside-stage");
    if (!stage || stage.dataset.bound === "1") return;
    stage.dataset.bound = "1";
    stage.addEventListener("click", (event) => {
      if (event.target.closest("[data-beside-history]")) {
        openBesideHistory();
        return;
      }
      if (event.target.closest("[data-beside-exit]")) {
        goBack();
        return;
      }
      if (event.target.closest("[data-beside-sense]")) {
        besideSense();
        return;
      }
      if (event.target.closest("[data-beside-start]")) {
        besideStartSurvey();
        return;
      }
      if (event.target.closest("[data-beside-return]")) {
        besideReset();
      }
    });
  }


  const CONTROL_IDLE_MS = 10 * 60 * 1000;
  const CONTROL_RECHECK_MS = 5 * 60 * 1000;
  const CONTROL_LOCK_CHANCE = 0.3;
  const SURVEILLANCE_CHECK_MS = 5 * 60 * 1000;
  const SURVEILLANCE_CHANCE = 0.3;
  const SURVEILLANCE_MIN_MS = 20000;
  const SURVEILLANCE_MAX_MS = 30000;
  const SURVEILLANCE_DELETE_CHANCE = 0.3;
  let controlWatcherTimer = 0;
  let surveillanceActive = false;
  let surveillanceEndTimer = 0;
  let surveillanceCheckTimer = 0;
  let surveillanceActionTaken = false;
  let surveillanceRolled = false;
  let controlHoldTimer = 0;
  let controlHoldRaf = 0;
  let controlHoldStart = 0;

  function controlCharacterInfo() {
    const control = state.control;
    if (!control || !state.profile) return null;
    const id = String(control.characterId || "partner");
    if (id === "partner") {
      if (!partnerIsVisible()) return null;
      return { id: "partner", threadId: "partner", isMember: false, person: state.profile.partner };
    }
    const member = memberById(id);
    if (!member) return null;
    return { id: member.id, threadId: member.id, isMember: true, person: member };
  }

  function controlEventLabel(type) {
    if (type === "surveillance_delete") return "监视删除";
    if (type === "dnd") return "专注勿打扰";
    if (type === "lock") return "强制锁屏";
    return "事件";
  }

  function controlAddEvent(type, text) {
    if (!state.control) return;
    if (!Array.isArray(state.control.events)) state.control.events = [];
    state.control.events.unshift({
      id: uid("control_"),
      at: Date.now(),
      type,
      text: String(text || "").slice(0, 300)
    });
    state.control.events = state.control.events.slice(0, 50);
  }

  function controlNoteReply(threadId) {
    const control = state.control;
    if (!control || !control.enabled) return;
    const info = controlCharacterInfo();
    if (!info || info.threadId !== threadId) return;
    control.lastReplyAt = Date.now();
    control.lastLockCheckAt = Date.now();
  }

  function removeContact(memberId, options = {}) {
    const member = memberById(memberId);
    if (!member) return null;
    state.profile.group.members = state.profile.group.members.filter((item) => item.id !== memberId);
    state.profile.group.memberIds = (state.profile.group.memberIds || []).filter((id) => id !== memberId);
    state.messages = state.messages.filter((message) => threadIdOfMessage(message) !== memberId);
    if (state.chatPins) state.chatPins = state.chatPins.filter((id) => id !== memberId);
    if (state.chatStaging) delete state.chatStaging[memberId];
    const remainingGroup = (state.profile.group.memberIds || [])
      .filter((id) => state.profile.group.members.some((item) => item.id === id));
    if (remainingGroup.length < 2) state.profile.group.enabled = false;
    if (state.control && state.control.characterId === memberId) {
      state.control.enabled = false;
      state.control.surveillanceEnabled = false;
      state.control.lockPending = false;
      state.control.lockStage = "hold";
      state.control.lockProgress = 0;
      clearControlLock();
    }
    if (activeChatThread === memberId) {
      activeChatThread = partnerIsVisible()
        ? "partner"
        : (state.profile.group.members[0] ? state.profile.group.members[0].id : "partner");
      chatView = "list";
    }
    if (chatEntryThread === memberId) chatEntryThread = null;
    if (options.source === "surveillance") {
      controlAddEvent("surveillance_delete", `删除了「${member.name}」的联系方式`);
    }
    markModule("chat");
    saveState();
    updateHomeBadge();
    renderRoles();
    if (currentApp === "chat") renderChatView();
    return member;
  }

  function renderControlLock() {
    const lockEl = $("#control-lock");
    if (!lockEl) return;
    const control = state.control;
    const info = controlCharacterInfo();
    if (!control || !control.lockPending || !info) {
      lockEl.hidden = true;
      lockEl.innerHTML = "";
      return;
    }
    if (control.lockStage === "hold" && Number(control.lockProgress) >= Number(control.lockTarget)) {
      control.lockStage = "message";
    }
    const name = info.person.name || "对方";
    const avatar = avatarMarkup(info.person, {
      className: "control-lock-avatar",
      fallback: name.slice(0, 1)
    });
    const target = Number(control.lockTarget) === 5 ? 5 : 4;
    const progress = Math.min(target, Number(control.lockProgress) || 0);
    let body = "";
    if (control.lockStage === "message") {
      body = `
        <textarea class="control-lock-input" id="control-lock-input" maxlength="300" placeholder="写一句回复…"></textarea>
        <button type="button" class="control-lock-send" data-control-send>发送并解除</button>
      `;
    } else if (control.lockStage === "dnd") {
      body = `
        <p class="control-lock-sub">设置专注勿打扰期间，不会强制锁屏；监视仍会继续。</p>
        <div class="control-lock-dnd">
          <button type="button" data-control-dnd="30">30 分钟</button>
          <button type="button" data-control-dnd="60">1 小时</button>
          <button type="button" data-control-dnd="180">3 小时</button>
          <button type="button" data-control-dnd="today">今天不再</button>
          <button type="button" class="wide ghost" data-control-dnd="none">不设置，直接返回</button>
        </div>
      `;
    } else {
      body = `
        <p class="control-lock-sub">长按按钮 3 秒，重复 ${target} 次安抚。</p>
        <button type="button" class="control-lock-hold" data-control-hold style="--hold-progress:0"><span>长按 3 秒 · 第 ${progress + 1} 次</span></button>
        <p class="control-lock-count">已安抚 ${progress} / ${target} 次</p>
      `;
    }
    lockEl.hidden = false;
    lockEl.innerHTML = `
      <div class="control-lock-card">
        ${avatar}
        <span class="control-lock-kicker">MESSAGE LOCK</span>
        <b class="control-lock-name">${escapeHTML(name)}</b>
        <p class="control-lock-question">在做什么？为什么不回我的信息？</p>
        ${body}
      </div>
    `;
  }

  function showControlLock() {
    hideArrivalPopup();
    endSurveillance();
    renderControlLock();
  }

  function stopControlHold() {
    clearTimeout(controlHoldTimer);
    cancelAnimationFrame(controlHoldRaf);
    controlHoldTimer = 0;
    controlHoldRaf = 0;
    const button = $("[data-control-hold]");
    if (button) {
      button.classList.remove("is-holding");
      button.style.setProperty("--hold-progress", "0");
    }
  }

  function completeControlHold() {
    clearTimeout(controlHoldTimer);
    cancelAnimationFrame(controlHoldRaf);
    controlHoldTimer = 0;
    controlHoldRaf = 0;
    const control = state.control;
    if (!control || !control.lockPending || control.lockStage !== "hold") return;
    const target = Number(control.lockTarget) === 5 ? 5 : 4;
    control.lockProgress = Math.min(target, (Number(control.lockProgress) || 0) + 1);
    if (control.lockProgress >= target) control.lockStage = "message";
    saveState();
    renderControlLock();
    if (navigator.vibrate) {
      try { navigator.vibrate(25); } catch (error) {}
    }
  }

  function startControlHold(button) {
    if (!state.control || state.control.lockStage !== "hold") return;
    if (controlHoldTimer) return;
    controlHoldStart = performance.now();
    button.classList.add("is-holding");
    const tick = () => {
      if (!controlHoldTimer) return;
      const progress = Math.min(1, (performance.now() - controlHoldStart) / 3000);
      button.style.setProperty("--hold-progress", progress.toFixed(3));
      if (progress < 1) controlHoldRaf = requestAnimationFrame(tick);
    };
    tick();
    controlHoldTimer = setTimeout(completeControlHold, 3000);
  }

  function sendControlLockMessage() {
    const input = $("#control-lock-input");
    const text = input ? input.value.trim() : "";
    if (!text) {
      showToast("先写一句回复");
      input?.focus();
      return;
    }
    const info = controlCharacterInfo();
    if (!info) {
      clearControlLock();
      return;
    }
    pushChatMessage({
      role: "user",
      type: "text",
      text,
      threadId: info.threadId,
      memberId: info.isMember ? info.id : null,
      read: false
    }, { autoReply: false });
    const control = state.control;
    if (control) {
      control.lockStage = "dnd";
      saveState();
      renderControlLock();
    }
  }

  function applyControlDnd(value) {
    const control = state.control;
    if (!control) return;
    const now = Date.now();
    let until = 0;
    if (value === "30") until = now + 30 * 60 * 1000;
    else if (value === "60") until = now + 60 * 60 * 1000;
    else if (value === "180") until = now + 180 * 60 * 1000;
    else if (value === "today") {
      const end = new Date();
      end.setHours(24, 0, 0, 0);
      until = end.getTime();
    }
    control.focusUntil = until;
    control.lastLockCheckAt = now;
    control.lockPending = false;
    control.lockStage = "hold";
    control.lockProgress = 0;
    control.lockTarget = 4;
    controlAddEvent("dnd", until ? `设置了专注勿打扰至 ${dayText(until)} ${timeText(until)}` : "未设置专注勿打扰");
    saveState();
    stopControlHold();
    const lockEl = $("#control-lock");
    if (lockEl) {
      lockEl.hidden = true;
      lockEl.innerHTML = "";
    }
    renderSettings();
    showToast(until ? "已开启专注勿打扰" : "已解除锁屏");
  }

  function clearControlLock() {
    const control = state.control;
    if (!control) return;
    control.lockPending = false;
    control.lockStage = "hold";
    control.lockProgress = 0;
    control.lockTarget = 4;
    saveState();
    stopControlHold();
    const lockEl = $("#control-lock");
    if (lockEl) {
      lockEl.hidden = true;
      lockEl.innerHTML = "";
    }
  }

  function restoreControlLock() {
    const control = state.control;
    if (!control || !control.lockPending) return;
    if (!control.enabled) {
      clearControlLock();
      return;
    }
    const info = controlCharacterInfo();
    if (!info) {
      clearControlLock();
      return;
    }
    if (control.lockStage === "hold" && Number(control.lockProgress) >= Number(control.lockTarget)) {
      control.lockStage = "message";
    }
    renderControlLock();
  }

  function maybeTriggerControlLock() {
    const control = state.control;
    if (!control || !control.enabled) return;
    if (document.visibilityState !== "visible") return;
    if (call) return;
    if (control.lockPending) return;
    const now = Date.now();
    if (now < Number(control.focusUntil || 0)) return;
    const info = controlCharacterInfo();
    if (!info) return;
    if (!control.lastReplyAt) {
      control.lastReplyAt = now;
      control.lastLockCheckAt = now;
      saveState();
      return;
    }
    if (now - control.lastReplyAt < CONTROL_IDLE_MS) return;
    const last = threadLastMessage(info.threadId);
    if (!last || last.role !== "other") return;
    if (now - (control.lastLockCheckAt || 0) < CONTROL_RECHECK_MS) return;
    control.lastLockCheckAt = now;
    if (Math.random() >= CONTROL_LOCK_CHANCE) {
      saveState();
      return;
    }
    control.lockPending = true;
    control.lockStage = "hold";
    control.lockProgress = 0;
    control.lockTarget = Math.random() < 0.5 ? 4 : 5;
    control.lockAt = now;
    control.lastLockAt = now;
    controlAddEvent("lock", "超过 10 分钟没有回复，强制锁屏已触发");
    saveState();
    showControlLock();
  }

  function endSurveillance() {
    surveillanceActive = false;
    surveillanceActionTaken = false;
    surveillanceRolled = false;
    clearTimeout(surveillanceEndTimer);
    clearInterval(surveillanceCheckTimer);
    surveillanceEndTimer = 0;
    surveillanceCheckTimer = 0;
    const banner = $("#surveillance-banner");
    if (banner) banner.hidden = true;
  }

  function checkSurveillanceTarget() {
    if (!surveillanceActive || surveillanceActionTaken) return;
    if (document.visibilityState !== "visible") return;
    const control = state.control;
    if (!control || !control.enabled || !control.surveillanceEnabled) {
      endSurveillance();
      return;
    }
    if (currentApp !== "chat" || chatView !== "thread") return;
    const info = controlCharacterInfo();
    if (!info) return;
    const targetId = activeChatThread;
    if (!targetId || targetId === "group" || targetId === "partner" || targetId === info.threadId) return;
    const target = memberById(targetId);
    if (!target) return;
    if (surveillanceRolled) return;
    surveillanceRolled = true;
    if (Math.random() >= SURVEILLANCE_DELETE_CHANCE) return;
    surveillanceActionTaken = true;
    const removed = removeContact(targetId, { source: "surveillance" });
    if (removed) {
      showToast(`「${removed.name}」的联系方式已被删除`);
    }
  }

  function startSurveillance() {
    if (surveillanceActive) return;
    surveillanceActive = true;
    surveillanceActionTaken = false;
    surveillanceRolled = false;
    const banner = $("#surveillance-banner");
    if (banner) banner.hidden = false;
    const duration = SURVEILLANCE_MIN_MS + Math.floor(Math.random() * (SURVEILLANCE_MAX_MS - SURVEILLANCE_MIN_MS + 1));
    clearTimeout(surveillanceEndTimer);
    clearInterval(surveillanceCheckTimer);
    surveillanceEndTimer = setTimeout(endSurveillance, duration);
    surveillanceCheckTimer = setInterval(checkSurveillanceTarget, 3000);
  }

  function maybeStartSurveillance() {
    const control = state.control;
    if (!control || !control.enabled || !control.surveillanceEnabled) return;
    if (document.visibilityState !== "visible") return;
    if (call || control.lockPending || surveillanceActive) return;
    if (!controlCharacterInfo()) return;
    const now = Date.now();
    if (now - (control.lastSurveillanceAt || 0) < SURVEILLANCE_CHECK_MS) return;
    control.lastSurveillanceAt = now;
    if (Math.random() >= SURVEILLANCE_CHANCE) {
      saveState();
      return;
    }
    saveState();
    startSurveillance();
  }

  function startControlWatcher() {
    if (controlWatcherTimer) return;
    controlWatcherTimer = setInterval(() => {
      maybeTriggerControlLock();
      maybeStartSurveillance();
      checkSurveillanceTarget();
    }, 30 * 1000);
  }

  function bindControlLock() {
    const lockEl = $("#control-lock");
    if (!lockEl || lockEl.dataset.bound === "1") return;
    lockEl.dataset.bound = "1";
    lockEl.addEventListener("pointerdown", (event) => {
      const button = event.target.closest("[data-control-hold]");
      if (!button) return;
      event.preventDefault();
      try { button.setPointerCapture(event.pointerId); } catch (error) {}
      startControlHold(button);
    });
    lockEl.addEventListener("pointerup", stopControlHold);
    lockEl.addEventListener("pointercancel", stopControlHold);
    lockEl.addEventListener("click", (event) => {
      if (event.target.closest("[data-control-send]")) {
        sendControlLockMessage();
        return;
      }
      const dnd = event.target.closest("[data-control-dnd]");
      if (dnd) applyControlDnd(dnd.dataset.controlDnd);
    });
  }

  function renderWidgets() {
    const container = $("#widget-content");
    if (!container) return;
    const partner = state.profile.partner;
    const statusWidget = currentStatusWidget();
    const statusText = state.statusState.current || (statusCardPool().length ? "等一个状态" : "先添加一张状态字卡");
    const widgets = state.widgets.slice().sort((a, b) => b.createdAt - a.createdAt);
    container.innerHTML = `
      <div class="status-live-panel">
        <div class="status-live-head">
          <span class="status-live-label"><i class="status-live-dot"></i><span>实时状态</span></span>
          <button type="button" class="status-live-link" data-status-cards>状态字卡 · ${statusCardPool().length}</button>
        </div>
        <div class="status-live-person">
          ${avatarMarkup(partner, { className: "status-live-avatar", fallback: (partner.name || "林").slice(0, 1) })}
          <span>${escapeHTML(partner.name || "对方")}<small>此刻</small></span>
        </div>
        <div class="status-live-text">${escapeHTML(statusText)}</div>
        <div class="status-live-foot">
          <span>${state.statusState.updatedAt ? `${timeText(state.statusState.updatedAt)} 更新` : "尚未抽取"}</span>
          <div class="status-live-actions">
            <button type="button" data-status-refresh>换一个</button>
            <button type="button" class="is-primary" data-status-widget>${statusWidget ? "设置" : "添加到首页"}</button>
          </div>
        </div>
      </div>
      <div class="section-heading"><span>内置插件</span></div>
      <div class="widget-manage-list">
        ${[
          { name: "电子时钟", meta: "跟随桌面翻页 · 可拖动", icon: icons.clock },
          { name: "日期", meta: "跟随桌面翻页 · 可拖动", icon: icons.card },
          { name: "天气", meta: "跟随桌面翻页 · 可拖动", icon: icons.sun }
        ].map((item) => `
          <div class="widget-manage-row">
            <span class="widget-thumb">${item.icon}</span>
            <div class="widget-manage-copy">
              <div class="widget-manage-title">${item.name}</div>
              <div class="widget-manage-meta">${item.meta}</div>
            </div>
          </div>
        `).join("")}
      </div>
      <div class="section-heading"><span>工具插件</span></div>
      <div class="widget-manage-list">
        ${[
          { type: "calendar", name: "日历插件", meta: "本月日历与今日事项", icon: icons.calendar },
          { type: "notes", name: "日记插件", meta: "显示最近一篇日记", icon: icons.note }
        ].map((item) => {
          const exists = !!widgetByType(item.type);
          return `
            <button type="button" class="widget-manage-row widget-tool-row${exists ? " is-added" : ""}" data-widget-tool="${item.type}">
              <span class="widget-thumb">${item.icon}</span>
              <span class="widget-manage-copy">
                <span class="widget-manage-title">${item.name}</span>
                <span class="widget-manage-meta">${item.meta}</span>
              </span>
              <span class="widget-tool-action">${exists ? "已添加" : "添加"}</span>
            </button>
          `;
        }).join("")}
      </div>
      <div class="section-heading"><span>首页插件</span></div>
      ${widgets.length ? `<div class="widget-manage-list">${widgets.map((widget) => {
        const isStatus = widget.type === "status";
        const isCalendar = widget.type === "calendar";
        const isNotes = widget.type === "notes";
        const isTool = isCalendar || isNotes;
        const thumbStyle = !isTool && !isStatus && widget.image ? `background-image:url(${JSON.stringify(widget.image)})` : "";
        const thumbIcon = isCalendar ? icons.calendar : isNotes ? icons.note : isStatus ? '<i class="status-live-dot"></i>' : (widget.image ? "" : icons.spark);
        const typeLabel = isStatus ? "实时状态" : isCalendar ? "日历" : isNotes ? "日记" : "自定义";
        return `
        <div class="widget-manage-row">
          <span class="widget-thumb${!isTool && !isStatus && widget.image ? " has-image" : ""}${isStatus ? " widget-thumb--status" : ""}" style="${escapeAttr(thumbStyle)}">${thumbIcon}</span>
          <div class="widget-manage-copy">
            <div class="widget-manage-title">${escapeHTML(widget.title || (isStatus ? "实时状态" : isCalendar ? "日历" : isNotes ? "日记" : "未命名插件"))}</div>
            <div class="widget-manage-meta">${typeLabel} · ${widget.width} × ${widget.height}</div>
          </div>
          <button type="button" class="round-button" data-widget-edit="${widget.id}" aria-label="编辑插件" style="width:31px;height:31px">${icons.edit}</button>
          <button type="button" class="member-delete" data-widget-delete="${widget.id}" aria-label="删除插件">${icons.trash}</button>
        </div>
      `;
      }).join("")}</div>` : `
        <div class="widget-empty-line">
          <span>还没有首页插件</span>
          <button type="button" data-widget-new>${icons.plus}<span>新建自定义插件</span></button>
        </div>
      `}
      <div class="settings-footer">实时状态每分钟重新抽取 · 首页插件可直接拖动摆放</div>
    `;
    container.classList.remove("is-sliding");
    void container.offsetWidth;
    container.classList.add("is-sliding");
  }

  function openWidgetSheet(widget = null) {
    const draft = widget ? Object.assign({}, widget) : {
      id: null,
      title: "",
      text: "",
      image: null,
      width: 230,
      height: 120,
      radius: 22
    };
    const api = showSheet({
      title: widget ? "编辑插件" : "新建插件",
      className: "modal-sheet--tall",
      body: `
        <div class="sheet-form">
          <label class="sheet-field"><span>标题</span><input class="sheet-input" id="widget-title" type="text" maxlength="80" value="${escapeAttr(draft.title)}"></label>
          <label class="sheet-field"><span>文字</span><textarea class="sheet-textarea" id="widget-text" maxlength="400" rows="3">${escapeHTML(draft.text)}</textarea></label>
          <div class="sheet-field">
            <span>图片</span>
            <button type="button" class="widget-image-picker" data-widget-image>
              <span class="widget-image-preview${draft.image ? " has-image" : ""}" data-widget-preview style="${escapeAttr(draft.image ? `background-image:url(${JSON.stringify(draft.image)})` : "")}">${draft.image ? "" : icons.camera}</span>
              <span class="widget-image-text">${draft.image ? "更换图片" : "添加图片"}</span>
              ${icons.upload}
            </button>
          </div>
          <label class="sheet-field"><span>图片链接</span><input class="sheet-input" id="widget-image-url" type="url" value="${escapeAttr(draft.image || "")}" placeholder="图片 URL" spellcheck="false"></label>
          <div class="field-block">
            <div class="field-label-line"><span>宽度</span></div>
            <div class="range-wrap">
              <input type="range" min="120" max="340" step="1" value="${draft.width}" data-widget-range="width" style="--range-fill:${rangeFill(draft.width, 120, 340)}">
              <output data-widget-output="width">${draft.width}px</output>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>高度</span></div>
            <div class="range-wrap">
              <input type="range" min="80" max="200" step="1" value="${draft.height}" data-widget-range="height" style="--range-fill:${rangeFill(draft.height, 80, 200)}">
              <output data-widget-output="height">${draft.height}px</output>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>圆角</span></div>
            <div class="range-wrap">
              <input type="range" min="0" max="36" step="1" value="${draft.radius}" data-widget-range="radius" style="--range-fill:${rangeFill(draft.radius, 0, 36)}">
              <output data-widget-output="radius">${draft.radius}px</output>
            </div>
          </div>
        </div>
        <div class="sheet-buttons">
          ${widget ? `<button type="button" class="is-danger" data-widget-delete-current>删除</button>` : `<button type="button" data-widget-cancel>取消</button>`}
          <button type="button" class="is-primary" data-widget-save>保存</button>
        </div>
      `,
      onMount: (body) => {
        const preview = $("[data-widget-preview]", body);
        const imageUrl = $("#widget-image-url", body);
        const setImage = (value) => {
          draft.image = value || null;
          if (preview) {
            preview.classList.toggle("has-image", !!draft.image);
            preview.style.backgroundImage = draft.image ? `url(${JSON.stringify(draft.image)})` : "";
            preview.innerHTML = draft.image ? "" : icons.camera;
          }
          const label = $(".widget-image-text", body);
          if (label) label.textContent = draft.image ? "更换图片" : "添加图片";
        };
        $("[data-widget-image]", body).addEventListener("click", () => {
          chooseFile("image/*", async (file) => {
            try {
              const data = await imageFileToDataURL(file, 1400, 0.86);
              setImage(data);
              if (imageUrl) imageUrl.value = "";
            } catch (error) {
              showToast("图片读取失败");
            }
          });
        });
        imageUrl?.addEventListener("change", () => setImage(imageUrl.value.trim()));
        $$("[data-widget-range]", body).forEach((range) => {
          range.addEventListener("input", () => {
            draft[range.dataset.widgetRange] = Number(range.value);
            wireRangeFill(range);
            const output = $(`[data-widget-output="${range.dataset.widgetRange}"]`, body);
            if (output) output.textContent = `${range.value}px`;
          });
        });
        $("[data-widget-cancel]", body)?.addEventListener("click", () => api.close());
        $("[data-widget-delete-current]", body)?.addEventListener("click", async () => {
          api.close();
          const ok = await confirmSheet({ title: "删除插件", message: "这个插件会从首页移除。", confirmText: "删除", danger: true });
          if (!ok) return;
          state.widgets = state.widgets.filter((item) => item.id !== widget.id);
          saveState();
          renderWidgets();
          renderHomeWidgets();
          showToast("插件已删除");
        });
        $("[data-widget-save]", body).addEventListener("click", () => {
          const title = $("#widget-title", body).value.trim();
          const text = $("#widget-text", body).value.trim();
          if (!title && !text && !draft.image) {
            showToast("写点什么吧");
            return;
          }
          const item = {
            id: draft.id || uid("widget_"),
            type: ["status", "music", "calendar", "notes"].includes(draft.type) ? draft.type : "custom",
            title,
            text,
            image: draft.image || null,
            backgroundImage: draft.backgroundImage || null,
            glassOpacity: clamp(draft.glassOpacity == null ? 0 : draft.glassOpacity, 0, 95),
            frost: clamp(draft.frost == null ? 18 : draft.frost, 0, 30),
            x: clamp(draft.x == null ? 8 : draft.x, 0, 100),
            y: clamp(draft.y == null ? 53 : draft.y, 0, 100),
            width: clamp(draft.width, 120, 340),
            height: clamp(draft.height, 80, 200),
            radius: clamp(draft.radius, 0, 36),
            page: clamp(draft.page == null ? 0 : draft.page, 0, 3),
            createdAt: draft.createdAt || Date.now()
          };
          const index = state.widgets.findIndex((entry) => entry.id === item.id);
          if (index >= 0) state.widgets[index] = item;
          else state.widgets.push(item);
          saveState();
          api.close();
          renderWidgets();
          renderHomeWidgets();
          showToast("插件已保存");
        });
      }
    });
  }

  function bindWidgets() {
    $("#widget-add")?.addEventListener("click", () => openWidgetSheet());
    const content = $("#widget-content");
    content?.addEventListener("click", async (event) => {
      const toolWidget = event.target.closest("[data-widget-tool]");
      if (toolWidget) {
        if (toolWidget.dataset.widgetTool === "calendar") addCalendarWidget();
        else if (toolWidget.dataset.widgetTool === "notes") addNotesWidget();
        return;
      }
      if (event.target.closest("[data-widget-new]")) {
        openWidgetSheet();
        return;
      }
      if (event.target.closest("[data-status-cards]")) {
        openStatusCardsSheet();
        return;
      }
      if (event.target.closest("[data-status-refresh]")) {
        pickStatus(true);
        showToast("状态已更新");
        return;
      }
      if (event.target.closest("[data-status-widget]")) {
        const widget = currentStatusWidget();
        if (widget) openStatusWidgetSettings(widget);
        else createStatusWidget();
        return;
      }
      const edit = event.target.closest("[data-widget-edit]");
      if (edit) {
        const widget = state.widgets.find((item) => item.id === edit.dataset.widgetEdit);
        if (!widget) return;
        if (widget.type === "status") openStatusWidgetSettings(widget);
        else openWidgetSheet(widget);
        return;
      }
      const remove = event.target.closest("[data-widget-delete]");
      if (remove) {
        const widget = state.widgets.find((item) => item.id === remove.dataset.widgetDelete);
        if (!widget) return;
        const ok = await confirmSheet({ title: "删除插件", message: "这个插件会从首页移除。", confirmText: "删除", danger: true });
        if (!ok) return;
        state.widgets = state.widgets.filter((item) => item.id !== widget.id);
        saveState();
        renderWidgets();
        renderHomeWidgets();
        showToast("插件已删除");
      }
    });
  }

  /* ————— 设置 ————— */

  const SETTING_TITLES = {
    chat: "聊天设置",
    appearance: "外观与字体",
    immersion: "沉浸",
    bootlock: "开机锁",
    sound: "通知",
    data: "数据与备份",
    call: "通话设置",
    control: "角色控制"
  };

  const THEME_LABELS = { auto: "跟随系统", light: "晨光", dark: "深空" };

  /* ————— 音乐 ————— */

  let musicAudio = null;
  let musicCapsulePos = null;
  let musicCapsuleDismissed = false;

  function currentMusicTrack() {
    return state.music.tracks.find((track) => track.id === state.music.currentId) || null;
  }

  function musicIsPlaying() {
    return !!(musicAudio && state.music.currentId && !musicAudio.paused && !musicAudio.ended);
  }

  function ensureMusicAudio() {
    if (musicAudio) return musicAudio;
    musicAudio = new Audio();
    musicAudio.volume = clamp(state.music.volume == null ? 0.8 : state.music.volume, 0, 1);
    musicAudio.addEventListener("timeupdate", updateMusicProgress);
    musicAudio.addEventListener("play", syncMusicUi);
    musicAudio.addEventListener("pause", syncMusicUi);
    musicAudio.addEventListener("ended", () => {
      const track = currentMusicTrack();
      const index = state.music.tracks.findIndex((item) => item.id === (track && track.id));
      if (index >= 0 && state.music.tracks.length > 1) playMusicTrack(state.music.tracks[(index + 1) % state.music.tracks.length].id);
      else {
        state.music.playing = false;
        saveState();
        syncMusicUi();
      }
    });
    return musicAudio;
  }

  function playMusicTrack(id) {
    const track = state.music.tracks.find((item) => item.id === id);
    if (!track) return;
    const audio = ensureMusicAudio();
    if (audio.dataset.trackId !== id) {
      audio.dataset.trackId = id;
      audio.src = track.src;
    }
    state.music.currentId = id;
    state.music.playing = true;
    musicCapsuleDismissed = false;
    saveState();
    audio.play().catch(() => {
      state.music.playing = false;
      saveState();
      syncMusicUi();
      showToast("无法播放这段音乐");
    });
    if (currentApp === "music") renderMusic();
    syncMusicUi();
  }

  function toggleMusicPlayback() {
    if (!state.music.tracks.length) {
      showToast("还没有导入音乐");
      return;
    }
    if (!state.music.currentId) {
      playMusicTrack(state.music.tracks[0].id);
      return;
    }
    const audio = ensureMusicAudio();
    if (!audio.src) {
      playMusicTrack(state.music.currentId);
      return;
    }
    if (audio.paused) {
      musicCapsuleDismissed = false;
      audio.play().catch(() => showToast("无法播放这段音乐"));
      state.music.playing = true;
    } else {
      audio.pause();
      state.music.playing = false;
    }
    saveState();
    syncMusicUi();
    if (currentApp === "music") renderMusic();
  }

  function nextMusicTrack(delta) {
    if (!state.music.tracks.length) return;
    const index = state.music.tracks.findIndex((track) => track.id === state.music.currentId);
    const next = (index + delta + state.music.tracks.length) % state.music.tracks.length;
    playMusicTrack(state.music.tracks[next].id);
  }

  function musicTimeText(seconds) {
    const value = Math.max(0, Math.floor(Number(seconds) || 0));
    return `${Math.floor(value / 60)}:${pad2(value % 60)}`;
  }

  function updateMusicProgress() {
    if (!musicAudio) return;
    const duration = Number.isFinite(musicAudio.duration) ? musicAudio.duration : 0;
    const current = Number(musicAudio.currentTime) || 0;
    const ratio = duration ? clamp(current / duration, 0, 1) : 0;
    const bar = $("#music-progress-fill");
    if (bar) bar.style.width = `${ratio * 100}%`;
    const time = $("#music-progress-time");
    if (time) time.textContent = `${musicTimeText(current)} / ${musicTimeText(duration)}`;
    const range = $("#music-progress");
    if (range && duration) {
      range.max = String(Math.round(duration));
      if (document.activeElement !== range) range.value = String(Math.round(current));
    }
  }

  function syncMusicUi() {
    const track = currentMusicTrack();
    const playing = musicIsPlaying();
    const cap = $("#music-capsule");
    if (cap) {
      cap.hidden = !track || currentApp === "music" || musicCapsuleDismissed;
      const title = $("#music-capsule-title");
      if (title) title.textContent = track ? track.name : "未播放";
      const toggle = $("#music-capsule-toggle");
      if (toggle) toggle.innerHTML = playing ? icons.pause : icons.play;
      const disc = $(".music-disc", cap);
      if (disc) disc.classList.toggle("is-spinning", playing);
      if (!cap.hidden) {
        if (!musicCapsulePos) requestAnimationFrame(placeMusicCapsule);
        else setMusicCapsulePosition(musicCapsulePos.x, musicCapsulePos.y);
      }
    }
    $$("[data-music-widget-toggle]").forEach((button) => {
      button.innerHTML = playing ? icons.pause : icons.play;
      button.setAttribute("aria-label", playing ? "暂停" : "播放");
    });
    $$(".home-widget--music .music-widget-disc").forEach((disc) => disc.classList.toggle("is-spinning", playing));
    $$(".home-widget--music .music-widget-copy b").forEach((title) => {
      if (track) title.textContent = track.name;
    });
    const playButton = $("#music-play-toggle");
    if (playButton) playButton.innerHTML = playing ? icons.pause : icons.play;
    const disc = $("#music-now-disc");
    if (disc) disc.classList.toggle("is-spinning", playing);
  }

  function placeMusicCapsule() {
    const phone = $("#phone");
    const cap = $("#music-capsule");
    if (!phone || !cap) return;
    if (!musicCapsulePos) {
      musicCapsulePos = {
        x: Math.max(10, phone.clientWidth - cap.offsetWidth - 14),
        y: 78
      };
    }
    setMusicCapsulePosition(musicCapsulePos.x, musicCapsulePos.y);
  }

  function setMusicCapsulePosition(x, y) {
    const phone = $("#phone");
    const cap = $("#music-capsule");
    if (!phone || !cap) return;
    const maxX = Math.max(8, phone.clientWidth - cap.offsetWidth - 8);
    const maxY = Math.max(8, phone.clientHeight - cap.offsetHeight - 8);
    musicCapsulePos = { x: clamp(x, 8, maxX), y: clamp(y, 8, maxY) };
    cap.style.left = `${musicCapsulePos.x}px`;
    cap.style.top = `${musicCapsulePos.y}px`;
    cap.style.right = "auto";
  }

  function renderMusic() {
    const container = $("#music-content");
    if (!container) return;
    const track = currentMusicTrack();
    const playing = musicIsPlaying();
    const tracks = state.music.tracks.slice().reverse();
    container.innerHTML = `
      <div class="music-now">
        <span class="music-disc music-disc--lg${playing ? " is-spinning" : ""}" id="music-now-disc" aria-hidden="true"><i></i></span>
        <div class="music-now-copy">
          <b>${escapeHTML(track ? track.name : "还没有选择音乐")}</b>
          <small>${state.music.tracks.length} 首 · Z MUSIC</small>
        </div>
        <div class="music-progress">
          <div class="music-progress-track"><i id="music-progress-fill"></i></div>
          <span id="music-progress-time">0:00 / 0:00</span>
          <input id="music-progress" type="range" min="0" max="100" value="0" aria-label="播放进度">
        </div>
        <div class="music-controls">
          <button type="button" data-music-prev aria-label="上一首">${icons.chevron}</button>
          <button type="button" class="music-play" id="music-play-toggle" data-music-toggle aria-label="播放或暂停">${playing ? icons.pause : icons.play}</button>
          <button type="button" data-music-next aria-label="下一首" class="music-next">${icons.chevronRight}</button>
        </div>
        <button type="button" class="music-widget-add" data-music-widget-add>${icons.plus}<span>添加到首页插件</span></button>
      </div>
      <div class="music-list">
        ${tracks.length ? tracks.map((item) => `
          <div class="music-row${item.id === state.music.currentId ? " is-active" : ""}">
            <button type="button" class="music-row-main" data-music-play="${item.id}">
              <span class="music-row-icon">${item.id === state.music.currentId && playing ? icons.pause : icons.play}</span>
              <span class="music-row-copy"><b>${escapeHTML(item.name)}</b><small>${item.id === state.music.currentId ? "正在播放" : "点击播放"}</small></span>
            </button>
            <button type="button" class="music-row-delete" data-music-delete="${item.id}" aria-label="删除音乐">${icons.trash}</button>
          </div>
        `).join("") : `<div class="music-empty">还没有音乐，点击右上角 ＋ 导入音频文件</div>`}
      </div>
    `;
    updateMusicProgress();
    syncMusicUi();
  }

  function importMusicFiles() {
    chooseFiles("audio/*", async (files) => {
      let added = 0;
      for (const file of files) {
        if (file.size > 12 * 1024 * 1024) {
          showToast(`${file.name} 过大，已跳过`);
          continue;
        }
        try {
          const src = await readFileAsDataURL(file);
          state.music.tracks.push({
            id: uid("track_"),
            name: file.name.replace(/\.[^.]+$/, "").slice(0, 80) || "未命名音乐",
            src,
            createdAt: Date.now()
          });
          added += 1;
        } catch (error) {
          showToast("音乐读取失败");
        }
      }
      state.music.tracks = state.music.tracks.slice(-30);
      if (!state.music.currentId && state.music.tracks.length) state.music.currentId = state.music.tracks[0].id;
      saveState();
      renderMusic();
      showToast(added ? `已导入 ${added} 首音乐` : "没有导入音乐");
    });
  }

  function widgetByType(type) {
    return state.widgets.find((widget) => widget.type === type) || null;
  }

  function addCalendarWidget() {
    const existing = widgetByType("calendar");
    if (existing) {
      openWidgetPageSheet(existing);
      return;
    }
    state.widgets.push({
      id: uid("widget_"),
      type: "calendar",
      title: "日历",
      text: "",
      image: null,
      backgroundImage: null,
      glassOpacity: 0,
      frost: 18,
      x: 4,
      y: 38,
      width: 190,
      height: 160,
      radius: 22,
      page: 0,
      createdAt: Date.now()
    });
    saveState();
    renderHomeWidgets();
    setupHomePager();
    renderWidgets();
    showToast("日历插件已添加到首页");
  }

  function addNotesWidget() {
    const existing = widgetByType("notes");
    if (existing) {
      openWidgetPageSheet(existing);
      return;
    }
    state.widgets.push({
      id: uid("widget_"),
      type: "notes",
      title: "日记",
      text: "",
      image: null,
      backgroundImage: null,
      glassOpacity: 0,
      frost: 18,
      x: 53,
      y: 38,
      width: 180,
      height: 100,
      radius: 20,
      page: 0,
      createdAt: Date.now()
    });
    saveState();
    renderHomeWidgets();
    setupHomePager();
    renderWidgets();
    showToast("日记插件已添加到首页");
  }

  function addMusicWidget() {
    const existing = state.widgets.find((widget) => widget.type === "music");
    if (existing) {
      openWidgetPageSheet(existing);
      return;
    }
    state.widgets.push({
      id: uid("widget_"),
      type: "music",
      title: "音乐",
      text: "",
      image: null,
      backgroundImage: null,
      glassOpacity: 0,
      frost: 18,
      x: 52,
      y: 62,
      width: 215,
      height: 86,
      radius: 18,
      page: 0,
      createdAt: Date.now()
    });
    saveState();
    renderHomeWidgets();
    setupHomePager();
    renderWidgets();
    showToast("音乐插件已添加到首页");
  }

  function bindMusic() {
    $("#music-import")?.addEventListener("click", importMusicFiles);
    $("#music-content")?.addEventListener("click", (event) => {
      if (event.target.closest("[data-music-toggle]")) {
        toggleMusicPlayback();
        return;
      }
      if (event.target.closest("[data-music-prev]")) {
        nextMusicTrack(-1);
        return;
      }
      if (event.target.closest("[data-music-next]")) {
        nextMusicTrack(1);
        return;
      }
      const play = event.target.closest("[data-music-play]");
      if (play) {
        if (state.music.currentId === play.dataset.musicPlay && musicIsPlaying()) toggleMusicPlayback();
        else playMusicTrack(play.dataset.musicPlay);
        return;
      }
      const remove = event.target.closest("[data-music-delete]");
      if (remove) {
        if (state.music.currentId === remove.dataset.musicDelete) {
          if (musicAudio) {
            musicAudio.pause();
            musicAudio.removeAttribute("src");
            musicAudio.dataset.trackId = "";
          }
          state.music.currentId = null;
          state.music.playing = false;
        }
        state.music.tracks = state.music.tracks.filter((track) => track.id !== remove.dataset.musicDelete);
        if (!state.music.currentId && state.music.tracks.length) state.music.currentId = state.music.tracks[0].id;
        saveState();
        renderMusic();
        showToast("音乐已删除");
        return;
      }
      if (event.target.closest("[data-music-widget-add]")) addMusicWidget();
    });
    $("#music-content")?.addEventListener("input", (event) => {
      if (event.target.id !== "music-progress") return;
      const audio = ensureMusicAudio();
      const value = Number(event.target.value);
      if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = clamp(value, 0, audio.duration);
    });
    $("#music-capsule-toggle")?.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleMusicPlayback();
    });
    $("#music-capsule-close")?.addEventListener("click", (event) => {
      event.stopPropagation();
      musicCapsuleDismissed = true;
      syncMusicUi();
    });
    $("#music-capsule [data-music-open]")?.addEventListener("click", () => {
      pushNav("music");
    });
    const cap = $("#music-capsule");
    let drag = null;
    cap?.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button") && !event.target.closest("[data-music-open]")) return;
      drag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY };
      const rect = cap.getBoundingClientRect();
      drag.baseX = rect.left;
      drag.baseY = rect.top;
      try { cap.setPointerCapture(event.pointerId); } catch (error) {}
    });
    cap?.addEventListener("pointermove", (event) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const phone = $("#phone");
      if (!phone) return;
      const base = phone.getBoundingClientRect();
      setMusicCapsulePosition(drag.baseX + event.clientX - drag.startX - base.left, drag.baseY + event.clientY - drag.startY - base.top);
    });
    cap?.addEventListener("pointerup", () => { drag = null; });
    cap?.addEventListener("pointercancel", () => { drag = null; });
    syncMusicUi();
  }



  let shopUi = { tab: "store", category: "all" };
  let warehouseUi = { tab: "mine" };

  function shopCartCount() {
    return (state.shop.cart || []).reduce((sum, entry) => sum + (Number(entry.qty) || 1), 0);
  }

  function shopCartEntries() {
    return (state.shop.cart || [])
      .map((entry) => ({ ...entry, item: shopItemById(entry.itemId) }))
      .filter((entry) => entry.item);
  }

  function shopCartTotal() {
    return shopCartEntries().reduce((sum, entry) => sum + entry.item.priceCents * (Number(entry.qty) || 1), 0);
  }

  function shopWishlist(target) {
    if (!state.shop.wishlist[target]) state.shop.wishlist[target] = [];
    return state.shop.wishlist[target];
  }

  function shopToggleWishlist(target, itemId) {
    const list = shopWishlist(target);
    const index = list.indexOf(itemId);
    if (index >= 0) list.splice(index, 1);
    else list.unshift(itemId);
    state.shop.wishlist[target] = list.slice(0, 30);
    saveState();
    renderShop();
    showToast(index >= 0 ? "已从心愿单移除" : "已加入心愿单");
  }

  function openShopWishChoice(item) {
    if (!item) return;
    showActions(item.name, [
      {
        label: shopWishlist("user").includes(item.id) ? "从我的心愿移除" : "加入我的心愿",
        icon: icons.card,
        onClick: () => shopToggleWishlist("user", item.id)
      },
      {
        label: shopWishlist("partner").includes(item.id) ? `从${state.profile.partner.name || "对方"}的心愿移除` : `加入${state.profile.partner.name || "对方"}的心愿`,
        icon: icons.people,
        onClick: () => shopToggleWishlist("partner", item.id)
      }
    ]);
  }

  function shopProductMarkup(item) {
    return `
      <article class="shop-product">
        <span class="shop-product-icon">${item.icon}</span>
        <b>${escapeHTML(item.name)}</b>
        <span class="shop-product-price">${moneyText(item.priceCents)}</span>
        <div class="shop-product-actions">
          <button type="button" data-shop-add="${item.id}">＋ 购物车</button>
          <button type="button" class="shop-wish-btn${shopWishlist("user").includes(item.id) ? " is-active" : ""}" data-shop-wish="${item.id}" aria-label="心愿单">♡</button>
        </div>
      </article>
    `;
  }

  function shopOrderStatusText(order) {
    if (order.status === "cancelled") return "已取消";
    if (order.status === "delivered") return "已送达";
    const diff = order.deliverAt - Date.now();
    if (diff <= 0) return "待签收";
    const minutes = Math.ceil(diff / 60000);
    return minutes >= 60 ? `${Math.ceil(minutes / 60)} 小时后送达` : `${minutes} 分钟后送达`;
  }

  function shopOrderPaymentText(order) {
    if (order.payment === "proxy-partner") return "对方代付";
    if (order.payment === "proxy-user") return "你代付";
    return "余额支付";
  }

  function renderShop() {
    const container = $("#shop-content");
    if (!container) return;
    const balance = walletBalanceCents();
    const partnerName = state.profile.partner.name || "对方";
    const cartCount = shopCartCount();
    const badge = $("#shop-cart-count");
    if (badge) {
      badge.hidden = !cartCount;
      badge.textContent = cartCount > 99 ? "99+" : String(cartCount);
    }
    const tabs = [
      ["store", "商城"],
      ["wish", "心愿单"],
      ["orders", "订单"]
    ];
    const products = SHOP_ITEMS.filter((item) => shopUi.category === "all" || item.category === shopUi.category);
    const cartEntries = shopCartEntries();
    const wishRows = (target) => shopWishlist(target)
      .map((id) => shopItemById(id))
      .filter(Boolean)
      .map((item) => `
        <div class="shop-wish-row">
          <span class="shop-wish-icon">${item.icon}</span>
          <span class="shop-wish-copy"><b>${escapeHTML(item.name)}</b><small>${moneyText(item.priceCents)}</small></span>
          <button type="button" class="shop-wish-buy" data-shop-wish-buy="${item.id}" data-target="${target}">${target === "user" ? "为自己买" : "为 TA 买"}</button>
          <button type="button" class="shop-wish-remove" data-shop-wish-remove="${item.id}" data-target="${target}" aria-label="移除">${icons.close}</button>
        </div>
      `).join("");
    container.innerHTML = `
      <div class="shop-balance-card">
        <span>可用余额</span>
        <b>${moneyText(balance)}</b>
        <small>${cartEntries.length ? `购物车 ${cartCount} 件 · ${moneyText(shopCartTotal())}` : "挑一份礼物，送给在意的人"}</small>
      </div>
      <div class="shop-tabs">
        ${tabs.map(([id, label]) => `<button type="button" class="${shopUi.tab === id ? "is-active" : ""}" data-shop-tab="${id}">${label}</button>`).join("")}
      </div>
      ${shopUi.tab === "store" ? `
        <div class="shop-categories">
          <button type="button" class="shop-category${shopUi.category === "all" ? " is-active" : ""}" data-shop-category="all">全部</button>
          ${SHOP_CATEGORIES.map((category) => `<button type="button" class="shop-category${shopUi.category === category.id ? " is-active" : ""}" data-shop-category="${category.id}"><span>${category.icon}</span>${category.label}</button>`).join("")}
        </div>
        <div class="shop-grid">${products.map(shopProductMarkup).join("")}</div>
      ` : ""}
      ${shopUi.tab === "wish" ? `
        <div class="shop-wish-section">
          <div class="shop-section-title"><span>我的心愿</span><small>${shopWishlist("user").length} 件</small></div>
          ${wishRows("user") || `<div class="shop-wish-empty">还没有心愿，去商城点 ♡ 添加</div>`}
        </div>
        <div class="shop-wish-section">
          <div class="shop-section-title"><span>${escapeHTML(partnerName)} 的心愿</span><small>${shopWishlist("partner").length} 件</small></div>
          ${wishRows("partner") || `<div class="shop-wish-empty">TA 还没有公开心愿</div>`}
        </div>
      ` : ""}
      ${shopUi.tab === "orders" ? `
        <div class="shop-order-list">
          ${state.shop.orders.length ? state.shop.orders.slice().reverse().map((order) => `
            <div class="shop-order-row">
              <span class="shop-order-icons">${order.items.map((item) => item.icon || "🎁").join(" ")}</span>
              <span class="shop-order-copy">
                <b>${order.items.map((item) => `${escapeHTML(item.name)}${Number(item.qty) > 1 ? ` ×${Number(item.qty)}` : ""}`).join("、")}</b>
                <small>${order.recipient === "partner" ? `送给 ${escapeHTML(partnerName)}` : "买给自己"} · ${shopOrderPaymentText(order)} · ${shopOrderStatusText(order)}</small>
              </span>
              <span class="shop-order-total">${moneyText(order.totalCents)}</span>
            </div>
          `).join("") : `<div class="shop-wish-empty">还没有订单</div>`}
        </div>
      ` : ""}
      <div class="shop-footnote">购物会从余额扣除 · 送给角色会出现在对话中</div>
    `;
    container.classList.remove("is-sliding");
    void container.offsetWidth;
    container.classList.add("is-sliding");
  }

  function shopDeliveryAt(value) {
    const now = new Date();
    if (value === "30") return Date.now() + 30 * 60000;
    if (value === "60") return Date.now() + 60 * 60000;
    if (value === "tonight") {
      const date = new Date(now);
      date.setHours(20, 0, 0, 0);
      if (date.getTime() <= Date.now()) date.setDate(date.getDate() + 1);
      return date.getTime();
    }
    if (value === "tomorrow") {
      const date = new Date(now);
      date.setDate(date.getDate() + 1);
      date.setHours(10, 0, 0, 0);
      return date.getTime();
    }
    return Date.now() + 60 * 1000;
  }

  function openShopPaymentFailure(shortfall) {
    showSheet({
      title: "支付失败",
      body: `<p class="sheet-message">余额不足，无法完成购买。还差 ${moneyText(shortfall)}。</p><div class="sheet-buttons"><button type="button" class="is-primary" data-pay-close>知道了</button></div>`,
      onMount: (body) => $("[data-pay-close]", body).addEventListener("click", closeSheet)
    });
  }

  function shopCartItemSnapshot(entries) {
    return entries.map((entry) => ({
      id: entry.item.id,
      name: entry.item.name,
      icon: entry.item.icon,
      priceCents: entry.item.priceCents,
      qty: clamp(Number(entry.qty) || 1, 1, 99)
    }));
  }

  function createShopOrder({ items, recipient, deliverAt, payment, totalCents }) {
    const order = {
      id: uid("order_"),
      items: (Array.isArray(items) ? items : []).map((item) => ({
        id: item.id,
        name: item.name,
        icon: item.icon,
        priceCents: Math.max(0, Number(item.priceCents) || 0),
        qty: clamp(Number(item.qty) || 1, 1, 99)
      })),
      recipient: recipient === "partner" ? "partner" : "user",
      deliverAt: Number(deliverAt) || Date.now() + 60000,
      createdAt: Date.now(),
      status: "pending",
      payment: ["balance", "proxy-partner", "proxy-user"].includes(payment) ? payment : "balance",
      totalCents: Math.max(0, Math.round(Number(totalCents) || 0))
    };
    state.shop.orders.push(order);
    state.shop.orders = state.shop.orders.slice(-200);
    return order;
  }

  function createGiftOrderMessage(order) {
    if (!order || order.recipient !== "partner") return null;
    return pushChatMessage({
      role: "user",
      type: "gift",
      threadId: "partner",
      text: "你送出了礼物",
      gift: {
        id: uid("gift_"),
        mode: "out",
        items: order.items.map((item) => ({
          id: item.id,
          name: item.name,
          icon: item.icon,
          qty: clamp(Number(item.qty) || 1, 1, 99)
        })),
        status: "pending",
        orderId: order.id,
        fromName: state.profile.user.name || "我",
        createdAt: Date.now()
      }
    });
  }

  function schedulePartnerProxyDecision(message) {
    if (!message || !message.gift) return;
    const gift = message.gift;
    const min = Math.max(1, Number(state.settings.replyMin) || 2);
    const max = Math.max(min, Number(state.settings.replyMax) || 7);
    const delay = randInt(min * 1000, max * 1000) + userReadRemaining();
    const timer = setTimeout(() => resolveProxyRequest(message.id), delay);
    message.gift.respondAt = Date.now() + delay;
    setTimeout(() => {
      if (!message.gift || message.gift.status !== "pending") clearTimeout(timer);
    }, delay + 30000);
    saveState();
  }

  function resolveProxyRequest(messageId) {
    const message = state.messages.find((item) => item.id === messageId
      && item.type === "gift"
      && item.gift
      && item.gift.mode === "proxy"
      && item.gift.direction === "out");
    if (!message || message.gift.status !== "pending") return false;
    const gift = message.gift;
    const declined = Math.random() < 0.05;
    gift.status = declined ? "declined" : "paid";
    if (!declined) {
      const items = gift.items.map((item) => {
        const shopItem = shopItemById(item.id);
        return {
          id: item.id,
          name: (shopItem && shopItem.name) || item.name,
          icon: (shopItem && shopItem.icon) || item.icon,
          priceCents: (shopItem && shopItem.priceCents) || 0,
          qty: clamp(Number(item.qty) || 1, 1, 99)
        };
      });
      const order = createShopOrder({
        items,
        recipient: gift.recipient,
        deliverAt: gift.deliverAt || Date.now() + 60000,
        payment: "proxy-partner",
        totalCents: gift.amountCents || items.reduce((sum, item) => sum + item.priceCents * item.qty, 0)
      });
      gift.orderId = order.id;
    } else if (!state.shop.cart.length) {
      state.shop.cart = gift.items.map((item) => ({ itemId: item.id, qty: clamp(Number(item.qty) || 1, 1, 9) }));
      showToast("对方拒绝了代付，商品已放回购物车");
    }
    message.updatedAt = Date.now();
    saveState();
    if (currentApp === "chat") renderChat({ scroll: false });
    else renderChatList();
    pushChatMessage({
      role: "other",
      type: "text",
      threadId: "partner",
      text: declined ? "这次先不付啦。" : "好，我来付。",
      notify: true
    });
    return true;
  }

  function processProxyRequests() {
    const now = Date.now();
    state.messages.forEach((message) => {
      if (message.type !== "gift" || !message.gift) return;
      if (message.gift.mode !== "proxy" || message.gift.direction !== "out" || message.gift.status !== "pending") return;
      if (now - (Number(message.ts) || 0) < 25000) return;
      resolveProxyRequest(message.id);
    });
  }

  function sendProxyPayRequest({ items, recipient, deliverAt, totalCents }) {
    const message = pushChatMessage({
      role: "user",
      type: "gift",
      threadId: "partner",
      text: "请对方代付",
      gift: {
        id: uid("gift_"),
        mode: "proxy",
        direction: "out",
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          icon: item.icon,
          qty: clamp(Number(item.qty) || 1, 1, 99)
        })),
        status: "pending",
        amountCents: Math.max(0, Math.round(Number(totalCents) || 0)),
        recipient,
        deliverAt: deliverAt || Date.now() + 60000,
        fromName: state.profile.user.name || "我"
      }
    });
    state.shop.cart = [];
    saveState(true);
    schedulePartnerProxyDecision(message);
    return message;
  }

  function maybePartnerProxyRequest() {
    const now = Date.now();
    if (now - (Number(state.shop.lastPartnerPayAt) || 0) < 30 * 60000) return false;
    state.shop.lastPartnerPayAt = now;
    if (state.messages.some((message) => message.type === "gift"
      && message.gift
      && message.gift.mode === "proxy"
      && message.gift.direction === "in"
      && message.gift.status === "pending")) {
      saveState();
      return false;
    }
    if (Math.random() >= 0.05) {
      saveState();
      return false;
    }
    const item = pick(SHOP_ITEMS);
    pushChatMessage({
      role: "other",
      type: "gift",
      threadId: "partner",
      text: `${state.profile.partner.name || "对方"} 想请你代付「${item.name}」`,
      gift: {
        id: uid("gift_"),
        mode: "proxy",
        direction: "in",
        items: [{ id: item.id, name: item.name, icon: item.icon, qty: 1 }],
        status: "pending",
        amountCents: item.priceCents,
        recipient: "partner",
        deliverAt: now + 60000,
        fromName: state.profile.partner.name || "对方"
      },
      notify: true
    });
    saveState();
    return true;
  }

  function acceptProxyPayment(messageId) {
    const message = state.messages.find((item) => item.id === messageId
      && item.type === "gift"
      && item.gift
      && item.gift.mode === "proxy"
      && item.gift.direction === "in");
    if (!message || message.gift.status !== "pending") return;
    const gift = message.gift;
    const total = Math.max(0, Math.round(Number(gift.amountCents) || 0));
    if (total > walletBalanceCents()) {
      openShopPaymentFailure(total - walletBalanceCents());
      return;
    }
    const items = gift.items.map((item) => {
      const shopItem = shopItemById(item.id);
      return {
        id: item.id,
        name: (shopItem && shopItem.name) || item.name,
        icon: (shopItem && shopItem.icon) || item.icon,
        priceCents: (shopItem && shopItem.priceCents) || 0,
        qty: clamp(Number(item.qty) || 1, 1, 99)
      };
    });
    const order = createShopOrder({
      items,
      recipient: gift.recipient,
      deliverAt: gift.deliverAt || Date.now() + 60000,
      payment: "proxy-user",
      totalCents: total
    });
    addLedgerEntry("proxy_pay", total, "out", order.id, `代付：${items.map((item) => item.name).join("、")}`);
    gift.status = "paid";
    gift.orderId = order.id;
    message.updatedAt = Date.now();
    saveState(true);
    if (currentApp === "chat") renderChat({ scroll: false });
    pushChatMessage({
      role: "system",
      type: "system",
      threadId: "partner",
      text: `你帮${state.profile.partner.name || "对方"}代付了「${items.map((item) => item.name).join("、")}」`
    });
    showToast("已代付");
    if (currentApp === "shop") renderShop();
  }

  function declineProxyPayment(messageId) {
    const message = state.messages.find((item) => item.id === messageId
      && item.type === "gift"
      && item.gift
      && item.gift.mode === "proxy"
      && item.gift.direction === "in");
    if (!message || message.gift.status !== "pending") return;
    message.gift.status = "declined";
    message.updatedAt = Date.now();
    saveState(true);
    if (currentApp === "chat") renderChat({ scroll: false });
    pushChatMessage({
      role: "system",
      type: "system",
      threadId: "partner",
      text: `你拒绝了${state.profile.partner.name || "对方"}的代付请求`
    });
    showToast("已拒绝代付");
  }

  function openShopCart(defaultRecipient = "user") {
    const entries = shopCartEntries();
    if (!entries.length) {
      showToast("购物车是空的");
      return;
    }
    const partnerName = state.profile.partner.name || "对方";
    const api = showSheet({
      title: "购物车",
      className: "modal-sheet--tall",
      body: `
        <div class="shop-cart-list">
          ${entries.map((entry) => `
            <div class="shop-cart-row">
              <span class="shop-cart-icon">${entry.item.icon}</span>
              <span class="shop-cart-copy"><b>${escapeHTML(entry.item.name)}</b><small>${moneyText(entry.item.priceCents)} × ${entry.qty}</small></span>
              <button type="button" data-shop-cart-remove="${entry.itemId}" aria-label="移除">${icons.trash}</button>
            </div>
          `).join("")}
        </div>
        <div class="sheet-form">
          <label class="sheet-field"><span>送给谁</span><select class="sheet-select" id="shop-recipient">
            <option value="user"${defaultRecipient === "user" ? " selected" : ""}>给自己买</option>
            <option value="partner"${defaultRecipient === "partner" ? " selected" : ""}>送给 ${escapeHTML(partnerName)}</option>
          </select></label>
          <label class="sheet-field"><span>送达时间</span><select class="sheet-select" id="shop-delivery">
            <option value="1">尽快送达</option>
            <option value="30">30 分钟后</option>
            <option value="60">1 小时后</option>
            <option value="tonight">今晚 20:00</option>
            <option value="tomorrow">明天上午 10:00</option>
          </select></label>
          <label class="sheet-field"><span>支付方式</span><select class="sheet-select" id="shop-payment">
            <option value="balance">余额支付</option>
            <option value="proxy">找人代付</option>
          </select></label>
        </div>
        <p class="sheet-hint" data-payment-hint hidden>选择代付后，会在对话中向角色发送订单；对方有 95% 的概率支付，5% 的概率拒绝。</p>
        <div class="shop-cart-total"><span>合计</span><b>${moneyText(shopCartTotal())}</b></div>
        <div class="sheet-buttons">
          <button type="button" data-shop-cart-cancel>取消</button>
          <button type="button" class="is-primary" data-shop-checkout>支付</button>
        </div>
      `,
      onMount: (body) => {
        $("[data-shop-cart-cancel]", body).addEventListener("click", () => api.close());
        const paymentSelect = $("#shop-payment", body);
        const paymentHint = $("[data-payment-hint]", body);
        const checkoutButton = $("[data-shop-checkout]", body);
        paymentSelect?.addEventListener("change", () => {
          const proxy = paymentSelect.value === "proxy";
          if (paymentHint) paymentHint.hidden = !proxy;
          if (checkoutButton) checkoutButton.textContent = proxy ? "发送代付请求" : "支付";
        });
        $$("[data-shop-cart-remove]", body).forEach((button) => {
          button.addEventListener("click", () => {
            state.shop.cart = state.shop.cart.filter((entry) => entry.itemId !== button.dataset.shopCartRemove);
            saveState();
            api.close();
            renderShop();
            setTimeout(() => openShopCart(defaultRecipient), 180);
          });
        });
        $("[data-shop-checkout]", body).addEventListener("click", () => {
          const recipient = $("#shop-recipient", body).value === "partner" ? "partner" : "user";
          const deliverAt = shopDeliveryAt($("#shop-delivery", body).value);
          const payment = $("#shop-payment", body).value === "proxy" ? "proxy" : "balance";
          const total = shopCartTotal();
          const items = shopCartItemSnapshot(entries);
          if (total <= 0) return showToast("购物车是空的");
          if (payment === "proxy") {
            sendProxyPayRequest({ items, recipient, deliverAt, totalCents: total });
            api.close();
            renderShop();
            showToast(recipient === "partner" ? "代付请求已发送，等待对方确认" : "代付请求已发送");
            return;
          }
          if (total > walletBalanceCents()) {
            openShopPaymentFailure(total - walletBalanceCents());
            return;
          }
          const order = createShopOrder({
            items,
            recipient,
            deliverAt,
            payment: "balance",
            totalCents: total
          });
          addLedgerEntry("shop", total, "out", order.id, `商城：${items.map((item) => item.name).join("、")}`);
          state.shop.cart = [];
          if (recipient === "partner") createGiftOrderMessage(order);
          saveState();
          api.close();
          renderShop();
          showToast(recipient === "partner" ? "礼物已下单" : "购买成功");
          processShopOrders();
        });
      }
    });
    return api;
  }

  function addItemsToPartnerCabinet(items) {
    const now = Date.now();
    (Array.isArray(items) ? items : []).forEach((item) => {
      const shopItem = shopItemById(item && item.id);
      if (!shopItem) return;
      const qty = clamp(Number(item.qty) || 1, 1, 99);
      let entry = state.partnerCabinet.find((row) => row.itemId === shopItem.id);
      if (entry) {
        entry.qty = clamp(Number(entry.qty || 1) + qty, 1, 99);
        entry.receivedAt = now;
      } else {
        entry = {
          id: uid("pcab_"),
          itemId: shopItem.id,
          name: shopItem.name,
          icon: shopItem.icon,
          qty,
          wear: 0,
          receivedAt: now,
          lastWearAt: now,
          askAt: isIntimateItemId(shopItem.id) ? now + randInt(30, 120) * 60000 : 0
        };
        state.partnerCabinet.push(entry);
      }
    });
    state.partnerCabinet = state.partnerCabinet.slice(-200);
  }

  function processShopOrders() {
    const now = Date.now();
    let changed = false;
    state.shop.orders.forEach((order) => {
      if (order.status !== "pending" || order.deliverAt > now) return;
      order.status = "delivered";
      changed = true;
      if (order.recipient !== "partner") return;
      addItemsToPartnerCabinet(order.items);
      state.messages.forEach((message) => {
        if (message.type === "gift"
          && message.gift
          && message.gift.orderId === order.id
          && message.gift.mode === "out") {
          message.gift.status = "accepted";
          message.updatedAt = now;
        }
      });
      pushChatMessage({
        role: "other",
        type: "gift",
        threadId: "partner",
        text: "",
        gift: {
          mode: "receipt",
          items: order.items.map((item) => ({
            id: item.id,
            name: item.name,
            icon: item.icon,
            qty: clamp(Number(item.qty) || 1, 1, 99)
          })),
          status: "accepted",
          orderId: order.id,
          noteText: order.payment === "proxy-user" ? "收下了你代付的礼物" : "收下了你的礼物",
          createdAt: now
        },
        notify: false
      });
    });
    if (changed) {
      saveState();
      if (currentApp === "shop") renderShop();
      if (currentApp === "warehouse") renderWarehouse();
    }
  }

  function giftRecordForMessage(message) {
    const gift = (message && message.gift) || {};
    if (gift.id) {
      const byId = state.shop.gifts.find((item) => item.id === gift.id);
      if (byId) return byId;
    }
    if (gift.itemId) {
      return state.shop.gifts.find((item) => item.itemId === gift.itemId && item.status === "pending") || null;
    }
    return null;
  }

  function acceptGiftMessage(messageId) {
    const message = state.messages.find((item) => item.id === messageId && item.type === "gift");
    if (!message) return;
    const gift = message.gift || {};
    const record = giftRecordForMessage(message);
    const item = shopItemById((record && record.itemId) || gift.itemId);
    if (!item) return;
    const currentStatus = (record && record.status) || gift.status;
    if (currentStatus && currentStatus !== "pending") return;
    const giftId = (record && record.id) || gift.id || uid("gift_");
    if (record) record.status = "accepted";
    gift.id = giftId;
    gift.status = "accepted";
    message.gift = gift;
    message.updatedAt = Date.now();
    if (!state.warehouse.some((entry) => entry.id === giftId)) {
      state.warehouse.push({
        id: giftId,
        itemId: item.id,
        name: item.name,
        icon: item.icon,
        fromName: (record && record.fromName) || gift.fromName || state.profile.partner.name || "对方",
        receivedAt: Date.now()
      });
      state.warehouse = state.warehouse.slice(-200);
    }
    saveState(true);
    if (currentApp === "chat") renderChat({ scroll: false });
    else renderChatList();
    showToast("礼物已签收，已存入礼物柜");
  }

  function declineGiftMessage(messageId) {
    const message = state.messages.find((item) => item.id === messageId && item.type === "gift");
    if (!message) return;
    const gift = message.gift || {};
    const record = giftRecordForMessage(message);
    const currentStatus = (record && record.status) || gift.status;
    if (currentStatus && currentStatus !== "pending") return;
    if (record) record.status = "declined";
    gift.id = (record && record.id) || gift.id || uid("gift_");
    gift.status = "declined";
    message.gift = gift;
    message.updatedAt = Date.now();
    saveState(true);
    if (currentApp === "chat") renderChat({ scroll: false });
    else renderChatList();
    showToast("礼物已退回");
  }

  function createGiftChatMessage(gift) {
    const item = shopItemById(gift.itemId);
    if (!item) return;
    const exists = state.messages.some((message) => message.type === "gift" && message.gift && message.gift.id === gift.id);
    if (exists) return;
    pushChatMessage({
      role: "other",
      type: "gift",
      threadId: "partner",
      text: "对方送了你一个礼物",
      gift: {
        id: gift.id,
        itemId: item.id,
        name: item.name,
        icon: item.icon,
        fromName: gift.fromName,
        status: gift.status || "pending"
      },
      notify: false
    });
  }

  function showGiftPopup(gift) {
    const item = shopItemById(gift.itemId);
    if (!item) return;
    const partnerName = state.profile.partner.name || "对方";
    gift.shownAt = Date.now();
    saveState();
    const api = showSheet({
      title: "礼物",
      body: `
        <p class="sheet-message">${escapeHTML(partnerName)} 送给你了一份礼物，是否签收？</p>
        <div class="shop-gift-card">
          <span class="shop-gift-icon">${item.icon}</span>
          <b>${escapeHTML(item.name)}</b>
          <small>${moneyText(item.priceCents)}</small>
        </div>
        <div class="sheet-buttons">
          <button type="button" data-gift-decline>稍后</button>
          <button type="button" class="is-primary" data-gift-accept>签收</button>
        </div>
      `,
      onMount: (body) => {
        $("[data-gift-decline]", body).addEventListener("click", () => {
          gift.status = "pending";
          gift.shownAt = 0;
          saveState();
          api.close();
        });
        $("[data-gift-accept]", body).addEventListener("click", () => {
          gift.status = "accepted";
          if (!state.warehouse.some((entry) => entry.id === gift.id)) {
            state.warehouse.push({
              id: gift.id,
              itemId: item.id,
              name: item.name,
              icon: item.icon,
              fromName: partnerName,
              receivedAt: Date.now()
            });
            state.warehouse = state.warehouse.slice(-200);
          }
          saveState();
          pushChatMessage({
            role: "other",
            type: "gift",
            threadId: "partner",
            text: `送给你一份礼物：${item.name}`,
            gift: { itemId: item.id, name: item.name, icon: item.icon, fromName: partnerName }
          });
          api.close();
          showSheet({
            title: "已签收",
            body: `<div class="shop-gift-accepted"><span>${item.icon}</span><b>${escapeHTML(item.name)}</b><small>来自 ${escapeHTML(partnerName)} 的礼物 · 已存入礼物柜</small></div><div class="sheet-buttons"><button type="button" class="is-primary" data-gift-ok>收下</button></div>`,
            onMount: (done) => $("[data-gift-ok]", done).addEventListener("click", closeSheet)
          });
        });
      }
    });
  }

  function processPartnerGifts() {    const now = Date.now();
    let changed = false;
    if (!state.shop.nextPartnerGiftAt) {
      state.shop.nextPartnerGiftAt = now + randInt(8, 20) * 60000;
      changed = true;
    }
    if (!state.shop.nextPartnerWishAt) {
      state.shop.nextPartnerWishAt = now + randInt(30, 90) * 60000;
      changed = true;
    }
    if (now >= state.shop.nextPartnerWishAt) {
      state.shop.nextPartnerWishAt = now + randInt(30, 90) * 60000;
      const item = pick(SHOP_ITEMS);
      if (item && !state.shop.wishlist.partner.includes(item.id)) {
        state.shop.wishlist.partner.unshift(item.id);
        state.shop.wishlist.partner = state.shop.wishlist.partner.slice(0, 30);
        changed = true;
      }
    }
    if (now >= state.shop.nextPartnerGiftAt) {
      state.shop.nextPartnerGiftAt = now + randInt(45, 120) * 60000;
      if (Math.random() * 100 < PARTNER_GIFT_CHANCE) {
        const wishItems = state.shop.wishlist.user.map((id) => shopItemById(id)).filter(Boolean);
        const item = wishItems.length && Math.random() < 0.65 ? pick(wishItems) : pick(SHOP_ITEMS);
        const gift = {
          id: uid("gift_"),
          itemId: item.id,
          fromName: state.profile.partner.name || "对方",
          createdAt: now,
          status: "pending",
          shownAt: 0
        };
        state.shop.gifts.push(gift);
        state.shop.gifts = state.shop.gifts.slice(-100);
        changed = true;
        createGiftChatMessage(gift);
      }
    }
    if (changed) {
      saveState();
      if (currentApp === "shop") renderShop();
    }
  }

  function showPendingGift() {
    const pending = state.shop.gifts.filter((gift) => gift.status === "pending");
    pending.forEach((gift) => createGiftChatMessage(gift));
  }

  function isIntimateItemId(itemId) {
    const item = shopItemById(itemId);
    return !!item && (item.category === "contraception" || item.category === "intimacy");
  }

  function partnerCabinetWearRate() {
    const level = clamp(Number(state.shop.lifeWear) || 2, 1, 3);
    return [8, 16, 28][level - 1];
  }

  function processPartnerCabinet() {
    const now = Date.now();
    const rate = partnerCabinetWearRate();
    let changed = false;
    state.partnerCabinet = state.partnerCabinet.filter((entry) => {
      if (isIntimateItemId(entry.itemId)) return true;
      const last = Number(entry.lastWearAt) || now;
      const days = (now - last) / 86400000;
      if (days < 0.002) return true;
      const jitter = 0.7 + Math.random() * 0.6;
      let wear = (Number(entry.wear) || 0) + days * rate * jitter;
      let qty = Number(entry.qty) || 1;
      while (wear >= 100 && qty > 0) {
        qty -= 1;
        wear -= 100;
      }
      entry.qty = qty;
      entry.wear = qty > 0 ? clamp(wear, 0, 99) : 0;
      entry.lastWearAt = now;
      changed = true;
      return qty > 0;
    });
    if (!changed) return;
    saveState();
    if (currentApp === "warehouse") renderWarehouse();
  }

  function maybeIntimatePrompt(force = false) {
    if (state.messages.some((message) => message.type === "gift"
      && message.gift
      && message.gift.mode === "intimate"
      && message.gift.status === "pending")) return false;
    const now = Date.now();
    const candidates = state.partnerCabinet.filter((entry) => entry.qty > 0
      && isIntimateItemId(entry.itemId)
      && now >= (Number(entry.askAt) || 0));
    if (!candidates.length) return false;
    if (!force && Math.random() >= 0.08) return false;
    const entry = pick(candidates);
    entry.askAt = now + randInt(8, 24) * 3600000;
    pushChatMessage({
      role: "other",
      type: "gift",
      threadId: "partner",
      text: `${state.profile.partner.name || "对方"} 想和你一起用「${entry.name}」`,
      gift: {
        id: uid("gift_"),
        mode: "intimate",
        itemId: entry.itemId,
        items: [{ id: entry.itemId, name: entry.name, icon: entry.icon, qty: 1 }],
        status: "pending",
        fromName: state.profile.partner.name || "对方"
      },
      notify: true
    });
    saveState();
    return true;
  }

  function acceptIntimateUse(messageId) {
    const message = state.messages.find((item) => item.id === messageId
      && item.type === "gift"
      && item.gift
      && item.gift.mode === "intimate");
    if (!message || message.gift.status !== "pending") return;
    const entry = state.partnerCabinet.find((row) => row.itemId === message.gift.itemId);
    if (entry) {
      entry.qty = clamp((Number(entry.qty) || 1) - 1, 0, 99);
      entry.wear = 0;
      entry.lastWearAt = Date.now();
      if (entry.qty <= 0) state.partnerCabinet = state.partnerCabinet.filter((row) => row !== entry);
    }
    message.gift.status = "accepted";
    message.updatedAt = Date.now();
    saveState(true);
    if (currentApp === "chat") renderChat({ scroll: false });
    else renderChatList();
    pushChatMessage({
      role: "system",
      type: "system",
      threadId: "partner",
      text: `✦ 你们一起用了「${message.gift.name}」 ✦`
    });
    showToast(entry ? "已使用，礼物柜 -1" : "一起用了，礼物柜已空");
  }

  function declineIntimateUse(messageId) {
    const message = state.messages.find((item) => item.id === messageId
      && item.type === "gift"
      && item.gift
      && item.gift.mode === "intimate");
    if (!message || message.gift.status !== "pending") return;
    const entry = state.partnerCabinet.find((row) => row.itemId === message.gift.itemId);
    if (entry) entry.askAt = Date.now() + randInt(8, 24) * 3600000;
    message.gift.status = "declined";
    message.updatedAt = Date.now();
    saveState(true);
    if (currentApp === "chat") renderChat({ scroll: false });
    else renderChatList();
    showToast("这次先不用，礼物柜没有减少");
  }

  function renderWarehouse() {
    const container = $("#warehouse-content");
    if (!container) return;
    const partnerName = state.profile.partner.name || "对方";
    const mine = (state.warehouse || []).slice().sort((a, b) => b.receivedAt - a.receivedAt);
    const cabinet = (state.partnerCabinet || []).slice().sort((a, b) => b.receivedAt - a.receivedAt);
    const totalQty = cabinet.reduce((sum, entry) => sum + (Number(entry.qty) || 1), 0);
    const tab = warehouseUi.tab === "partner" ? "partner" : "mine";
    const wearLevel = clamp(Number(state.shop.lifeWear) || 2, 1, 3);
    const wearLabels = ["轻", "中", "重"];
    container.innerHTML = `
      <div class="warehouse-summary">
        <span>${tab === "partner" ? `${escapeHTML(partnerName)} 的礼物柜` : "我的礼物柜"}</span>
        <b>${tab === "partner" ? totalQty : mine.length}</b>
        <small>${tab === "partner" ? "角色会随机使用柜中的礼物" : "来自角色与商城的礼物"}</small>
      </div>
      <div class="shop-tabs warehouse-tabs">
        <button type="button" class="${tab === "mine" ? "is-active" : ""}" data-warehouse-tab="mine">我的礼物柜</button>
        <button type="button" class="${tab === "partner" ? "is-active" : ""}" data-warehouse-tab="partner">${escapeHTML(partnerName)} 的礼物柜</button>
      </div>
      ${tab === "mine" ? (
        mine.length ? `<div class="warehouse-list">${mine.map((item) => `
          <div class="warehouse-item">
            <span class="warehouse-icon">${item.icon}</span>
            <span class="warehouse-copy">
              <b>${escapeHTML(item.name)}</b>
              <small>${item.fromName ? `来自 ${escapeHTML(item.fromName)}` : "礼物"} · ${dayText(item.receivedAt)} ${timeText(item.receivedAt)}</small>
            </span>
          </div>
        `).join("")}</div>` : `<div class="empty-state" style="min-height:200px"><p>礼物柜还是空的</p></div>`
      ) : `
        <div class="warehouse-life">
          <span>生活损耗</span>
          <div class="warehouse-life-options">
            ${[1, 2, 3].map((level) => `<button type="button" class="${wearLevel === level ? "is-active" : ""}" data-life-wear="${level}">${wearLabels[level - 1]}</button>`).join("")}
          </div>
          <small>损耗越快，角色使用和消耗礼物的速度越快</small>
        </div>
        ${cabinet.length ? `<div class="warehouse-list">${cabinet.map((entry) => `
          <div class="warehouse-item">
            <span class="warehouse-icon">${entry.icon}</span>
            <span class="warehouse-copy">
              <b>${escapeHTML(entry.name)}<em class="warehouse-qty">×${Number(entry.qty) || 1}</em></b>
              <small>${isIntimateItemId(entry.itemId) ? "情趣用品 · 会先询问你是否一起使用" : `损耗 ${Math.round(Number(entry.wear) || 0)}% · ${dayText(entry.receivedAt)} 放入`}</small>
              ${isIntimateItemId(entry.itemId) ? "" : `<span class="warehouse-wear"><i style="width:${clamp(Number(entry.wear) || 0, 0, 100)}%"></i></span>`}
            </span>
          </div>
        `).join("")}</div>` : `<div class="empty-state" style="min-height:200px"><p>TA 的礼物柜还是空的</p></div>`}
      `}
      <div class="settings-footer">Z</div>
    `;
    container.classList.remove("is-sliding");
    void container.offsetWidth;
    container.classList.add("is-sliding");
  }

  function bindWarehouse() {
    $("#warehouse-content")?.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-warehouse-tab]");
      if (tab) {
        warehouseUi.tab = tab.dataset.warehouseTab === "partner" ? "partner" : "mine";
        renderWarehouse();
        return;
      }
      const wear = event.target.closest("[data-life-wear]");
      if (wear) {
        state.shop.lifeWear = clamp(Number(wear.dataset.lifeWear) || 2, 1, 3);
        saveState();
        renderWarehouse();
        showToast(`生活损耗已设为${["轻", "中", "重"][state.shop.lifeWear - 1]}`);
      }
    });
  }

  function bindShop() {
    $("#shop-cart")?.addEventListener("click", () => openShopCart());
    $("#shop-content")?.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-shop-tab]");
      if (tab) {
        shopUi.tab = tab.dataset.shopTab;
        renderShop();
        return;
      }
      const category = event.target.closest("[data-shop-category]");
      if (category) {
        shopUi.category = category.dataset.shopCategory;
        renderShop();
        return;
      }
      const add = event.target.closest("[data-shop-add]");
      if (add) {
        const item = shopItemById(add.dataset.shopAdd);
        if (!item) return;
        const entry = state.shop.cart.find((line) => line.itemId === item.id);
        if (entry) entry.qty = clamp(entry.qty + 1, 1, 9);
        else state.shop.cart.push({ itemId: item.id, qty: 1 });
        saveState();
        renderShop();
        showToast("已加入购物车");
        return;
      }
      const wish = event.target.closest("[data-shop-wish]");
      if (wish) {
        openShopWishChoice(shopItemById(wish.dataset.shopWish));
        return;
      }
      const wishBuy = event.target.closest("[data-shop-wish-buy]");
      if (wishBuy) {
        const item = shopItemById(wishBuy.dataset.shopWishBuy);
        if (!item) return;
        const entry = state.shop.cart.find((line) => line.itemId === item.id);
        if (entry) entry.qty = clamp(entry.qty + 1, 1, 9);
        else state.shop.cart.push({ itemId: item.id, qty: 1 });
        saveState();
        openShopCart(wishBuy.dataset.target === "partner" ? "partner" : "user");
        return;
      }
      const removeWish = event.target.closest("[data-shop-wish-remove]");
      if (removeWish) {
        const target = removeWish.dataset.target === "partner" ? "partner" : "user";
        state.shop.wishlist[target] = state.shop.wishlist[target].filter((id) => id !== removeWish.dataset.shopWishRemove);
        saveState();
        renderShop();
      }
    });
  }



  function renderWallet() {
    const container = $("#wallet-content");
    if (!container) return;
    const balance = walletBalanceCents();
    const ledger = (state.wallet.ledger || []).slice().sort((a, b) => b.at - a.at);
    const income = ledger.filter((entry) => entry.direction === "in").reduce((sum, entry) => sum + entry.amountCents, 0);
    const expense = ledger.filter((entry) => entry.direction === "out").reduce((sum, entry) => sum + entry.amountCents, 0);
    container.innerHTML = `
      <div class="wallet-hero">
        <span class="wallet-label">可用余额</span>
        <div class="wallet-balance">${moneyText(balance)}</div>
        <div class="wallet-flow">
          <span>收入 ${moneyText(income)}</span>
          <i></i>
          <span>支出 ${moneyText(expense)}</span>
        </div>
        <button type="button" class="wallet-transfer" data-wallet-transfer>${icons.move}<span>转赠给对方</span></button>
      </div>
      <div class="wallet-note">余额来自领取红包与对方转赠，红包和转赠都会在对话里留下记录。</div>
      <div class="section-heading"><span>余额记录</span></div>
      ${ledger.length ? `<div class="wallet-ledger">${ledger.map((entry) => `
        <div class="wallet-entry${entry.direction === "out" ? " is-out" : ""}">
          <span class="wallet-entry-mark">${entry.direction === "out" ? "−" : "+"}</span>
          <span class="wallet-entry-copy">
            <b>${escapeHTML(walletSourceLabel(entry.source))}</b>
            <small>${escapeHTML(dayText(entry.at))} ${timeText(entry.at)}${entry.note ? ` · ${escapeHTML(entry.note)}` : ""}</small>
          </span>
          <span class="wallet-entry-amount">${entry.direction === "out" ? "−" : "+"}${moneyText(entry.amountCents)}</span>
        </div>
      `).join("")}</div>` : `<div class="empty-state" style="min-height:140px"><p>还没有记录</p></div>`}
      <div class="settings-footer">只记流水，不记余额结果</div>
    `;
    container.classList.remove("is-sliding");
    void container.offsetWidth;
    container.classList.add("is-sliding");
  }

  function bindWallet() {
    $("#wallet-transfer")?.addEventListener("click", openTransferSheet);
    $("#wallet-content")?.addEventListener("click", (event) => {
      if (event.target.closest("[data-wallet-transfer]")) openTransferSheet();
    });
  }

  /* ————— 朋友圈 ————— */

  let momentsUi = { limit: 6, comment: null };

  function momentTimeText(ts) {
    const diff = Math.max(0, Date.now() - (Number(ts) || Date.now()));
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "刚刚";
    if (minutes < 60) return `${minutes} 分钟前`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} 小时前`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} 天前`;
    const date = new Date(ts);
    return `${date.getMonth() + 1}月${date.getDate()}日 ${timeText(ts)}`;
  }

  function momentAuthor(post) {
    return post.author === "other" ? state.profile.partner : state.profile.user;
  }

  function momentLikeNames(post) {
    return (post.likeList || []).map((like) => like.byName).filter(Boolean);
  }

  function momentCommentMarkup(comment) {
    const name = `<b>${escapeHTML(comment.byName || "我")}</b>`;
    const reply = comment.replyToName
      ? `<span class="moment-comment-reply">回复</span><b>${escapeHTML(comment.replyToName)}</b>`
      : "";
    const head = `${name}${reply}<span class="moment-comment-colon">：</span>`;
    if (comment.type === "text") {
      return `<div class="moment-comment" data-moment-comment-id="${escapeAttr(comment.id)}"><span class="moment-comment-line">${head}<span class="moment-comment-text">${escapeHTML(comment.text)}</span></span></div>`;
    }
    const media = comment.type === "image" && comment.image
      ? `<button type="button" class="moment-comment-image" data-moment-image="${escapeAttr(comment.image.src)}"><img src="${escapeAttr(comment.image.src)}" alt="" loading="lazy"></button>`
      : comment.sticker && comment.sticker.src
        ? `<img class="moment-comment-sticker" src="${escapeAttr(comment.sticker.src)}" alt="${escapeAttr(comment.sticker.name || "表情")}" loading="lazy">`
        : "";
    if (!media) return "";
    return `
      <div class="moment-comment" data-moment-comment-id="${escapeAttr(comment.id)}">
        <span class="moment-comment-line">${head}<span class="moment-comment-text">${comment.type === "image" ? "[图片]" : "[表情]"}</span></span>
        <div class="moment-comment-media">${media}</div>
      </div>
    `;
  }

  function momentImagesMarkup(images) {
    const list = (images || []).slice(0, 9);
    if (!list.length) return "";
    return `
      <div class="moment-images" data-count="${list.length}">
        ${list.map((image) => `
          <button type="button" class="moment-image" data-moment-image="${escapeAttr(image.src)}" aria-label="查看图片">
            <img src="${escapeAttr(image.src)}" alt="" loading="lazy">
          </button>
        `).join("")}
      </div>
    `;
  }

  function momentPostMarkup(post) {
    const liked = (post.likeList || []).some((like) => like.byId === "self");
    const likes = momentLikeNames(post);
    const comments = (post.comments || []).map(momentCommentMarkup).filter(Boolean);
    const author = momentAuthor(post);
    const authorName = author.name || (post.author === "other" ? "对方" : "我");
    const avatarContent = avatarMarkup(author, { className: "moment-avatar", fallback: authorName.slice(0, 1) });
    return `
      <article class="moment-post${post.author === "other" ? " is-other" : ""}" data-moment-id="${post.id}">
        <div class="moment-avatar-col">
          ${post.author === "other"
            ? `<button type="button" class="moment-avatar-btn" data-profile="${escapeAttr(post.memberId || "partner")}" aria-label="查看 ${escapeAttr(authorName)} 的资料">${avatarContent}</button>`
            : avatarContent}
        </div>
        <div class="moment-main">
          <b class="moment-author">${escapeHTML(authorName)}</b>
          ${post.text ? `<div class="moment-text">${escapeHTML(post.text).replace(/\n/g, "<br>")}</div>` : ""}
          ${momentImagesMarkup(post.images)}
          ${post.cardSnapshot ? `<div class="moment-card">
            ${post.cardSnapshot.groupName ? `<span class="moment-card-group">${escapeHTML(post.cardSnapshot.groupName)}</span>` : ""}
            <p>${escapeHTML(post.cardSnapshot.text)}</p>
          </div>` : ""}
          <div class="moment-foot">
            <span class="moment-time">${escapeHTML(momentTimeText(post.createdAt))}</span>
            <button type="button" class="moment-foot-btn${liked ? " is-active" : ""}" data-moment-like="${post.id}" aria-label="${liked ? "取消赞" : "赞"}">
              <svg viewBox="0 0 24 24" fill="${liked ? "currentColor" : "none"}" aria-hidden="true"><path d="M12 20.2S4.2 15.3 4.2 9.6A4.4 4.4 0 0 1 12.7 6.7l-.7.8-.7-.8a4.4 4.4 0 0 1 8.5 2.9c0 5.7-7.8 10.6-7.8 10.6Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>
            </button>
            <button type="button" class="moment-foot-btn" data-moment-comment="${post.id}" aria-label="评论">${icons.chat}</button>
            <button type="button" class="moment-more-btn" data-moment-actions aria-label="更多操作">${icons.dots}</button>
            <div class="moment-popover" hidden>
              <button type="button" data-moment-like="${post.id}">${liked ? "取消赞" : "赞"}</button>
              <button type="button" data-moment-comment="${post.id}">评论</button>
              <button type="button" data-moment-delete="${post.id}">删除</button>
            </div>
          </div>
          ${(likes.length || comments.length) ? `
            <div class="moment-social">
              ${likes.length ? `<div class="moment-likes">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.2S4.2 15.3 4.2 9.6A4.4 4.4 0 0 1 12.7 6.7l-.7.8-.7-.8a4.4 4.4 0 0 1 8.5 2.9c0 5.7-7.8 10.6-7.8 10.6Z"/></svg>
                <span>${likes.map((name) => escapeHTML(name)).join("，")}</span>
              </div>` : ""}
              ${comments.length ? `<div class="moment-comments">${comments.join("")}</div>` : ""}
            </div>
          ` : ""}
        </div>
      </article>
    `;
  }

  function momentsCoverMarkup() {
    const user = state.profile.user;
    const total = state.moments.filter((post) => !post.deletedAt).length;
    const background = state.momentsMeta.background || "";
    return `
      <div class="moments-cover${background ? " has-image" : ""}" data-moment-cover>
        ${background ? `<div class="moments-cover-bg" style="background-image:url('${escapeAttr(background)}')" aria-hidden="true"></div>` : ""}
        <div class="moments-cover-art" aria-hidden="true"></div>
        <span class="moments-cover-code">MOMENTS / ${String(total).padStart(2, "0")}</span>
        <div class="moments-cover-left">
          <button type="button" class="moments-cover-post" data-moment-compose>发表</button>
          <button type="button" class="moments-cover-edit" data-moment-cover>${icons.camera}<span>更换封面</span></button>
        </div>
        <div class="moments-cover-person" data-moment-cover>
          <span class="moments-cover-avatar">
            ${avatarMarkup(user, { fallback: "Z" })}
            <span class="moments-cover-camera">${icons.camera}</span>
          </span>
          <span class="moments-cover-sign">${escapeHTML(user.signature || "写一句签名。")}</span>
        </div>
      </div>
    `;
  }

  function renderMoments() {
    const container = $("#moments-content");
    if (!container) return;
    const posts = state.moments.filter((post) => !post.deletedAt);
    const visible = posts.slice(0, momentsUi.limit);
    container.innerHTML = `
      ${momentsCoverMarkup()}
      ${posts.length ? `
        <div class="moment-feed">
          ${visible.map(momentPostMarkup).join("")}
          ${posts.length > visible.length ? `<button type="button" class="moment-more" data-moments-more>加载更多</button>` : ""}
        </div>
        <button type="button" class="moment-compose-strip" data-moment-compose>${icons.plus}<span>写一条朋友圈</span></button>
      ` : `
        <div class="empty-state moment-empty">
          <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
            <circle cx="48" cy="48" r="34" stroke="currentColor" stroke-width=".8" stroke-dasharray="1 6" opacity=".5"/>
            <rect x="28" y="26" width="40" height="46" rx="8" stroke="currentColor" stroke-width="1"/>
            <path d="M36 42h24M36 50h16" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity=".6"/>
            <circle cx="65" cy="65" r="4" fill="var(--accent)"/>
          </svg>
          <p>还没有朋友圈</p>
          <button type="button" class="empty-action" data-moment-compose>发表第一条</button>
        </div>
      `}
    `;
    container.classList.remove("is-sliding");
    void container.offsetWidth;
    container.classList.add("is-sliding");
  }

  function openMomentCompose() {
    let images = [];
    let busy = false;
    const api = showSheet({
      title: "",
      className: "modal-sheet--moment-publish",
      body: `
        <div class="moment-publish">
          <header class="moment-publish-head">
            <button type="button" class="moment-publish-cancel" data-moment-cancel>取消</button>
            <span class="moment-publish-title">发表朋友圈</span>
            <button type="button" class="moment-publish-submit" data-moment-publish disabled>发表</button>
          </header>
          <div class="moment-publish-body">
            <textarea class="moment-publish-textarea" id="moment-text" rows="6" maxlength="1200" placeholder="这一刻的想法…"></textarea>
            <div class="moment-publish-grid" data-moment-compose-images></div>
            <p class="moment-publish-hint"><span data-moment-image-count>0 / 9</span><span>最多 9 张图片</span></p>
          </div>
        </div>
      `,
      onMount: (body) => {
        const text = $("#moment-text", body);
        const grid = $("[data-moment-compose-images]", body);
        const submit = $("[data-moment-publish]", body);
        const counter = $("[data-moment-image-count]", body);
        const updateSubmit = () => {
          submit.disabled = !text.value.trim() && !images.length;
        };
        const renderImages = () => {
          counter.textContent = `${images.length} / 9`;
          grid.innerHTML = `
            ${images.map((image, index) => `
              <span class="moment-publish-tile">
                <img src="${escapeAttr(image.src)}" alt="">
                <button type="button" data-moment-remove-image="${index}" aria-label="移除图片">${icons.close}</button>
              </span>
            `).join("")}
            ${images.length < 9 ? `<button type="button" class="moment-publish-add" data-moment-add-image aria-label="添加图片">${icons.plus}</button>` : ""}
          `;
          updateSubmit();
        };
        const addImages = () => {
          if (busy) return;
          if (images.length >= 9) return showToast("最多 9 张图片");
          chooseFiles("image/*", async (files) => {
            busy = true;
            const remain = 9 - images.length;
            const picked = files.slice(0, remain);
            if (files.length > remain) showToast("最多 9 张图片");
            for (const file of picked) {
              try {
                const image = await compressImageFile(file, 1200, 220000);
                images.push(image);
                renderImages();
              } catch (error) {
                showToast("图片读取失败");
              }
            }
            busy = false;
          });
        };
        grid.addEventListener("click", (event) => {
          const remove = event.target.closest("[data-moment-remove-image]");
          if (remove) {
            images.splice(Number(remove.dataset.momentRemoveImage), 1);
            renderImages();
            return;
          }
          if (event.target.closest("[data-moment-add-image]")) addImages();
        });
        text.addEventListener("input", updateSubmit);
        renderImages();
        setTimeout(() => text.focus(), 340);
        $("[data-moment-cancel]", body).addEventListener("click", () => api.close());
        $("[data-moment-publish]", body).addEventListener("click", () => {
          const value = text.value.trim();
          if (!value && !images.length) return showToast("写点什么吧");
          const payload = images.slice();
          api.close();
          publishMoment(value, payload);
        });
      }
    });
    return api;
  }

  function publishMoment(text, images = []) {
    const now = Date.now();
    state.moments.unshift({
      id: uid("moment_"),
      author: "user",
      text: String(text || "").slice(0, 1200),
      images: images.slice(0, 9).map((image) => ({
        src: image.src,
        width: image.width || 0,
        height: image.height || 0
      })),
      cardSnapshot: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: 0,
      partnerReactAt: now + randInt(30 * 1000, 90 * 1000),
      partnerReactedAt: 0,
      partnerCommentAt: 0,
      partnerCommentedAt: 0,
      likeList: [],
      comments: []
    });
    state.moments = state.moments.slice(0, 400);
    momentsUi.limit = Math.max(6, momentsUi.limit);
    markModule("moments");
    renderMoments();
    showToast("已发表");
  }

  function openMomentCoverSettings() {
    let background = state.momentsMeta.background || "";
    const signature = state.profile.user.signature || "";
    const api = showSheet({
      title: "朋友圈封面",
      body: `
        <button type="button" class="moment-cover-editor" data-cover-pick>
          <span class="moment-cover-editor-bg" data-cover-preview></span>
          <span class="moment-cover-editor-hint">${icons.camera}<span>轻触更换背景</span></span>
        </button>
        <div class="moment-cover-editor-tools">
          <button type="button" data-cover-pick>${icons.camera}<span>选择背景</span></button>
          <button type="button" data-cover-remove hidden>移除背景</button>
        </div>
        <label class="sheet-field">
          <span>签名</span>
          <input class="sheet-input" id="moment-signature-input" type="text" maxlength="60" value="${escapeAttr(signature)}" placeholder="写一句签名…">
        </label>
        <p class="moment-cover-note">背景与签名保存于本机；头像会显示在封面右下角，签名在头像下方。</p>
        <div class="sheet-buttons">
          <button type="button" data-cover-cancel>取消</button>
          <button type="button" class="is-primary" data-cover-save>保存</button>
        </div>
      `,
      onMount: (body) => {
        const preview = $("[data-cover-preview]", body);
        const removeButton = $("[data-cover-remove]", body);
        const renderPreview = () => {
          preview.classList.toggle("has-image", !!background);
          preview.style.backgroundImage = background ? `url("${background}")` : "";
          removeButton.hidden = !background;
        };
        renderPreview();
        const pickBackground = () => chooseFile("image/*", async (file) => {
          try {
            const image = await compressImageFile(file, 1600, 550000);
            background = image.src;
            renderPreview();
          } catch (error) {
            showToast("图片读取失败");
          }
        });
        $$("[data-cover-pick]", body).forEach((button) => {
          button.addEventListener("click", pickBackground);
        });
        removeButton.addEventListener("click", () => {
          background = "";
          renderPreview();
        });
        $("[data-cover-cancel]", body).addEventListener("click", () => api.close());
        $("[data-cover-save]", body).addEventListener("click", () => {
          state.momentsMeta.background = background;
          state.profile.user.signature = $("#moment-signature-input", body).value.trim().slice(0, 60);
          saveState();
          markModule("moments");
          api.close();
          renderMoments();
          showToast("封面已更新");
        });
      }
    });
    return api;
  }

  function createPartnerMoment() {
    if (!partnerIsVisible()) return false;
    const pool = eligibleCards();
    if (!pool.length) return false;
    const count = Math.min(pool.length, randInt(2, 5));
    const picked = sample(pool, count)
      .map((card) => String(card.text || "").trim())
      .filter(Boolean);
    if (!picked.length) return false;
    const text = multilineJoin(picked);
    const now = Date.now();
    state.moments.unshift({
      id: uid("moment_"),
      author: "other",
      text,
      images: [],
      cardSnapshot: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: 0,
      partnerReactAt: 0,
      partnerReactedAt: 0,
      partnerCommentAt: 0,
      partnerCommentedAt: 0,
      likeList: [],
      comments: []
    });
    state.moments = state.moments.slice(0, 400);
    state.momentsMeta.seededPartner = true;
    state.momentsMeta.lastPartnerAt = now;
    state.momentsMeta.nextPartnerAt = now + randInt(8 * 3600000, 24 * 3600000);
    markModule("moments");
    return true;
  }

  function maybeGeneratePartnerMoment(seed = false) {
    if (!partnerIsVisible()) return false;
    const meta = state.momentsMeta;
    const now = Date.now();
    const hasPartnerPost = state.moments.some((post) => post.author === "other" && !post.deletedAt);
    if (seed && !meta.seededPartner && !hasPartnerPost) {
      if (createPartnerMoment()) return true;
    }
    if (!meta.nextPartnerAt) {
      meta.seededPartner = meta.seededPartner || hasPartnerPost;
      meta.nextPartnerAt = now + randInt(8 * 3600000, 24 * 3600000);
      markModule("moments");
      return false;
    }
    if (meta.nextPartnerAt > now) return false;
    meta.nextPartnerAt = now + randInt(8 * 3600000, 24 * 3600000);
    if (Math.random() < 0.62 && createPartnerMoment()) return true;
    markModule("moments");
    return false;
  }

  function partnerLikeMoment(post, now) {
    const partner = state.profile.partner || {};
    const byName = partner.name || "对方";
    post.likeList = Array.isArray(post.likeList) ? post.likeList : [];
    if (!post.likeList.some((like) => like.byId === "partner")) {
      post.likeList.push({
        id: uid("like_"),
        byId: "partner",
        byName,
        at: now
      });
    }
    post.partnerReactAt = 0;
    post.partnerReactedAt = now;
    // 点赞和评论分开：点完赞后 10 秒到 1 分钟再评论。
    post.partnerCommentAt = now + randInt(10 * 1000, 55 * 1000);
    post.updatedAt = now;
  }

  function pickMomentPartnerText(post) {
    const pool = eligibleCards();
    if (!pool.length) return "";
    const used = new Set((post.comments || [])
      .filter((comment) => comment.byId === "partner")
      .map((comment) => String(comment.text || "").trim())
      .filter(Boolean));
    const fresh = pool.filter((card) => {
      const text = String(card.text || "").trim();
      return text && !used.has(text);
    });
    const card = pick(fresh.length ? fresh : pool);
    return String(card.text || "").trim().slice(0, 1200);
  }

  function partnerCommentMoment(post, now) {
    const partner = state.profile.partner || {};
    const byName = partner.name || "对方";
    post.comments = Array.isArray(post.comments) ? post.comments : [];
    if (!post.comments.some((comment) => comment.byId === "partner" && !comment.replyTo)) {
      const text = pickMomentPartnerText(post);
      if (text) {
        post.comments.push({
          id: uid("comment_"),
          byId: "partner",
          byName,
          at: now,
          type: "text",
          text,
          image: null,
          sticker: null,
          replyTo: "",
          replyToName: "",
          replyAt: 0,
          repliedAt: 0
        });
      }
    }
    post.partnerCommentAt = 0;
    post.partnerCommentedAt = now;
    post.updatedAt = now;
  }

  function partnerReplyToComment(post, comment, now) {
    const partner = state.profile.partner || {};
    const byName = partner.name || "对方";
    const text = pickMomentPartnerText(post);
    if (!text) return false;
    post.comments = Array.isArray(post.comments) ? post.comments : [];
    if (post.comments.some((item) => item.byId === "partner" && item.replyTo === comment.id)) {
      comment.repliedAt = now;
      comment.replyAt = 0;
      return false;
    }
    post.comments.push({
      id: uid("comment_"),
      byId: "partner",
      byName,
      at: now,
      type: "text",
      text,
      image: null,
      sticker: null,
      replyTo: comment.id,
      replyToName: comment.byName || state.profile.user.name || "我",
      replyAt: 0,
      repliedAt: 0
    });
    comment.replyAt = 0;
    comment.repliedAt = now;
    post.updatedAt = now;
    return true;
  }

  function processMomentReactions() {
    const now = Date.now();
    let changed = false;
    state.moments.forEach((post) => {
      if (!post || post.deletedAt) return;
      post.likeList = Array.isArray(post.likeList) ? post.likeList : [];
      post.comments = Array.isArray(post.comments) ? post.comments : [];

      if (post.author === "user") {
        const hasPartnerLike = post.likeList.some((like) => like.byId === "partner");
        const mainPartnerComment = post.comments.find((comment) => comment.byId === "partner" && !comment.replyTo);

        if (hasPartnerLike && !post.partnerReactedAt) {
          post.partnerReactedAt = now;
          changed = true;
        }
        if (mainPartnerComment && !post.partnerCommentedAt) {
          post.partnerCommentedAt = mainPartnerComment.at || now;
          changed = true;
        }
        if (!hasPartnerLike) {
          if (!post.partnerReactAt) {
            post.partnerReactAt = now + randInt(30 * 1000, 90 * 1000);
            changed = true;
            return;
          }
          if (post.partnerReactAt <= now) {
            partnerLikeMoment(post, now);
            changed = true;
          }
          return;
        }
        if (!mainPartnerComment && !post.partnerCommentedAt) {
          if (!post.partnerCommentAt) {
            post.partnerCommentAt = now + randInt(10 * 1000, 55 * 1000);
            changed = true;
            return;
          }
          if (post.partnerCommentAt <= now) {
            partnerCommentMoment(post, now);
            changed = true;
          }
        }
        return;
      }

      if (post.author === "other") {
        post.comments.forEach((comment) => {
          if (!comment || comment.byId !== "self" || comment.repliedAt) return;
          const reply = post.comments.find((item) => item.byId === "partner" && item.replyTo === comment.id);
          if (reply) {
            comment.repliedAt = reply.at || now;
            comment.replyAt = 0;
            changed = true;
            return;
          }
          if (!comment.replyAt) return;
          if (comment.replyAt <= now) {
            if (partnerReplyToComment(post, comment, now)) changed = true;
          }
        });
      }
    });
    if (changed) {
      markModule("moments");
      if (currentApp === "moments") renderMoments();
    }
    return changed;
  }

  function toggleMomentLike(postId) {
    const post = state.moments.find((item) => item.id === postId);
    if (!post) return;
    const index = post.likeList.findIndex((like) => like.byId === "self");
    if (index >= 0) post.likeList.splice(index, 1);
    else {
      post.likeList.push({
        id: uid("like_"),
        byId: "self",
        byName: state.profile.user.name || "我",
        at: Date.now()
      });
    }
    post.updatedAt = Date.now();
    markModule("moments");
    renderMoments();
  }

  function momentCommentDockElements() {
    const dock = $("#moment-comment-dock");
    if (!dock) return null;
    return {
      dock,
      input: $("#moment-comment-dock-input", dock),
      send: $("[data-moment-comment-send]", dock),
      preview: $("[data-moment-comment-preview]", dock),
      add: $("[data-moment-comment-media]", dock)
    };
  }

  function updateMomentCommentDockPreview() {
    const els = momentCommentDockElements();
    if (!els) return;
    const ctx = momentsUi.comment;
    const media = ctx && (ctx.image || ctx.sticker);
    els.preview.hidden = !media;
    els.preview.innerHTML = media ? `
      <span class="moment-comment-dock-chip">
        <img src="${escapeAttr(media.src)}" alt="">
        <button type="button" data-moment-comment-remove-media aria-label="移除">${icons.close}</button>
      </span>
    ` : "";
    els.send.disabled = !ctx || (!media && !els.input.value.trim());
  }

  function openMomentComments(postId) {
    const post = state.moments.find((item) => item.id === postId);
    if (!post) return;
    momentsUi.comment = { postId, image: null, sticker: null };
    const els = momentCommentDockElements();
    if (!els) return;
    els.dock.hidden = false;
    $("#moments-content")?.classList.add("has-comment-dock");
    els.input.value = "";
    els.input.style.height = "auto";
    els.preview.hidden = true;
    els.preview.innerHTML = "";
    els.send.disabled = true;
    const postEl = $$(".moment-post").find((el) => el.dataset.momentId === postId);
    requestAnimationFrame(() => {
      postEl?.scrollIntoView({ block: "center", behavior: "smooth" });
      setTimeout(() => els.input.focus({ preventScroll: true }), 240);
    });
  }

  function closeMomentCommentDock() {
    if (!momentsUi.comment) return;
    momentsUi.comment = null;
    const els = momentCommentDockElements();
    if (els) {
      els.dock.hidden = true;
      els.input.blur();
      els.preview.hidden = true;
      els.preview.innerHTML = "";
    }
    $("#moments-content")?.classList.remove("has-comment-dock");
  }

  function sendMomentComment() {
    const ctx = momentsUi.comment;
    if (!ctx) return;
    const post = state.moments.find((item) => item.id === ctx.postId);
    if (!post) return closeMomentCommentDock();
    const els = momentCommentDockElements();
    const text = els ? els.input.value.trim() : "";
    const type = ctx.image ? "image" : ctx.sticker ? "sticker" : "text";
    if (type === "text" && !text) return showToast("写点什么吧");
    const now = Date.now();
    const comment = {
      id: uid("comment_"),
      byId: "self",
      byName: state.profile.user.name || "我",
      at: now,
      type,
      text: type === "text" ? text.slice(0, 1200) : "",
      image: type === "image" ? ctx.image : null,
      sticker: type === "sticker" ? ctx.sticker : null,
      replyTo: "",
      replyToName: "",
      replyAt: 0,
      repliedAt: 0
    };
    if (post.author === "other" && eligibleCards().length) {
      comment.replyAt = now + randInt(20 * 1000, 3 * 60 * 1000);
    }
    post.comments = Array.isArray(post.comments) ? post.comments : [];
    post.comments.push(comment);
    post.updatedAt = now;
    markModule("moments");
    closeMomentCommentDock();
    renderMoments();
    showToast("已评论");
  }

  function pickMomentCommentImage() {
    const ctx = momentsUi.comment;
    if (!ctx) return;
    chooseFile("image/*", async (file) => {
      try {
        const image = await compressImageFile(file, 1000, 520000);
        if (!momentsUi.comment || momentsUi.comment !== ctx) return;
        momentsUi.comment.image = image;
        momentsUi.comment.sticker = null;
        updateMomentCommentDockPreview();
      } catch (error) {
        showToast("图片读取失败");
      }
    });
  }

  function openMomentCommentStickerPicker() {
    if (!momentsUi.comment) return;
    const api = showSheet({
      title: "选择表情",
      className: "modal-sheet--tall",
      body: `
        <div class="sticker-grid">
          ${BUILTIN_STICKERS.map((sticker) => `
            <button type="button" class="sticker-choice" data-comment-sticker="${sticker.id}">
              <img src="${escapeAttr(sticker.src)}" alt="${escapeAttr(sticker.name)}" loading="lazy">
            </button>
          `).join("")}
          ${state.stickers.custom.map((sticker) => `
            <button type="button" class="sticker-choice" data-comment-custom-sticker="${sticker.id}">
              <img src="${escapeAttr(sticker.src)}" alt="${escapeAttr(sticker.name)}" loading="lazy">
            </button>
          `).join("")}
        </div>
      `,
      onMount: (body) => {
        $$("[data-comment-sticker]", body).forEach((button) => {
          button.addEventListener("click", () => {
            if (!momentsUi.comment) return;
            momentsUi.comment.sticker = builtinStickerById(button.dataset.commentSticker);
            momentsUi.comment.image = null;
            updateMomentCommentDockPreview();
            api.close();
            setTimeout(() => $("#moment-comment-dock-input")?.focus({ preventScroll: true }), 80);
          });
        });
        $$("[data-comment-custom-sticker]", body).forEach((button) => {
          button.addEventListener("click", () => {
            if (!momentsUi.comment) return;
            momentsUi.comment.sticker = customStickerById(button.dataset.commentCustomSticker);
            momentsUi.comment.image = null;
            updateMomentCommentDockPreview();
            api.close();
            setTimeout(() => $("#moment-comment-dock-input")?.focus({ preventScroll: true }), 80);
          });
        });
      }
    });
    return api;
  }

  function bindMomentCommentDock() {
    const els = momentCommentDockElements();
    if (!els) return;
    const sync = () => {
      els.send.disabled = !momentsUi.comment || (!els.input.value.trim() && !(momentsUi.comment.image || momentsUi.comment.sticker));
    };
    els.input.addEventListener("input", () => {
      els.input.style.height = "auto";
      els.input.style.height = `${Math.min(els.input.scrollHeight, 96)}px`;
      sync();
    });
    els.input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMomentComment();
      } else if (event.key === "Escape") {
        closeMomentCommentDock();
      }
    });
    els.send.addEventListener("click", sendMomentComment);
    els.add.addEventListener("click", () => {
      showActions("添加内容", [
        { label: "图片", icon: icons.camera, onClick: pickMomentCommentImage },
        { label: "表情", icon: icons.spark, onClick: openMomentCommentStickerPicker }
      ]);
    });
    els.preview.addEventListener("click", (event) => {
      if (!event.target.closest("[data-moment-comment-remove-media]")) return;
      if (!momentsUi.comment) return;
      momentsUi.comment.image = null;
      momentsUi.comment.sticker = null;
      updateMomentCommentDockPreview();
    });
    document.addEventListener("click", (event) => {
      if (!momentsUi.comment) return;
      if (event.target.closest("#moment-comment-dock")) return;
      if (event.target.closest(".modal-sheet") || event.target.closest(".modal-backdrop")) return;
      if (event.target.closest("[data-moment-comment]")) return;
      closeMomentCommentDock();
    });
  }

  function deleteMoment(postId) {
    const post = state.moments.find((item) => item.id === postId);
    if (!post) return;
    confirmSheet({
      title: "删除朋友圈",
      message: "这条朋友圈会被删除。",
      confirmText: "删除",
      danger: true
    }).then((ok) => {
      if (!ok) return;
      post.deletedAt = Date.now();
      post.updatedAt = post.deletedAt;
      markModule("moments");
      renderMoments();
      showToast("已删除");
    });
  }

  function bindMoments() {
    $("#moment-add")?.addEventListener("click", () => openMomentCompose());
    bindMomentCommentDock();
    $("#moments-content")?.addEventListener("scroll", () => {
      $$(".moment-popover").forEach((item) => { item.hidden = true; });
    }, { passive: true });
    $("#moments-content")?.addEventListener("click", (event) => {
      const profileTarget = event.target.closest("[data-profile]");
      if (profileTarget) {
        event.preventDefault();
        openPersonProfile(profileTarget.dataset.profile);
        return;
      }
      const trigger = event.target.closest("[data-moment-actions]");
      if (trigger) {
        const popover = trigger.closest(".moment-post")?.querySelector(".moment-popover");
        const wasOpen = !!(popover && !popover.hidden);
        $$(".moment-popover").forEach((item) => { item.hidden = true; });
        if (popover) popover.hidden = wasOpen;
        return;
      }
      if (!event.target.closest(".moment-popover")) {
        $$(".moment-popover").forEach((item) => { item.hidden = true; });
      }
      const like = event.target.closest("[data-moment-like]");
      if (like) return toggleMomentLike(like.dataset.momentLike);
      const comment = event.target.closest("[data-moment-comment]");
      if (comment) return openMomentComments(comment.dataset.momentComment);
      const remove = event.target.closest("[data-moment-delete]");
      if (remove) return deleteMoment(remove.dataset.momentDelete);
      const image = event.target.closest("[data-moment-image]");
      if (image) return openImagePreview(image.dataset.momentImage);
      if (event.target.closest("[data-moments-more]")) {
        momentsUi.limit += 6;
        return renderMoments();
      }
      if (event.target.closest("[data-moment-compose]")) return openMomentCompose();
      if (event.target.closest("[data-moment-cover]")) return openMomentCoverSettings();
    });
  }

  /* ————— 日历 · 经期 / 待办 / 倒数日 ————— */

  let calendarUi = {
    month: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    selected: ""
  };
  let calendarPromptOpen = false;

  const CALENDAR_WEEK_LABELS = ["日", "一", "二", "三", "四", "五", "六"];
  const CALENDAR_PRIORITY_LABELS = { high: "高", normal: "中", low: "低" };
  const CALENDAR_MOODS = [
    { id: "happy", label: "开心" },
    { id: "calm", label: "平静" },
    { id: "tired", label: "疲惫" },
    { id: "low", label: "低落" },
    { id: "angry", label: "烦躁" },
    { id: "love", label: "心动" }
  ];

  function calendarShortDate(key) {
    const date = calendarDateOf(key);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }

  function calendarWeekdayLabel(key) {
    return `星期${CALENDAR_WEEK_LABELS[calendarDateOf(key).getDay()]}`;
  }

  // 一段经期在日历上的覆盖范围。未填写结束日期时，最多显示 14 天，避免一条旧记录铺满整月。
  function calendarPeriodRange(period) {
    const settings = state.calendar.settings;
    if (period.end) return { start: period.start, end: period.end };
    const today = calendarTodayKey();
    const cap = calendarAddDays(period.start, 13);
    if (today < period.start) return { start: period.start, end: period.start };
    return { start: period.start, end: today < cap ? today : cap };
  }

  function calendarPeriodOnDay(key) {
    const matches = state.calendar.periods
      .map((period) => ({ period, range: calendarPeriodRange(period) }))
      .filter((item) => key >= item.range.start && key <= item.range.end)
      .sort((a, b) => a.period.start.localeCompare(b.period.start));
    return matches.length ? matches[matches.length - 1] : null;
  }

  function calendarOpenPeriodBefore(key) {
    return state.calendar.periods
      .filter((period) => !period.end && period.start <= key)
      .sort((a, b) => a.start.localeCompare(b.start))
      .pop() || null;
  }

  // 根据最近一次经期开始日 + 周期长度推算下一次经期。
  function calendarPrediction() {
    const periods = state.calendar.periods.slice().sort((a, b) => a.start.localeCompare(b.start));
    const last = periods[periods.length - 1];
    if (!last) return null;
    const start = calendarAddDays(last.start, state.calendar.settings.cycleLength);
    return {
      start,
      end: calendarAddDays(start, state.calendar.settings.periodLength - 1),
      source: last
    };
  }

  function calendarPredictionOnDay(key) {
    const prediction = calendarPrediction();
    if (!prediction) return null;
    if (key < prediction.start || key > prediction.end) return null;
    return {
      prediction,
      dayIndex: calendarDiffDays(prediction.start, key) + 1
    };
  }

  function calendarPeriodHint() {
    const today = calendarTodayKey();
    const active = calendarPeriodOnDay(today);
    if (active) {
      const dayNo = calendarDiffDays(active.period.start, today) + 1;
      const left = calendarDiffDays(today, active.range.end);
      return {
        className: " is-active",
        text: `经期中 · 第 ${dayNo} 天${left > 0 ? ` · 预计还有 ${left} 天结束` : ""}`
      };
    }
    const periods = state.calendar.periods.slice().sort((a, b) => a.start.localeCompare(b.start));
    const last = periods[periods.length - 1];
    if (!last) {
      return { className: " is-empty", text: "还没有经期记录，点选日期开始记录" };
    }
    const predictedStart = calendarAddDays(last.start, state.calendar.settings.cycleLength);
    const days = calendarDiffDays(today, predictedStart);
    if (days > 0) {
      return {
        className: " is-upcoming",
        text: `预计 ${days} 天后来临 · ${calendarShortDate(predictedStart)}`
      };
    }
    if (days === 0) {
      return { className: " is-today", text: "预计今天来临，注意休息" };
    }
    return {
      className: " is-late",
      text: `预计经期已推迟 ${Math.abs(days)} 天，可记录新的开始`
    };
  }

  function calendarTodosFor(key) {
    return state.calendar.todos
      .filter((todo) => !todo.deletedAt && todo.date === key)
      .sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        return b.createdAt - a.createdAt;
      });
  }

  function calendarCountdownsFor(key) {
    return state.calendar.countdowns
      .filter((item) => !item.deletedAt && item.date === key)
      .sort((a, b) => a.createdAt - b.createdAt);
  }

  function calendarMoodFor(key) {
    return state.calendar.moods.find((item) => item.date === key) || null;
  }

  function calendarMoodLabel(mood) {
    return (CALENDAR_MOODS.find((item) => item.id === mood) || {}).label || "";
  }

  function calendarMoodMarkup(key) {
    const mood = calendarMoodFor(key);
    return `
      <div class="calendar-sheet-block calendar-mood-block">
        <div class="calendar-sheet-title">心情 <span>${mood ? "已记录" : "可选"}</span></div>
        <div class="calendar-mood-picker">
          ${CALENDAR_MOODS.map((item) => `
            <button type="button" class="calendar-mood is-${item.id}${mood && mood.mood === item.id ? " is-active" : ""}" data-calendar-mood="${item.id}">
              <i></i><span>${item.label}</span>
            </button>
          `).join("")}
        </div>
        <input type="hidden" id="calendar-mood-value" value="${mood ? mood.mood : ""}">
        <input class="calendar-input" id="calendar-mood-note" type="text" maxlength="160" placeholder="写一句今天的心情…" value="${mood ? escapeAttr(mood.note || "") : ""}" autocomplete="off">
        <div class="calendar-mood-actions">
          <button type="button" class="calendar-add-button" data-calendar-mood-save>${mood ? "更新心情" : "记录心情"}</button>
          ${mood ? `<button type="button" class="calendar-mood-clear" data-calendar-mood-clear>清除</button>` : ""}
        </div>
      </div>
    `;
  }

  function saveCalendarMood(key, mood, note) {
    if (!CALENDAR_MOODS.some((item) => item.id === mood)) return false;
    const now = Date.now();
    const entry = state.calendar.moods.find((item) => item.date === key);
    if (entry) {
      entry.mood = mood;
      entry.note = String(note || "").trim().slice(0, 160);
      entry.updatedAt = now;
    } else {
      state.calendar.moods.push({
        id: uid("mood_"),
        date: key,
        mood,
        note: String(note || "").trim().slice(0, 160),
        createdAt: now,
        updatedAt: now
      });
    }
    state.calendar.moods = state.calendar.moods.slice(-1000);
    saveState();
    showToast("心情已记录");
    return true;
  }

  function clearCalendarMood(key) {
    const before = state.calendar.moods.length;
    state.calendar.moods = state.calendar.moods.filter((item) => item.date !== key);
    if (state.calendar.moods.length === before) return false;
    saveState();
    showToast("心情已清除");
    return true;
  }

  function calendarCountdownsAll() {
    const today = calendarTodayKey();
    return state.calendar.countdowns
      .filter((item) => !item.deletedAt)
      .sort((a, b) => {
        const aFuture = a.date >= today;
        const bFuture = b.date >= today;
        if (aFuture !== bFuture) return aFuture ? -1 : 1;
        return aFuture ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
      });
  }

  function calendarCountdownDaysText(key) {
    const days = calendarDiffDays(calendarTodayKey(), key);
    if (days > 0) return `还有 ${days} 天`;
    if (days === 0) return "今天";
    return `已过 ${Math.abs(days)} 天`;
  }

  function calendarCountdownStripMarkup() {
    const items = calendarCountdownsAll().slice(0, 4);
    const today = calendarTodayKey();
    return `
      <div class="calendar-countdown-board">
        <div class="calendar-countdown-head">
          <span>最近倒数日</span>
          <button type="button" class="calendar-mini-add" data-calendar-quick-countdown>${icons.plus}<span>添加</span></button>
        </div>
        <div class="calendar-countdown-strip">
          ${items.length ? items.map((item) => `
            <button type="button" class="calendar-countdown-chip${item.date === today ? " is-today" : ""}${item.date < today ? " is-past" : ""}" data-calendar-countdown-open="${item.date}">
              <span class="calendar-chip-date">${calendarDateOf(item.date).getMonth() + 1}/${calendarDateOf(item.date).getDate()}</span>
              <b>${escapeHTML(item.title)}</b>
              <small>${calendarCountdownDaysText(item.date)}</small>
            </button>
          `).join("") : `
            <button type="button" class="calendar-countdown-chip is-empty" data-calendar-quick-countdown>
              <span>添加一个重要日子</span>
            </button>
          `}
        </div>
      </div>
    `;
  }

  function calendarGridMarkup() {
    const year = calendarUi.month.getFullYear();
    const month = calendarUi.month.getMonth();
    const today = calendarTodayKey();
    const offset = new Date(year, month, 1, 12).getDay();
    const periodMap = new Map();
    state.calendar.periods.forEach((period) => {
      const range = calendarPeriodRange(period);
      let cursor = range.start;
      let guard = 0;
      while (cursor <= range.end && guard < 60) {
        periodMap.set(cursor, { period, range });
        cursor = calendarAddDays(cursor, 1);
        guard += 1;
      }
    });
    const prediction = calendarPrediction();
    const predictedMap = new Set();
    if (prediction) {
      let cursor = prediction.start;
      let guard = 0;
      while (cursor <= prediction.end && guard < 30) {
        if (!periodMap.has(cursor)) predictedMap.add(cursor);
        cursor = calendarAddDays(cursor, 1);
        guard += 1;
      }
    }
    const todoMap = new Map();
    state.calendar.todos.forEach((todo) => {
      if (todo.deletedAt) return;
      const entry = todoMap.get(todo.date) || { total: 0, pending: 0 };
      entry.total += 1;
      if (!todo.done) entry.pending += 1;
      todoMap.set(todo.date, entry);
    });
    const countdownMap = new Map();
    state.calendar.countdowns.forEach((item) => {
      if (item.deletedAt) return;
      const list = countdownMap.get(item.date) || [];
      list.push(item);
      countdownMap.set(item.date, list);
    });
    const moodMap = new Map();
    state.calendar.moods.forEach((item) => {
      moodMap.set(item.date, item);
    });

    const cells = [];
    for (let index = 0; index < 42; index += 1) {
      const date = new Date(year, month, 1 - offset + index, 12);
      const key = calendarKeyOf(date);
      const inMonth = date.getMonth() === month;
      const periodEntry = periodMap.get(key);
      const todoStats = todoMap.get(key) || { total: 0, pending: 0 };
      const countdowns = countdownMap.get(key) || [];
      const mood = moodMap.get(key);
      const classes = ["calendar-day"];
      if (!inMonth) classes.push("is-outside");
      if (key === today) classes.push("is-today");
      if (key === calendarUi.selected) classes.push("is-selected");
      if (mood) classes.push("has-mood");
      if (periodEntry) {
        classes.push("is-period");
        if (key === periodEntry.range.start) classes.push("is-period-start");
        if (key === periodEntry.range.end) classes.push("is-period-end");
      }
      if (predictedMap.has(key)) classes.push("is-predicted");
      if (todoStats.pending > 0) classes.push("has-todos");
      if (todoStats.total > 0 && todoStats.pending === 0) classes.push("is-todos-done");
      if (countdowns.length) classes.push("has-countdown");
      const aria = [`${date.getMonth() + 1}月${date.getDate()}日`, calendarWeekdayLabel(key)];
      if (periodEntry) aria.push(`经期第 ${calendarDiffDays(periodEntry.period.start, key) + 1} 天`);
      if (predictedMap.has(key)) aria.push("预计经期");
      if (todoStats.pending) aria.push(`${todoStats.pending} 个待办`);
      if (countdowns.length) aria.push(`倒数日 ${countdowns.map((item) => item.title).join("、")}`);
      if (mood) aria.push(`心情${calendarMoodLabel(mood.mood)}`);
      cells.push(`
        <button type="button" class="${classes.join(" ")}" data-calendar-day="${key}" aria-label="${escapeAttr(aria.join("，"))}">
          <span class="calendar-day-num">${date.getDate()}</span>
          <span class="calendar-day-marks">
            ${mood ? `<span class="calendar-day-mood is-${mood.mood}"></span>` : ""}
            ${countdowns.length ? `<span class="calendar-day-countdown">倒${countdowns.length > 1 ? countdowns.length : ""}</span>` : ""}
            ${todoStats.total ? `<span class="calendar-day-badge${todoStats.pending ? "" : " is-done"}">${todoStats.pending || "✓"}</span>` : ""}
          </span>
        </button>
      `);
    }
    return `<div class="calendar-grid" role="grid" aria-label="${year} 年 ${month + 1} 月">${cells.join("")}</div>`;
  }

  function calendarTodayStripMarkup() {
    const key = calendarTodayKey();
    const date = calendarDateOf(key);
    const pending = calendarTodosFor(key).filter((todo) => !todo.done);
    const period = calendarPeriodOnDay(key);
    const countdowns = calendarCountdownsFor(key);
    const mood = calendarMoodFor(key);
    const bits = [];
    if (mood) bits.push(`心情：${calendarMoodLabel(mood.mood)}${mood.note ? ` · ${mood.note}` : ""}`);
    if (period) bits.push(`经期第 ${calendarDiffDays(period.period.start, key) + 1} 天`);
    if (pending.length) bits.push(`${pending.length} 个待办未完成`);
    if (countdowns.length) bits.push(`倒数日：${countdowns.map((item) => item.title).join("、")}`);
    if (!bits.length) bits.push("今天还没有安排，点击添加");
    return `
      <button type="button" class="calendar-today-strip" data-calendar-open-today>
        <span class="calendar-today-date"><b>${date.getDate()}</b><small>${date.getMonth() + 1}月</small></span>
        <span class="calendar-today-copy">
          <b>今天 · ${calendarWeekdayLabel(key)}</b>
          <span>${escapeHTML(bits.join(" · "))}</span>
        </span>
        <span class="calendar-today-arrow">${icons.chevronRight}</span>
      </button>
    `;
  }

  function renderCalendar() {
    const container = $("#calendar-content");
    if (!container) return;
    const year = calendarUi.month.getFullYear();
    const month = calendarUi.month.getMonth();
    const hint = calendarPeriodHint();
    container.innerHTML = `
      <div class="calendar-board">
        <div class="calendar-month-row">
          <button type="button" class="calendar-nav" data-calendar-prev aria-label="上个月">${icons.chevron}</button>
          <div class="calendar-month-copy">
            <button type="button" class="calendar-month-button" data-calendar-jump aria-label="快速查阅日期">
              <b>${year} 年 ${month + 1} 月</b>
              <span class="calendar-month-jump">${icons.chevronRight}</span>
            </button>
            <span class="calendar-cycle-label">周期 ${state.calendar.settings.cycleLength} 天</span>
          </div>
          <button type="button" class="calendar-nav" data-calendar-next aria-label="下个月">${icons.chevronRight}</button>
        </div>
        <div class="calendar-period-hint${hint.className}">${escapeHTML(hint.text)}</div>
        ${calendarCountdownStripMarkup()}
        <div class="calendar-weekdays">
          ${CALENDAR_WEEK_LABELS.map((label) => `<span>${label}</span>`).join("")}
        </div>
        ${calendarGridMarkup()}
        <div class="calendar-legend">
          <span><i class="is-period"></i>经期</span>
          <span><i class="is-predicted"></i>预计</span>
          <span><i class="is-todo"></i>待办</span>
          <span><i class="is-countdown"></i>倒数</span>
        </div>
        ${calendarTodayStripMarkup()}
      </div>
    `;
  }

  function shiftCalendarMonth(delta) {
    calendarUi.month = new Date(calendarUi.month.getFullYear(), calendarUi.month.getMonth() + delta, 1);
    renderCalendar();
  }

  function goToCalendarDate(key) {
    if (!calendarIsKey(key)) return;
    const date = calendarDateOf(key);
    calendarUi.month = new Date(date.getFullYear(), date.getMonth(), 1);
    calendarUi.selected = key;
    renderCalendar();
    openCalendarDay(key);
  }

  function markCalendarPeriodStart(key) {
    if (calendarPeriodOnDay(key)) {
      showToast("这一天已经在一段经期中");
      return false;
    }
    const open = state.calendar.periods
      .filter((period) => !period.end && period.start < key)
      .sort((a, b) => a.start.localeCompare(b.start))
      .pop();
    const now = Date.now();
    if (open) {
      const closeAt = calendarAddDays(key, -1);
      if (closeAt >= open.start) {
        open.end = closeAt;
        open.updatedAt = now;
      }
    }
    state.calendar.periods.push({
      id: uid("period_"),
      start: key,
      end: null,
      createdAt: now,
      updatedAt: now
    });
    state.calendar.periods.sort((a, b) => a.start.localeCompare(b.start));
    saveState();
    showToast("已标记经期开始");
    return true;
  }

  function markCalendarPeriodEnd(key) {
    const open = calendarOpenPeriodBefore(key);
    if (!open) {
      showToast("没有进行中的经期记录");
      return false;
    }
    open.end = key;
    open.updatedAt = Date.now();
    saveState();
    showToast("已标记经期结束");
    return true;
  }

  function removeCalendarPeriodRecord(periodId) {
    const period = state.calendar.periods.find((item) => item.id === periodId);
    if (!period) return;
    confirmSheet({
      title: "取消经期记录",
      message: `将删除 ${calendarShortDate(period.start)}${period.end ? ` — ${calendarShortDate(period.end)}` : ""} 的经期记录。`,
      confirmText: "删除",
      danger: true
    }).then((ok) => {
      if (!ok) return;
      state.calendar.periods = state.calendar.periods.filter((item) => item.id !== periodId);
      saveState();
      renderCalendar();
      showToast("经期记录已取消");
    });
  }

  function calendarTodoRowMarkup(todo) {
    return `
      <div class="calendar-todo${todo.done ? " is-done" : ""}">
        <button type="button" class="calendar-todo-check" data-calendar-todo-toggle="${todo.id}" aria-label="${todo.done ? "标记为未完成" : "标记为完成"}">${todo.done ? icons.check : ""}</button>
        <div class="calendar-todo-copy">
          <span>${escapeHTML(todo.text)}</span>
          <i class="calendar-priority is-${todo.priority}">${CALENDAR_PRIORITY_LABELS[todo.priority] || "中"}</i>
        </div>
        <button type="button" class="calendar-row-delete" data-calendar-todo-delete="${todo.id}" aria-label="删除待办">${icons.trash}</button>
      </div>
    `;
  }

  function calendarDaySheetMarkup(key) {
    const date = calendarDateOf(key);
    const actual = calendarPeriodOnDay(key);
    const open = calendarOpenPeriodBefore(key);
    const predicted = calendarPredictionOnDay(key);
    const todos = calendarTodosFor(key);
    const pending = todos.filter((todo) => !todo.done).length;
    const countdowns = calendarCountdownsFor(key);
    const isToday = key === calendarTodayKey();
    let periodStatus = "未标记经期";
    if (actual) {
      periodStatus = actual.period.end
        ? `已记录 · ${calendarShortDate(actual.period.start)} — ${calendarShortDate(actual.period.end)} · 共 ${calendarDiffDays(actual.period.start, actual.period.end) + 1} 天`
        : `经期第 ${calendarDiffDays(actual.period.start, key) + 1} 天 · 尚未结束`;
    } else if (predicted) {
      periodStatus = `预计经期 · 第 ${predicted.dayIndex} 天`;
    }
    return `
      <div class="calendar-day-hero">
        <span class="calendar-day-hero-date">${date.getDate()}</span>
        <button type="button" class="calendar-day-hero-copy" data-calendar-jump aria-label="快速查阅日期">
          <b>${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日 · ${calendarWeekdayLabel(key)}${isToday ? " · 今天" : ""}</b>
          <span>${escapeHTML(periodStatus)}</span>
        </button>
        ${actual ? `<span class="calendar-day-hero-tag">经期</span>` : predicted ? `<span class="calendar-day-hero-tag is-predicted">预计</span>` : ""}
      </div>
      ${calendarMoodMarkup(key)}
      <div class="calendar-sheet-block">
        <div class="calendar-sheet-title">经期</div>
        <div class="calendar-period-buttons">
          <button type="button" data-calendar-period-start ${actual ? "disabled" : ""}>经期开始</button>
          <button type="button" data-calendar-period-end ${open ? "" : "disabled"}>经期结束</button>
        </div>
        <p class="calendar-sheet-note">${actual ? "这一段经期已经记录。如需重新标记，请先取消这段经期。" : predicted ? "这是根据周期推算的预计经期，可在确认后点「经期开始」。" : "记录开始和结束日期后，会自动推算下一次经期。"}</p>
        ${actual ? `<button type="button" class="calendar-remove-period" data-calendar-period-remove="${actual.period.id}">取消这段经期</button>` : ""}
      </div>
      <div class="calendar-sheet-block">
        <div class="calendar-sheet-title">待办 <span>${pending}/${todos.length}</span></div>
        <div class="calendar-todo-form">
          <input class="calendar-input" id="calendar-todo-text" type="text" maxlength="80" placeholder="添加当天的待办…" autocomplete="off">
          <select class="calendar-select" id="calendar-todo-priority" aria-label="优先级">
            <option value="high">高优先级</option>
            <option value="normal" selected>中优先级</option>
            <option value="low">低优先级</option>
          </select>
          <button type="button" class="calendar-add-button" data-calendar-todo-add>添加</button>
        </div>
        <div class="calendar-todo-list">
          ${todos.length ? todos.map(calendarTodoRowMarkup).join("") : `<p class="calendar-sheet-empty">这一天还没有待办。</p>`}
        </div>
      </div>
      <div class="calendar-sheet-block">
        <div class="calendar-sheet-title">倒数日</div>
        <div class="calendar-countdown-form">
          <input class="calendar-input" id="calendar-countdown-title" type="text" maxlength="60" placeholder="考试日 / 纪念日…" autocomplete="off">
          <button type="button" class="calendar-add-button" data-calendar-countdown-add>添加</button>
        </div>
        <div class="calendar-countdown-list">
          ${countdowns.length ? countdowns.map((item) => `
            <div class="calendar-countdown-row">
              <div class="calendar-countdown-copy">
                <b>${escapeHTML(item.title)}</b>
                <span>${calendarCountdownDaysText(item.date)} · ${calendarShortDate(item.date)}</span>
              </div>
              <button type="button" class="calendar-row-delete" data-calendar-countdown-delete="${item.id}" aria-label="删除倒数日">${icons.trash}</button>
            </div>
          `).join("") : `<p class="calendar-sheet-empty">这一天还没有倒数日。</p>`}
        </div>
      </div>
    `;
  }

  function openCalendarDay(key) {
    if (!calendarIsKey(key)) return;
    calendarUi.selected = key;
    const date = calendarDateOf(key);
    calendarUi.month = new Date(date.getFullYear(), date.getMonth(), 1);
    renderCalendar();
    return showSheet({
      title: `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`,
      className: "modal-sheet--tall modal-sheet--calendar-day",
      body: `<div class="calendar-day-sheet" data-calendar-day-sheet="${key}">${calendarDaySheetMarkup(key)}</div>`,
      onMount: (body) => {
        const refresh = (focusTarget = "") => {
          const container = $("[data-calendar-day-sheet]", body);
          if (container) container.innerHTML = calendarDaySheetMarkup(key);
          renderCalendar();
          if (focusTarget) setTimeout(() => $(focusTarget, body)?.focus(), 40);
        };
        body.addEventListener("click", (event) => {
          if (event.target.closest("[data-calendar-jump]")) {
            openCalendarJumpSheet();
            return;
          }
          const moodPick = event.target.closest("[data-calendar-mood]");
          if (moodPick) {
            const picker = moodPick.closest(".calendar-mood-picker");
            $$("[data-calendar-mood]", picker).forEach((button) => {
              button.classList.toggle("is-active", button === moodPick);
            });
            const valueInput = $("#calendar-mood-value", body);
            if (valueInput) valueInput.value = moodPick.dataset.calendarMood;
            return;
          }
          if (event.target.closest("[data-calendar-mood-save]")) {
            const mood = $("#calendar-mood-value", body)?.value || "";
            const note = $("#calendar-mood-note", body)?.value || "";
            if (!mood) return showToast("选一个心情吧");
            saveCalendarMood(key, mood, note);
            refresh();
            return;
          }
          if (event.target.closest("[data-calendar-mood-clear]")) {
            clearCalendarMood(key);
            refresh();
            return;
          }
          if (event.target.closest("[data-calendar-period-start]")) {
            markCalendarPeriodStart(key);
            refresh();
            return;
          }
          if (event.target.closest("[data-calendar-period-end]")) {
            markCalendarPeriodEnd(key);
            refresh();
            return;
          }
          const removePeriod = event.target.closest("[data-calendar-period-remove]");
          if (removePeriod) {
            removeCalendarPeriodRecord(removePeriod.dataset.calendarPeriodRemove);
            return;
          }
          if (event.target.closest("[data-calendar-todo-add]")) {
            const input = $("#calendar-todo-text", body);
            const text = input ? input.value.trim() : "";
            if (!text) return showToast("写点什么吧");
            addCalendarTodo(key, text, $("#calendar-todo-priority", body)?.value || "normal");
            refresh("#calendar-todo-text");
            return;
          }
          const toggleTodo = event.target.closest("[data-calendar-todo-toggle]");
          if (toggleTodo) {
            toggleCalendarTodo(toggleTodo.dataset.calendarTodoToggle);
            refresh();
            return;
          }
          const deleteTodo = event.target.closest("[data-calendar-todo-delete]");
          if (deleteTodo) {
            deleteCalendarTodo(deleteTodo.dataset.calendarTodoDelete);
            refresh();
            return;
          }
          if (event.target.closest("[data-calendar-countdown-add]")) {
            const input = $("#calendar-countdown-title", body);
            const title = input ? input.value.trim() : "";
            if (!title) return showToast("写一个名称吧");
            addCalendarCountdown(key, title);
            refresh("#calendar-countdown-title");
            return;
          }
          const deleteCountdown = event.target.closest("[data-calendar-countdown-delete]");
          if (deleteCountdown) {
            deleteCalendarCountdown(deleteCountdown.dataset.calendarCountdownDelete);
            refresh();
          }
        });
        body.addEventListener("keydown", (event) => {
          if (event.key !== "Enter") return;
          if (event.target.id === "calendar-todo-text") {
            event.preventDefault();
            $("[data-calendar-todo-add]", body)?.click();
          } else if (event.target.id === "calendar-countdown-title") {
            event.preventDefault();
            $("[data-calendar-countdown-add]", body)?.click();
          } else if (event.target.id === "calendar-mood-note") {
            event.preventDefault();
            $("[data-calendar-mood-save]", body)?.click();
          }
        });
      }
    });
  }

  function addCalendarTodo(key, text, priority) {
    const now = Date.now();
    state.calendar.todos.push({
      id: uid("todo_"),
      date: key,
      text: String(text || "").trim().slice(0, 200),
      priority: ["high", "normal", "low"].includes(priority) ? priority : "normal",
      done: false,
      createdAt: now,
      updatedAt: now,
      deletedAt: 0
    });
    state.calendar.todos = state.calendar.todos.slice(-2000);
    saveState();
    showToast("已添加待办");
  }

  function toggleCalendarTodo(id) {
    const todo = state.calendar.todos.find((item) => item.id === id);
    if (!todo) return;
    todo.done = !todo.done;
    todo.updatedAt = Date.now();
    saveState();
    showToast(todo.done ? "已完成" : "已恢复");
  }

  function deleteCalendarTodo(id) {
    const todo = state.calendar.todos.find((item) => item.id === id);
    if (!todo) return;
    todo.deletedAt = Date.now();
    todo.updatedAt = todo.deletedAt;
    state.calendar.todos = state.calendar.todos.filter((item) => !item.deletedAt);
    saveState();
    showToast("待办已删除");
  }

  function addCalendarCountdown(key, title) {
    const now = Date.now();
    state.calendar.countdowns.push({
      id: uid("countdown_"),
      date: key,
      title: String(title || "").trim().slice(0, 60),
      createdAt: now,
      updatedAt: now,
      deletedAt: 0
    });
    state.calendar.countdowns = state.calendar.countdowns.slice(-500);
    saveState();
    showToast("倒数日已添加");
  }

  function deleteCalendarCountdown(id) {
    const item = state.calendar.countdowns.find((entry) => entry.id === id);
    if (!item) return;
    item.deletedAt = Date.now();
    item.updatedAt = item.deletedAt;
    state.calendar.countdowns = state.calendar.countdowns.filter((entry) => !entry.deletedAt);
    saveState();
    showToast("倒数日已删除");
  }

  function openCalendarCountdownSheet(defaultDate = calendarTodayKey()) {
    const initial = calendarIsKey(defaultDate) ? defaultDate : calendarTodayKey();
    const api = showSheet({
      title: "添加倒数日",
      body: `
        <div class="sheet-form">
          <label class="sheet-field">
            <span>名称</span>
            <input class="sheet-input" id="calendar-countdown-name" type="text" maxlength="60" placeholder="考试日 / 纪念日…" autocomplete="off">
          </label>
          <label class="sheet-field">
            <span>日期</span>
            <input class="sheet-input calendar-date-input" id="calendar-countdown-date" type="date" value="${initial}">
          </label>
        </div>
        <p class="calendar-sheet-note">倒数日会显示在对应日期上，并出现在日历顶部的「最近倒数日」。</p>
        <div class="sheet-buttons">
          <button type="button" data-calendar-countdown-cancel>取消</button>
          <button type="button" class="is-primary" data-calendar-countdown-save>添加</button>
        </div>
      `,
      onMount: (body) => {
        $("[data-calendar-countdown-cancel]", body).addEventListener("click", () => api.close());
        $("[data-calendar-countdown-save]", body).addEventListener("click", () => {
          const title = $("#calendar-countdown-name", body).value.trim();
          const date = $("#calendar-countdown-date", body).value;
          if (!title) return showToast("写一个名称吧");
          if (!calendarIsKey(date)) return showToast("请选择日期");
          addCalendarCountdown(date, title);
          api.close();
          const parsed = calendarDateOf(date);
          calendarUi.month = new Date(parsed.getFullYear(), parsed.getMonth(), 1);
          calendarUi.selected = date;
          renderCalendar();
        });
        setTimeout(() => $("#calendar-countdown-name", body)?.focus(), 320);
      }
    });
    return api;
  }

  function openCalendarJumpSheet() {
    const today = calendarTodayKey();
    const initial = calendarUi.selected && calendarIsKey(calendarUi.selected) ? calendarUi.selected : today;
    const quickOptions = [
      { key: calendarAddDays(today, -1), label: "昨天" },
      { key: today, label: "今天" },
      { key: calendarAddDays(today, 1), label: "明天" },
      { key: calendarAddDays(today, 7), label: "一周后" }
    ];
    const api = showSheet({
      title: "快速查阅日期",
      body: `
        <label class="sheet-field">
          <span>选择日期</span>
          <input class="sheet-input" id="calendar-jump-date" type="date" value="${initial}">
        </label>
        <div class="calendar-jump-quick">
          ${quickOptions.map((item) => `
            <button type="button" class="${item.key === initial ? "is-active" : ""}" data-calendar-jump-quick="${item.key}">${item.label}</button>
          `).join("")}
        </div>
        <p class="calendar-sheet-note">选择后会跳到对应月份，并直接打开当天的详情。</p>
        <div class="sheet-buttons">
          <button type="button" data-calendar-jump-cancel>取消</button>
          <button type="button" class="is-primary" data-calendar-jump-go>查看</button>
        </div>
      `,
      onMount: (body) => {
        const input = $("#calendar-jump-date", body);
        const setDate = (key) => {
          if (!calendarIsKey(key)) return;
          if (input) input.value = key;
          $$("[data-calendar-jump-quick]", body).forEach((button) => {
            button.classList.toggle("is-active", button.dataset.calendarJumpQuick === key);
          });
        };
        $$("[data-calendar-jump-quick]", body).forEach((button) => {
          button.addEventListener("click", () => setDate(button.dataset.calendarJumpQuick));
        });
        input?.addEventListener("change", () => setDate(input.value));
        $("[data-calendar-jump-cancel]", body).addEventListener("click", () => api.close());
        $("[data-calendar-jump-go]", body).addEventListener("click", () => {
          const key = input?.value;
          if (!calendarIsKey(key)) return showToast("请选择日期");
          api.close();
          setTimeout(() => goToCalendarDate(key), 220);
        });
      }
    });
    return api;
  }

  function openCalendarCycleSheet() {
    const settings = state.calendar.settings;
    const api = showSheet({
      title: "周期设置",
      body: `
        <div class="sheet-form">
          <label class="sheet-field">
            <span>周期长度</span>
            <div class="calendar-number-field">
              <input class="sheet-input" id="calendar-cycle-length" type="number" inputmode="numeric" min="20" max="45" value="${settings.cycleLength}">
              <span>天</span>
            </div>
          </label>
          <label class="sheet-field">
            <span>经期长度</span>
            <div class="calendar-number-field">
              <input class="sheet-input" id="calendar-period-length" type="number" inputmode="numeric" min="2" max="12" value="${settings.periodLength}">
              <span>天</span>
            </div>
          </label>
        </div>
        <p class="calendar-sheet-note">默认周期 28 天、经期 5 天。下一次经期会根据最近一次记录的开始日期自动推算。</p>
        <div class="sheet-buttons">
          <button type="button" data-calendar-cycle-cancel>取消</button>
          <button type="button" class="is-primary" data-calendar-cycle-save>保存</button>
        </div>
      `,
      onMount: (body) => {
        $("[data-calendar-cycle-cancel]", body).addEventListener("click", () => api.close());
        $("[data-calendar-cycle-save]", body).addEventListener("click", () => {
          settings.cycleLength = clamp(Number($("#calendar-cycle-length", body).value) || 28, 20, 45);
          settings.periodLength = clamp(Number($("#calendar-period-length", body).value) || 5, 2, 12);
          saveState();
          api.close();
          renderCalendar();
          showToast("周期设置已保存");
        });
      }
    });
    return api;
  }

  function calendarPromptLines() {
    const today = calendarTodayKey();
    const lines = [];
    const actualStart = state.calendar.periods.find((period) => period.start === today);
    const prediction = calendarPrediction();
    const predictedToday = prediction && prediction.start === today && !actualStart && !calendarPeriodOnDay(today);
    const pending = calendarTodosFor(today).filter((todo) => !todo.done);
    const countdowns = calendarCountdownsFor(today);
    if (actualStart) {
      lines.push({ type: "period", text: "今天是你的经期第一天，请注意休息，记得保暖。" });
    } else if (predictedToday) {
      lines.push({ type: "period", text: "预计今天是你的经期第一天，注意休息和保暖。" });
    }
    if (pending.length) {
      lines.push({ type: "todo", text: `你还有 ${pending.length} 个待办未完成。` });
    }
    if (countdowns.length) {
      lines.push({
        type: "countdown",
        text: countdowns.length === 1
          ? `今天是「${countdowns[0].title}」。`
          : `今天有 ${countdowns.length} 个倒数日：${countdowns.map((item) => item.title).join("、")}。`
      });
    }
    return lines;
  }

  function maybeShowCalendarPrompt() {
    if (!introFinished || calendarPromptOpen) return false;
    if (sheetState || call) return false;
    if (document.visibilityState !== "visible") return false;
    const today = calendarTodayKey();
    const settings = state.calendar.settings;
    if (settings.lastPromptDate === today) return false;
    const now = Date.now();
    if (settings.snoozedUntil && settings.snoozedUntil > now) return false;
    const lines = calendarPromptLines();
    if (!lines.length) return false;

    calendarPromptOpen = true;
    let snoozed = false;
    const markSeen = () => {
      state.calendar.settings.lastPromptDate = today;
      state.calendar.settings.snoozedUntil = 0;
      saveState();
    };
    const api = showSheet({
      title: "今天的小提醒",
      className: "calendar-prompt-sheet",
      body: `
        <div class="calendar-prompt">
          ${lines.map((line) => `
            <div class="calendar-prompt-row is-${line.type}">
              <span class="calendar-prompt-mark"></span>
              <p>${escapeHTML(line.text)}</p>
            </div>
          `).join("")}
        </div>
        <div class="calendar-prompt-actions">
          <button type="button" class="calendar-prompt-later" data-calendar-prompt-later>稍后提醒</button>
          <button type="button" class="calendar-prompt-ok" data-calendar-prompt-ok>确认</button>
          <button type="button" class="is-primary" data-calendar-prompt-go>去处理</button>
        </div>
      `,
      onDismiss: () => {
        calendarPromptOpen = false;
        if (!snoozed) markSeen();
      },
      onMount: (body) => {
        $("[data-calendar-prompt-later]", body).addEventListener("click", () => {
          snoozed = true;
          state.calendar.settings.snoozedUntil = Date.now() + 30 * 60 * 1000;
          saveState();
          calendarPromptOpen = false;
          closeSheet();
          showToast("30 分钟后再提醒你");
        });
        $("[data-calendar-prompt-ok]", body).addEventListener("click", () => {
          markSeen();
          calendarPromptOpen = false;
          closeSheet();
        });
        $("[data-calendar-prompt-go]", body).addEventListener("click", () => {
          markSeen();
          calendarPromptOpen = false;
          closeSheet(true);
          setTimeout(() => {
            if (currentApp !== "calendar") pushNav("calendar");
            setTimeout(() => openCalendarDay(today), 520);
          }, 260);
        });
      }
    });
    if (!api) calendarPromptOpen = false;
    return true;
  }

  function bindCalendar() {
    $("#calendar-settings")?.addEventListener("click", openCalendarCycleSheet);
    $("#calendar-today")?.addEventListener("click", () => {
      const today = calendarTodayKey();
      const date = calendarDateOf(today);
      calendarUi.month = new Date(date.getFullYear(), date.getMonth(), 1);
      calendarUi.selected = today;
      renderCalendar();
      openCalendarDay(today);
    });
    $("#calendar-content")?.addEventListener("click", (event) => {
      if (event.target.closest("[data-calendar-jump]")) {
        openCalendarJumpSheet();
        return;
      }
      const day = event.target.closest("[data-calendar-day]");
      if (day) {
        const key = day.dataset.calendarDay;
        const date = calendarDateOf(key);
        calendarUi.month = new Date(date.getFullYear(), date.getMonth(), 1);
        calendarUi.selected = key;
        renderCalendar();
        openCalendarDay(key);
        return;
      }
      if (event.target.closest("[data-calendar-prev]")) {
        shiftCalendarMonth(-1);
        return;
      }
      if (event.target.closest("[data-calendar-next]")) {
        shiftCalendarMonth(1);
        return;
      }
      if (event.target.closest("[data-calendar-settings]")) {
        openCalendarCycleSheet();
        return;
      }
      if (event.target.closest("[data-calendar-quick-countdown]")) {
        openCalendarCountdownSheet(calendarTodayKey());
        return;
      }
      const countdown = event.target.closest("[data-calendar-countdown-open]");
      if (countdown) {
        goToCalendarDate(countdown.dataset.calendarCountdownOpen);
        return;
      }
      if (event.target.closest("[data-calendar-open-today]")) {
        goToCalendarDate(calendarTodayKey());
      }
    });
  }

  /* ————— 塔罗 · 78 张韦特牌 ————— */

  let tarotUi = {
    deckMode: "tarot", // tarot | lenormand
    spread: "single",
    phase: "idle", // idle | shuffling | fan | result
    picks: [],
    deck: [],
    flying: false,
    timer: 0,
    animating: false,
    shuffleSeed: 0,
    shufflePlan: null,
    shuffleToken: 0,
    vibrateAllowed: false,
    onShuffleComplete: null,
    questions: { tarot: "", lenormand: "" }
  };
  let tarotFanObserver = null;

  const TAROT_SHUFFLE_LIMIT = 30;
  const TAROT_SHUFFLE_CARD_COUNT = 30;
  const TAROT_SHUFFLE_EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
  const TAROT_SHUFFLE_EASE_BACK = "cubic-bezier(0.34, 1.56, 0.64, 1)";

  // 手机端减少同时参与动画的牌数与粒子数，避免洗牌时掉帧。
  function tarotCompactMode() {
    return !!(window.matchMedia && window.matchMedia("(max-width: 820px)").matches);
  }

  function tarotShuffleCardCount() {
    return tarotCompactMode()
      ? 20
      : Math.min(TAROT_SHUFFLE_LIMIT, TAROT_SHUFFLE_CARD_COUNT);
  }

  function tarotParticleCount() {
    return tarotCompactMode() ? 12 : 26;
  }

  function tarotIsLenormand() {
    return tarotUi.deckMode === "lenormand";
  }

  function tarotDeckLabel() {
    return tarotIsLenormand() ? "雷诺曼" : "塔罗";
  }

  function tarotQuestionKey() {
    return tarotIsLenormand() ? "lenormand" : "tarot";
  }

  function tarotQuestion() {
    return String(tarotUi.questions[tarotQuestionKey()] || "").trim();
  }

  function tarotCatalog() {
    if (tarotIsLenormand()) {
      return Array.isArray(window.LENORMAND_CARDS) ? window.LENORMAND_CARDS : [];
    }
    return Array.isArray(window.TAROT_CARDS) ? window.TAROT_CARDS : [];
  }

  function tarotSpreads() {
    const spreads = tarotIsLenormand() ? window.LENORMAND_SPREADS : window.TAROT_SPREADS;
    return spreads && typeof spreads === "object" ? spreads : {};
  }

  function tarotSpread() {
    const spreads = tarotSpreads();
    return spreads[tarotUi.spread] || spreads.single || {
      name: "单张牌",
      subtitle: "每日指引",
      count: 1,
      positions: [{ key: "guide", label: "今日指引" }]
    };
  }

  function tarotBackMarkup() {
    return `<div class="tarot-card-back" aria-hidden="true"></div>`;
  }

  function tarotFrontMarkup(card, reversed) {
    const image = String(card.image || "").trim();
    const reverseClass = reversed ? " is-reversed" : "";
    if (image) {
      return `<div class="tarot-card-front tarot-face--image${reverseClass}"><img src="${escapeAttr(image)}" alt="${escapeAttr(card.name)}"></div>`;
    }
    return `
      <div class="tarot-card-front is-${escapeAttr(card.suit || "major")}${reverseClass}">
        <div class="tarot-face">
          <span class="tarot-face-corner">${escapeHTML(card.rankLabel || String(card.number))}</span>
          <span class="tarot-face-symbol">${escapeHTML(card.symbol || "✦")}</span>
          <b>${escapeHTML(card.name)}</b>
          <small>${escapeHTML(card.suitName || "大阿卡纳")}${card.element ? ` · ${escapeHTML(card.element)}` : ""}</small>
        </div>
      </div>
    `;
  }

  function tarotCardMarkup(pick, revealed) {
    return `
      <div class="tarot-card${revealed ? " is-flipped" : ""}${pick.reversed ? " is-reversed" : ""}" data-tarot-card>
        <div class="tarot-card-inner">
          <div class="tarot-card-face tarot-card-face--back">${tarotBackMarkup()}</div>
          <div class="tarot-card-face tarot-card-face--front">${tarotFrontMarkup(pick.card, pick.reversed)}</div>
        </div>
      </div>
    `;
  }

  function tarotKeywords(pick) {
    return (pick.reversed ? pick.card.reversed : pick.card.upright) || [];
  }

  function tarotCaptionMarkup(pick) {
    return `<b>${escapeHTML(pick.card.name)} · ${pick.reversed ? "逆位" : "正位"}</b><span>${escapeHTML(tarotKeywords(pick).slice(0, 3).join(" · "))}</span>`;
  }

  function tarotFanCount() {
    return Math.max(1, Math.min(78, tarotCatalog().length || 78));
  }

  function tarotFanMarkup(count) {
    return Array.from({ length: count }, (_, index) => `
      <button type="button" class="tarot-fan-card" data-tarot-fan-card="${index}" style="--fan-x:0px;--fan-y:0px;--fan-rot:0deg;--fan-z:${index};" aria-label="选择第 ${index + 1} 张牌">
        ${tarotBackMarkup()}
      </button>
    `).join("");
  }

  // 78 张牌按 3 排 / 26 张做弧形层叠；每排独立计算角度步长，避免横向溢出。
  function layoutTarotFan() {
    const fan = $("#tarot-fan");
    if (!fan) return;
    const cards = $$(".tarot-fan-card", fan);
    if (!cards.length) return;
    const width = fan.clientWidth || 320;
    const sample = cards[0];
    const cardWidth = sample.offsetWidth || 64;
    const cardHeight = sample.offsetHeight || 106;
    const rows = 3;
    const perRow = Math.ceil(cards.length / rows);
    const rowGap = cardHeight * 0.28;
    const maxLift = cardHeight * 0.18;
    const radius = Math.max(width * 0.82, cardWidth * 4.2);

    let cursor = 0;
    for (let row = 0; row < rows; row += 1) {
      const rowCards = cards.slice(cursor, cursor + perRow);
      cursor += rowCards.length;
      if (!rowCards.length) continue;
      // 总弧度上界：容器宽度与“牌宽 × 张数 × 0.42”取较小值，再换算成弧度。
      // 62% 重叠是目标值；当 26 张牌无法在手机宽度内保持 38% 露出时，由容器上界自动收紧。
      const overlapArc = cardWidth * 0.38 * Math.max(0, rowCards.length - 1);
      const targetArc = Math.min(
        width * 0.92,
        cardWidth * rowCards.length * 0.42,
        overlapArc || Number.POSITIVE_INFINITY
      );
      const targetAngle = targetArc / Math.max(1, radius);
      const totalAngle = Math.min(targetAngle, Math.PI * 0.9);
      const stepAngle = rowCards.length > 1 ? totalAngle / (rowCards.length - 1) : 0;
      const rowOffset = (row - (rows - 1) / 2) * rowGap;
      rowCards.forEach((card, index) => {
        const angle = -totalAngle / 2 + stepAngle * index;
        // 弧线横向位置
        const x = Math.sin(angle) * radius;
        // 用 cos 做两端上翘，中间保持基准线
        const lift = (1 - Math.cos(angle)) / Math.max(0.0001, 1 - Math.cos(totalAngle / 2));
        const y = rowOffset - lift * maxLift;
        card.style.setProperty("--fan-x", `${x.toFixed(2)}px`);
        card.style.setProperty("--fan-y", `${y.toFixed(2)}px`);
        card.style.setProperty("--fan-rot", `${(angle * 180 / Math.PI).toFixed(2)}deg`);
        // 后排 z-index 低，前排高；同排中间牌略高，左右两端自然收进牌堆。
        const distance = Math.abs(index - (rowCards.length - 1) / 2);
        card.style.setProperty("--fan-z", String(row * 100 + Math.round(rowCards.length - distance)));
        card.dataset.row = String(row);
        card.dataset.fanIndex = String(cursor - rowCards.length + index);
      });
    }
  }

  // 可复现伪随机数：同一个 seed 会得到同一套洗牌参数，方便调试。
  function tarotMulberry32(seed) {
    let value = Number(seed) >>> 0;
    return function random() {
      value = (value + 0x6D2B79F5) >>> 0;
      let result = Math.imul(value ^ (value >>> 15), value | 1);
      result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
      return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
    };
  }

  function tarotNewSeed() {
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        const buffer = new Uint32Array(1);
        window.crypto.getRandomValues(buffer);
        if (buffer[0]) return buffer[0];
      }
    } catch (error) {}
    return ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1;
  }

  // 用同一个 seed 打乱真实牌序，保证整场演出与抽牌都可以复现。
  function tarotSeededShuffle(list, seed) {
    const rng = tarotMulberry32(seed ^ 0xA5A5A5A5);
    const copy = list.slice();
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(rng() * (index + 1));
      [copy[index], copy[swap]] = [copy[swap], copy[index]];
    }
    return copy;
  }

  // 预先计算洗牌全过程的所有随机参数，保证同一次演出可复现。
  function buildTarotShufflePlan(seed) {
    const rng = tarotMulberry32(seed);
    const range = (min, max) => min + (max - min) * rng();
    const count = tarotShuffleCardCount();
    const cards = Array.from({ length: count }, (_, index) => ({
      index,
      group: index % 2 === 0 ? "a" : "b",
      initial: {
        x: range(-15, 15),
        y: range(-11, 11),
        z: range(-10, 10),
        rot: range(-2.6, 2.6)
      },
      spread: {
        angle: rng() * Math.PI * 2,
        radius: rng(),
        rot: range(-35, 35),
        delay: range(0, 200),
        z: range(-34, 34)
      },
      residual: {
        x: (rng() < 0.5 ? -1 : 1) * range(1, 3),
        y: (rng() < 0.5 ? -1 : 1) * range(1, 3),
        rot: range(-4, 4)
      },
      sheenDelay: range(0, 260)
    }));
    const particles = Array.from({ length: tarotParticleCount() }, () => ({
      x: range(-48, 48),
      y: range(-52, 48),
      size: range(1, 2),
      delay: range(0, 1500),
      duration: range(1050, 1750),
      driftX: range(-30, 30),
      driftY: range(-96, -38),
      color: rng() < 0.34 ? "#bfa26a" : "#f1e7d2"
    }));
    return { seed, cards, particles };
  }

  function tarotShuffleStageMarkup() {
    const plan = tarotUi.shufflePlan;
    if (!plan) return `<div class="tarot-shuffle-stage"></div>`;
    return `
      <div class="tarot-shuffle-stage" data-shuffle-seed="${plan.seed}">
        <div class="tarot-shuffle-glow" aria-hidden="true"></div>
        <div class="tarot-shuffle-shadow" aria-hidden="true"></div>
        <div class="tarot-shuffle-deck" id="tarot-shuffle-deck">
          ${plan.cards.map((item) => `
            <div class="tarot-shuffle-card" data-shuffle-index="${item.index}" style="transform: translate3d(${item.initial.x.toFixed(2)}px, ${item.initial.y.toFixed(2)}px, ${item.initial.z.toFixed(2)}px) rotateZ(${item.initial.rot.toFixed(2)}deg); z-index:${item.index + 1}">
              ${tarotBackMarkup()}
            </div>
          `).join("")}
        </div>
        <div class="tarot-energy-sweep" aria-hidden="true"></div>
        <div class="tarot-particles" aria-hidden="true">
          ${plan.particles.map((particle) => `
            <span class="tarot-particle" style="left:calc(50% + ${particle.x.toFixed(1)}px);top:calc(50% + ${particle.y.toFixed(1)}px);--particle-size:${particle.size.toFixed(2)}px;--particle-color:${particle.color};"></span>
          `).join("")}
        </div>
      </div>
    `;
  }

  function tarotStatusText() {
    const spread = tarotSpread();
    const deckCount = tarotCatalog().length || (tarotIsLenormand() ? 36 : 78);
    const deckLabel = tarotIsLenormand() ? "雷诺曼" : "塔罗";
    if (tarotUi.phase === "shuffling") return "正在洗牌…";
    if (tarotUi.phase === "fan") {
      const left = spread.count - tarotUi.picks.length;
      return left > 0 ? `从 ${deckCount} 张牌中选择 ${left} 张` : "牌阵已完成";
    }
    if (tarotUi.phase === "result") return "牌阵已完成 · 向下查看解读";
    return `${deckCount} 张${deckLabel}牌已就绪 · ${spread.name}`;
  }

  function tarotReadingMarkup() {
    const spread = tarotSpread();
    const question = tarotQuestion();
    const revealed = tarotUi.picks.filter((pick) => pick.revealed);
    if (!revealed.length) return "";
    return `
      <div class="tarot-reading-head">
        <span>本次解读</span>
        <small>${escapeHTML(spread.name)} · ${escapeHTML(spread.subtitle)}</small>
      </div>
      ${question ? `<p class="tarot-reading-question"><span>问题</span>${escapeHTML(question)}</p>` : ""}
      ${tarotUi.picks.map((pick, index) => {
        if (!pick.revealed) return "";
        const position = spread.positions[index] || { label: `第 ${index + 1} 张` };
        return `
          <div class="tarot-reading-row">
            <span>${escapeHTML(position.label)}</span>
            <b>${escapeHTML(pick.card.name)}</b>
            <em>${pick.reversed ? "逆位" : "正位"}</em>
            <p>${escapeHTML(tarotKeywords(pick).join(" · "))}</p>
          </div>
        `;
      }).join("")}
      ${tarotUi.phase === "result" ? `<button type="button" class="tarot-again" data-tarot-reset>再抽一次</button>` : ""}
    `;
  }

  function tarotStageMarkup() {
    const spread = tarotSpread();
    if (tarotUi.phase === "shuffling") {
      return tarotShuffleStageMarkup();
    }
    if (tarotUi.phase === "idle") {
      const hasQuestion = !!tarotQuestion();
      return `
        <div class="tarot-intro">
          <div class="tarot-deck-wrap">
            <div class="tarot-deck">
              ${Array.from({ length: 8 }, (_, index) => `<div class="tarot-deck-card" style="--i:${index}">${tarotBackMarkup()}</div>`).join("")}
            </div>
            <span class="tarot-deck-glow" aria-hidden="true"></span>
          </div>
          <div class="tarot-intro-copy">
            <b>${escapeHTML(spread.name)}</b>
            <span>${escapeHTML(spread.subtitle)}</span>
          </div>
          <button type="button" class="tarot-start" data-tarot-start ${hasQuestion ? "" : "disabled"}>开始占卜</button>
          <p class="tarot-start-hint" data-tarot-start-hint ${hasQuestion ? "hidden" : ""}>先写下你想问的问题，再开始占卜</p>
        </div>
      `;
    }
    return `
      <div class="tarot-slots" data-count="${spread.count}">
        ${spread.positions.map((position, index) => {
          const pick = tarotUi.picks[index];
          return `
            <div class="tarot-slot" data-tarot-slot="${index}">
              <span class="tarot-slot-label">${escapeHTML(position.label)}</span>
              <div class="tarot-slot-card" data-tarot-slot-card="${index}">
                ${pick ? tarotCardMarkup(pick, !!pick.revealed) : `<div class="tarot-slot-empty"><span>${index + 1}</span></div>`}
              </div>
              <div class="tarot-slot-caption${pick && pick.revealed ? " is-visible" : ""}" data-tarot-slot-caption="${index}">
                ${pick && pick.revealed ? tarotCaptionMarkup(pick) : ""}
              </div>
            </div>
          `;
        }).join("")}
      </div>
      ${tarotUi.phase === "result" ? "" : `
        <div class="tarot-fan-wrap" data-tarot-fan-wrap>
          <div class="tarot-fan" id="tarot-fan">${tarotFanMarkup(tarotFanCount())}</div>
        </div>
      `}
    `;
  }

  function renderTarot() {
    const container = $("#tarot-content");
    if (!container) return;
    const isLenormand = tarotIsLenormand();
    const deck = tarotCatalog();
    const deckCount = deck.length || (isLenormand ? 36 : 78);
    const app = $("#app-tarot");
    if (app) {
      app.classList.toggle("is-lenormand", isLenormand);
      app.setAttribute("aria-label", isLenormand ? "雷诺曼" : "塔罗");
      const title = $(".app-title", app);
      if (title) title.textContent = isLenormand ? "雷诺曼" : "塔罗";
    }
    if (currentApp === "tarot") document.title = `${isLenormand ? "雷诺曼" : "塔罗"} · Z`;
    const spreads = tarotSpreads();
    const spread = tarotSpread();
    const rawQuestion = String(tarotUi.questions[tarotQuestionKey()] || "");
    container.innerHTML = `
      <div class="tarot-top">
        <div class="tarot-kicker"><span>${isLenormand ? "LENORMAND" : "ARCANA"} / ${deckCount}</span><span>${escapeHTML(spread.name)} · ${spread.count} 张</span></div>
        <div class="segmented tarot-spread-tabs">
          ${Object.entries(spreads).map(([key, item]) => `
            <button type="button" class="${key === tarotUi.spread ? "is-active" : ""}" data-tarot-spread="${key}" ${tarotUi.animating ? "disabled" : ""}>
              <b>${escapeHTML(item.name)}</b><small>${escapeHTML(item.subtitle)}</small>
            </button>
          `).join("")}
        </div>
        <div class="tarot-question-field">
          <span class="tarot-question-mark" aria-hidden="true">✦</span>
          <input type="text" class="tarot-question-input" data-tarot-question maxlength="80" placeholder="写下你的问题，再开始占卜…" value="${escapeAttr(rawQuestion)}" autocomplete="off" spellcheck="false" enterkeyhint="done" aria-label="占卜问题" aria-required="true" ${tarotUi.animating ? "disabled" : ""}>
          <button type="button" class="tarot-question-clear" data-tarot-question-clear aria-label="清空问题" ${rawQuestion ? "" : "hidden"}>×</button>
        </div>
      </div>
      <div class="tarot-stage" id="tarot-stage">${tarotStageMarkup()}</div>
      <div class="tarot-status" id="tarot-status">${escapeHTML(tarotStatusText())}</div>
      <div class="tarot-reading${tarotUi.picks.some((pick) => pick.revealed) ? " is-visible" : ""}" id="tarot-reading">${tarotReadingMarkup()}</div>
    `;
    if (tarotFanObserver) {
      tarotFanObserver.disconnect();
      tarotFanObserver = null;
    }
    requestAnimationFrame(() => {
      const fan = $("#tarot-fan");
      if (!fan) return;
      layoutTarotFan();
      if (typeof ResizeObserver === "function") {
        tarotFanObserver = new ResizeObserver(() => layoutTarotFan());
        tarotFanObserver.observe(fan);
      }
    });
  }

  function emitTarotShuffleComplete() {
    const detail = {
      seed: tarotUi.shuffleSeed,
      spread: tarotUi.spread,
      spreadName: tarotSpread().name,
      deck: tarotUi.deckMode,
      deckName: tarotDeckLabel(),
      question: tarotQuestion()
    };
    try {
      if (typeof tarotUi.onShuffleComplete === "function") tarotUi.onShuffleComplete(detail);
    } catch (error) {
      console.warn("[tarot] shuffleComplete callback failed", error);
    }
    try {
      if (typeof window.tarotOnShuffleComplete === "function") window.tarotOnShuffleComplete(detail);
    } catch (error) {
      console.warn("[tarot] window.tarotOnShuffleComplete failed", error);
    }
    try {
      document.dispatchEvent(new CustomEvent("tarot:shuffleComplete", { detail }));
    } catch (error) {}
  }

  function finishTarotShuffle(token) {
    if (tarotUi.shuffleToken !== token) return;
    tarotUi.animating = false;
    tarotUi.phase = "fan";
    const resetButton = $("#tarot-reset");
    if (resetButton) resetButton.disabled = false;
    renderTarot();
    emitTarotShuffleComplete();
  }

  function resetTarot() {
    clearTimeout(tarotUi.timer);
    tarotUi.timer = 0;
    tarotUi.shuffleToken += 1;
    tarotUi.animating = false;
    tarotUi.phase = "idle";
    tarotUi.picks = [];
    tarotUi.deck = [];
    tarotUi.flying = false;
    tarotUi.shufflePlan = null;
    const resetButton = $("#tarot-reset");
    if (resetButton) resetButton.disabled = false;
    renderTarot();
  }

  function startTarotShuffle() {
    if (tarotUi.animating || tarotUi.phase === "shuffling") return;
    if (!tarotQuestion()) {
      showToast("请先写下你想问的问题");
      $("[data-tarot-question]")?.focus();
      return;
    }
    if (!tarotCatalog().length) {
      showToast(`${tarotDeckLabel()}牌数据未加载`);
      return;
    }
    clearTimeout(tarotUi.timer);
    tarotUi.shuffleToken += 1;
    const token = tarotUi.shuffleToken;
    tarotUi.shuffleSeed = tarotNewSeed();
    tarotUi.shufflePlan = buildTarotShufflePlan(tarotUi.shuffleSeed);
    tarotUi.phase = "shuffling";
    tarotUi.animating = true;
    tarotUi.picks = [];
    tarotUi.deck = tarotSeededShuffle(tarotCatalog(), tarotUi.shuffleSeed);
    tarotUi.flying = false;
    tarotUi.vibrateAllowed = !navigator.userActivation
      || navigator.userActivation.isActive
      || navigator.userActivation.hasBeenActive;
    console.info("[tarot] shuffle seed:", tarotUi.shuffleSeed);
    const resetButton = $("#tarot-reset");
    if (resetButton) resetButton.disabled = true;
    renderTarot();

    // prefers-reduced-motion：不做演出，直接进入选牌状态。
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tarotUi.animating = false;
      tarotUi.phase = "fan";
      if (resetButton) resetButton.disabled = false;
      renderTarot();
      emitTarotShuffleComplete();
      return;
    }

    requestAnimationFrame(() => {
      runTarotShuffleAnimation(tarotUi.shufflePlan, token);
    });
  }

  // 四阶段电影式洗牌：聚拢 → 两次切牌 → 爆散 → 弹性收束。
  // 所有位移与旋转都写入 transform；光效/阴影只改变 opacity。
  async function runTarotShuffleAnimation(plan, token) {
    const stage = $(".tarot-shuffle-stage");
    const deck = $("#tarot-shuffle-deck");
    if (!stage || !deck || !plan) {
      finishTarotShuffle(token);
      return;
    }
    const alive = () => tarotUi.shuffleToken === token && tarotUi.phase === "shuffling";
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const cards = $$(".tarot-shuffle-card", deck);
    const particles = $$(".tarot-particle", stage);
    const glow = $(".tarot-shuffle-glow", stage);
    const shadow = $(".tarot-shuffle-shadow", stage);
    const sweep = $(".tarot-energy-sweep", stage);
    if (!cards.length || typeof cards[0].animate !== "function") {
      finishTarotShuffle(token);
      return;
    }

    // 阶段一 · 聚拢 0 ~ 0.4s：散乱牌先被“手”捋成一叠，整叠轻微 rotateZ(-3deg)。
    cards.forEach((card, index) => {
      const item = plan.cards[index];
      const from = `translate3d(${item.initial.x.toFixed(2)}px, ${item.initial.y.toFixed(2)}px, ${item.initial.z.toFixed(2)}px) rotateZ(${item.initial.rot.toFixed(2)}deg)`;
      card.animate([
        { transform: from, opacity: 1 },
        { transform: "translate3d(0, 0, 0) rotateZ(0deg)", opacity: 1 }
      ], {
        duration: 400,
        easing: TAROT_SHUFFLE_EASE_OUT,
        fill: "both"
      });
    });
    deck.animate([
      { transform: "rotateZ(0deg) translateY(0)" },
      { transform: "rotateZ(-3deg) translateY(-2px)", offset: 0.55 },
      { transform: "rotateZ(0deg) translateY(0)" }
    ], {
      duration: 400,
      easing: TAROT_SHUFFLE_EASE_OUT,
      fill: "both"
    });
    particles.forEach((particle, index) => {
      const item = plan.particles[index];
      particle.animate([
        { transform: "translate3d(0, 0, 0) scale(0.4)", opacity: 0 },
        { transform: `translate3d(${(item.driftX * 0.3).toFixed(1)}px, ${(item.driftY * 0.35).toFixed(1)}px, 0) scale(1)`, opacity: 0.85, offset: 0.38 },
        { transform: `translate3d(${item.driftX.toFixed(1)}px, ${item.driftY.toFixed(1)}px, 0) scale(0.55)`, opacity: 0 }
      ], {
        duration: item.duration,
        delay: item.delay,
        easing: "ease-out",
        fill: "both"
      });
    });
    glow?.animate([
      { opacity: 0.3, transform: "scale(0.9)" },
      { opacity: 0.55, transform: "scale(1.05)", offset: 0.45 },
      { opacity: 0.3, transform: "scale(0.95)" }
    ], { duration: 400, easing: "ease-in-out", fill: "both" });
    await wait(400);
    if (!alive()) return;

    // 阶段二 · 切牌 0.4 ~ 1.2s：奇偶两叠交替抬起、穿插、落回，重复两次。
    const cutA = [
      { transform: "translate3d(0, 0, 0) rotateY(0deg)", offset: 0 },
      { transform: "translate3d(-30px, -52px, 70px) rotateY(12deg)", offset: 0.18 },
      { transform: "translate3d(36px, -22px, 24px) rotateY(-6deg)", offset: 0.4 },
      { transform: "translate3d(0, 0, 0) rotateY(0deg)", offset: 0.56 },
      { transform: "translate3d(36px, -48px, 70px) rotateY(-12deg)", offset: 0.78 },
      { transform: "translate3d(0, 0, 0) rotateY(0deg)", offset: 1 }
    ];
    const cutB = [
      { transform: "translate3d(0, 0, 0) rotateY(0deg)", offset: 0 },
      { transform: "translate3d(18px, 16px, 6px) rotateY(-6deg)", offset: 0.18 },
      { transform: "translate3d(-26px, 20px, 12px) rotateY(6deg)", offset: 0.4 },
      { transform: "translate3d(0, 0, 0) rotateY(0deg)", offset: 0.56 },
      { transform: "translate3d(-18px, 16px, 6px) rotateY(6deg)", offset: 0.78 },
      { transform: "translate3d(0, 0, 0) rotateY(0deg)", offset: 1 }
    ];
    cards.forEach((card, index) => {
      const item = plan.cards[index];
      // 切牌时抬起的一半放到更高层级，避免被下半叠遮住。
      card.style.zIndex = item.group === "a" ? String(200 + index) : String(index + 1);
      card.animate(item.group === "a" ? cutA : cutB, {
        duration: 800,
        easing: "cubic-bezier(0.45, 0.05, 0.25, 1)",
        fill: "both"
      });
    });
    shadow?.animate([
      { opacity: 0.35 },
      { opacity: 0.8, offset: 0.34 },
      { opacity: 0.52, offset: 0.68 },
      { opacity: 0.35 }
    ], { duration: 800, easing: "ease-in-out", fill: "both" });
    sweep?.animate([
      { transform: "translate(-50%, -50%) translateX(-175%) skewX(-18deg)", opacity: 0 },
      { opacity: 0.9, offset: 0.22 },
      { transform: "translate(-50%, -50%) translateX(175%) skewX(-18deg)", opacity: 0 }
    ], {
      duration: 760,
      delay: 40,
      easing: "ease-out",
      fill: "both"
    });
    glow?.animate([
      { opacity: 0.48, transform: "scale(1.02)" },
      { opacity: 0.78, transform: "scale(1.2)", offset: 0.5 },
      { opacity: 0.46, transform: "scale(1.03)" }
    ], { duration: 800, easing: "ease-in-out", fill: "both" });
    await wait(800);
    if (!alive()) return;

    // 阶段三 · 爆发散开 1.2 ~ 2.0s：极坐标随机半径、随机旋转、随机延迟。
    stage.classList.add("is-scattering");
    try {
      // 只有本次洗牌来自真实用户手势时才触发震动，避免自动化/无交互环境产生控制台警告。
      if (tarotUi.vibrateAllowed && navigator.vibrate) navigator.vibrate(30);
    } catch (error) {}
    const bounds = stage.getBoundingClientRect();
    const maxRadius = Math.max(90, Math.min(bounds.width, bounds.height) * 0.42);
    const spreadTransforms = [];
    cards.forEach((card, index) => {
      const item = plan.cards[index];
      const radius = 80 + (maxRadius - 80) * item.spread.radius;
      const x = Math.cos(item.spread.angle) * radius;
      const y = Math.sin(item.spread.angle) * radius;
      const transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${item.spread.z.toFixed(2)}px) rotateZ(${item.spread.rot.toFixed(2)}deg) scale(0.92)`;
      spreadTransforms[index] = transform;
      card.animate([
        { transform: "translate3d(0, 0, 0) rotateZ(0deg) scale(1)", opacity: 1 },
        { transform, opacity: 1 }
      ], {
        duration: 620,
        delay: item.spread.delay,
        easing: "cubic-bezier(0.16, 0.8, 0.3, 1)",
        fill: "both"
      });
    });
    glow?.animate([
      { opacity: 0.5, transform: "scale(1.04)" },
      { opacity: 0.76, transform: "scale(1.22)", offset: 0.46 },
      { opacity: 0.5, transform: "scale(1.04)" }
    ], { duration: 800, easing: "ease-in-out", fill: "both" });
    await wait(800);
    if (!alive()) return;

    // 阶段四 · 收束 2.0 ~ 2.8s：ease-out-back 吸回，保留 ±4° 与 1~3px 的毛边。
    stage.classList.remove("is-scattering");
    stage.classList.add("is-settling");
    shadow?.animate([
      { opacity: 0.55 },
      { opacity: 0.72, offset: 0.4 },
      { opacity: 0.35 }
    ], { duration: 500, easing: "ease-in-out", fill: "both" });
    cards.forEach((card, index) => {
      const item = plan.cards[index];
      // 收束时恢复为普通牌堆层级。
      card.style.zIndex = String(index + 1);
      const residual = `translate3d(${item.residual.x.toFixed(2)}px, ${item.residual.y.toFixed(2)}px, 0) rotateZ(${item.residual.rot.toFixed(2)}deg) scale(1)`;
      card.animate([
        { transform: spreadTransforms[index] || "translate3d(0,0,0)", opacity: 1 },
        { transform: residual, opacity: 1 }
      ], {
        duration: 500,
        delay: (index % 7) * 8,
        easing: TAROT_SHUFFLE_EASE_BACK,
        fill: "both"
      });
    });
    await wait(450);
    if (!alive()) return;

    // 最后一帧：整叠牌 scaleY(0.98) → 1，像轻轻拍在桌面上。
    deck.animate([
      { transform: "scaleY(1)" },
      { transform: "scaleY(0.98)", offset: 0.55 },
      { transform: "scaleY(1)" }
    ], { duration: 150, easing: "ease-out", fill: "both" });
    await wait(150);
    if (!alive()) return;
    // 让收束后的“毛边牌堆”停留一小段时间，再展开扇形。
    await wait(180);
    if (!alive()) return;
    finishTarotShuffle(token);
  }

  function updateTarotStatus() {
    const holder = $("#tarot-status");
    if (holder) holder.textContent = tarotStatusText();
  }

  function updateTarotReading() {
    const holder = $("#tarot-reading");
    if (!holder) return;
    holder.innerHTML = tarotReadingMarkup();
    holder.classList.toggle("is-visible", tarotUi.picks.some((pick) => pick.revealed));
  }

  function pickTarotFanCard(button) {
    if (!button || tarotUi.phase !== "fan" || tarotUi.flying) return;
    if (!tarotQuestion()) {
      showToast("请先写下你想问的问题");
      $("[data-tarot-question]")?.focus();
      return;
    }
    const spread = tarotSpread();
    if (tarotUi.picks.length >= spread.count) return;
    const index = tarotUi.picks.length;
    if (!tarotUi.deck.length) tarotUi.deck = shuffle(tarotCatalog().slice());
    const card = tarotUi.deck.pop();
    if (!card) {
      showToast("牌堆已空");
      return;
    }
    const pick = {
      card,
      reversed: Math.random() < 0.5,
      revealed: false
    };
    tarotUi.picks.push(pick);
    tarotUi.flying = true;

    const slot = $(`[data-tarot-slot-card="${index}"]`);
    if (!slot) {
      tarotUi.flying = false;
      return;
    }
    slot.innerHTML = tarotCardMarkup(pick, false);
    const cardElement = $(".tarot-card", slot);
    if (cardElement) cardElement.classList.add("is-arriving");
    button.classList.add("is-picked");

    const from = button.getBoundingClientRect();
    const to = slot.getBoundingClientRect();
    const clone = document.createElement("div");
    clone.className = "tarot-flying-card";
    clone.innerHTML = tarotBackMarkup();
    clone.style.left = `${from.left}px`;
    clone.style.top = `${from.top}px`;
    clone.style.width = `${from.width}px`;
    clone.style.height = `${from.height}px`;
    document.body.appendChild(clone);

    const fromCenterX = from.left + from.width / 2;
    const fromCenterY = from.top + from.height / 2;
    const toCenterX = to.left + to.width / 2;
    const toCenterY = to.top + to.height / 2;
    const scale = to.width / Math.max(1, from.width);
    const dx = toCenterX - fromCenterX;
    const dy = toCenterY - fromCenterY;

    const finish = () => {
      clone.remove();
      if (cardElement) {
        cardElement.classList.remove("is-arriving");
        void cardElement.offsetWidth;
        cardElement.classList.add("is-flipped");
      }
      pick.revealed = true;
      const caption = $(`[data-tarot-slot-caption="${index}"]`);
      if (caption) {
        caption.innerHTML = tarotCaptionMarkup(pick);
        caption.classList.add("is-visible");
      }
      tarotUi.flying = false;
      if (tarotUi.picks.length >= spread.count) {
        tarotUi.phase = "result";
        const fanWrap = $("[data-tarot-fan-wrap]");
        if (fanWrap) fanWrap.classList.add("is-done");
        setTimeout(() => {
          $("#tarot-reading")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }, 500);
      }
      updateTarotStatus();
      updateTarotReading();
    };

    if (clone.animate) {
      const animation = clone.animate([
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 1 }
      ], {
        duration: 430,
        easing: "cubic-bezier(0.2, 0.85, 0.25, 1)",
        fill: "forwards"
      });
      animation.onfinish = finish;
      animation.oncancel = finish;
    } else {
      setTimeout(finish, 120);
    }
  }

  function bindTarot() {
    $("#tarot-reset")?.addEventListener("click", () => {
      if (tarotUi.animating) return;
      resetTarot();
    });
    window.addEventListener("resize", () => {
      if (currentApp === "tarot") layoutTarotFan();
    });
    const container = $("#tarot-content");
    container?.addEventListener("input", (event) => {
      const input = event.target.closest("[data-tarot-question]");
      if (!input) return;
      tarotUi.questions[tarotQuestionKey()] = input.value.slice(0, 80);
      const clear = container.querySelector("[data-tarot-question-clear]");
      if (clear) clear.hidden = !input.value.trim();
      const start = container.querySelector("[data-tarot-start]");
      if (start) start.disabled = !input.value.trim();
      const required = container.querySelector("[data-tarot-start-hint]");
      if (required) required.hidden = !!input.value.trim();
    });
    container?.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && event.target.closest("[data-tarot-question]")) {
        event.preventDefault();
        event.target.blur();
      }
    });
    container?.addEventListener("click", (event) => {
      if (tarotUi.animating) return;
      const clearQuestion = event.target.closest("[data-tarot-question-clear]");
      if (clearQuestion) {
        tarotUi.questions[tarotQuestionKey()] = "";
        const input = container.querySelector("[data-tarot-question]");
        if (input) {
          input.value = "";
          input.focus();
        }
        clearQuestion.hidden = true;
        return;
      }
      const spreadButton = event.target.closest("[data-tarot-spread]");
      if (spreadButton) {
        tarotUi.spread = spreadButton.dataset.tarotSpread;
        resetTarot();
        return;
      }
      if (event.target.closest("[data-tarot-start]")) {
        startTarotShuffle();
        return;
      }
      if (event.target.closest("[data-tarot-reset]")) {
        resetTarot();
        return;
      }
      const fanCard = event.target.closest("[data-tarot-fan-card]");
      if (fanCard) {
        pickTarotFanCard(fanCard);
      }
    });
  }

  /* ————— 写信 ————— */

  let lettersUi = { tab: "all", open: null };
  let letterTick = 0;

  function unreadLetterCount() {
    return state.letters.filter((letter) => (
      !letter.deletedAt
      && letter.direction === "incoming"
      && letter.status !== "scheduled"
      && letter.status !== "waiting_cards"
      && !letter.readAt
      && letter.body
    )).length;
  }

  function letterReady(letter) {
    if (letter.deletedAt) return false;
    if (letter.direction === "outgoing") return true;
    return letter.status !== "scheduled" && letter.status !== "waiting_cards" && !!letter.body;
  }

  function composeLetterBodyFromCards() {
    const pool = eligibleCards();
    if (!pool.length) return null;
    const count = Math.min(pool.length, randInt(10, 25));
    const cards = sample(pool, count);
    return {
      body: cards.map((card) => String(card.text || "").trim()).filter(Boolean).join("\n"),
      cardIds: cards.map((card) => card.id)
    };
  }

  function letterListMarkup(letter) {
    const incoming = letter.direction === "incoming";
    const reply = state.letters.find((item) => item.replyToId === letter.id && item.direction === "incoming" && !item.deletedAt);
    const pending = incoming ? false : reply && ["scheduled", "waiting_cards"].includes(reply.status);
    return `
      <button type="button" class="letter-row" data-letter-open="${letter.id}">
        <span class="letter-seal${incoming ? " is-incoming" : ""}">${incoming ? "来" : "往"}</span>
        <span class="letter-row-copy">
          <b>${incoming ? `${escapeHTML(letter.fromName)} 的来信` : `致 ${escapeHTML(letter.toName)}`}</b>
          <span>${escapeHTML(letter.body ? letter.body.replace(/\s+/g, " ").slice(0, 46) : (pending ? "回信正在路上" : "等待主字卡"))}</span>
          <small>${escapeHTML(chineseDate(incoming ? (letter.deliveredAt || letter.createdAt) : letter.createdAt))}${!incoming && pending ? " · 回信在路上" : ""}${incoming && !letter.readAt ? " · 未读" : ""}</small>
        </span>
        <span class="letter-row-arrow">${icons.chevronRight}</span>
      </button>
    `;
  }

  function renderLetterDetail(letter) {
    const incoming = letter.direction === "incoming";
    if (incoming && !letter.readAt) {
      letter.readAt = Date.now();
      letter.updatedAt = letter.readAt;
      markModule("letters");
      updateHomeBadge();
    }
    const reply = state.letters.find((item) => item.replyToId === letter.id && item.direction === "incoming" && !item.deletedAt);
    return `
      <div class="letter-detail-head">
        <button type="button" class="letter-back" data-letter-back>${icons.chevron}<span>返回</span></button>
        <span class="letter-detail-kind">${incoming ? "来信" : "去信"}</span>
        <button type="button" class="letter-delete" data-letter-delete="${letter.id}" aria-label="删除">${icons.trash}</button>
      </div>
      <article class="letter-paper">
        <div class="letter-paper-ornament" aria-hidden="true">笺</div>
        <div class="letter-salutation">致 ${escapeHTML(letter.toName)}：</div>
        <div class="letter-body">${escapeHTML(letter.body).replace(/\n/g, "<br>")}</div>
        <div class="letter-signature">${escapeHTML(letter.signature || letter.fromName)} 敬上</div>
        <div class="letter-date">${escapeHTML(letter.dateText || chineseDate(letter.createdAt))}</div>
        <span class="letter-stamp">Z</span>
      </article>
      ${!incoming && reply && ["scheduled", "waiting_cards"].includes(reply.status) ? `
        <div class="letter-waiting">
          <span class="letter-waiting-dot"></span>
          <span>${reply.status === "waiting_cards" ? "回信正在等主字卡" : `回信将在 ${dayText(reply.deliverAt)} ${timeText(reply.deliverAt)} 前后抵达`}</span>
        </div>
      ` : ""}
      ${incoming ? `<div class="letter-detail-foot">${escapeHTML(chineseDate(letter.deliveredAt || letter.createdAt))} · ${escapeHTML(letter.fromName)}</div>` : ""}
    `;
  }

  function renderLetters() {
    const container = $("#letters-content");
    if (!container) return;
    if (lettersUi.open) {
      const letter = state.letters.find((item) => item.id === lettersUi.open && !item.deletedAt);
      if (!letter) lettersUi.open = null;
      else {
        container.innerHTML = renderLetterDetail(letter);
        const t = $("#letters-title");
        if (t) t.textContent = letter.direction === "incoming" ? "来信" : "去信";
        return;
      }
    }
    const t = $("#letters-title");
    if (t) t.textContent = "写信";
    const items = state.letters
      .filter((letter) => letterReady(letter))
      .filter((letter) => lettersUi.tab === "all" || letter.direction === lettersUi.tab)
      .sort((a, b) => b.createdAt - a.createdAt);
    container.innerHTML = `
      <div class="letter-tabs">
        ${[["all", "全部"], ["incoming", "来信"], ["outgoing", "去信"]].map(([key, label]) => `
          <button type="button" class="${lettersUi.tab === key ? "is-active" : ""}" data-letter-tab="${key}">${label}</button>
        `).join("")}
      </div>
      <div class="letter-intro">
        <span class="letter-intro-mark">笺</span>
        <p>写信给对方，将于8~10小时后抵达。</p>
      </div>
      ${items.length ? `<div class="letter-list">${items.map(letterListMarkup).join("")}</div>` : `
        <div class="empty-state letter-empty">
          <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
            <rect x="18" y="28" width="60" height="42" rx="5" stroke="currentColor" stroke-width="1"/>
            <path d="m18 32 30 22 30-22" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>
            <circle cx="72" cy="25" r="4" fill="var(--accent)"/>
          </svg>
          <p>${lettersUi.tab === "incoming" ? "还没有来信" : "还没有写过信"}</p>
          <button type="button" class="empty-action" data-letter-compose>写一封</button>
        </div>
      `}
    `;
    container.classList.remove("is-sliding");
    void container.offsetWidth;
    container.classList.add("is-sliding");
  }

  function letterRecipients() {
    const names = [];
    const pushName = (name) => {
      const value = String(name || "").trim();
      if (!value || names.includes(value)) return;
      names.push(value);
    };
    pushName(state.profile.partner.name || "对方");
    if (groupIsActive()) {
      state.profile.group.members.forEach((member) => pushName(member.name));
    }
    return names;
  }

  function sendLetter(body, recipientName) {
    const text = String(body || "").trim();
    if (!text) return false;
    const now = Date.now();
    const config = state.letterConfig;
    const replyBody = composeLetterBodyFromCards();
    const deliverAt = now + randInt(Number(config.replyMinHours) * 3600000, Number(config.replyMaxHours) * 3600000);
    const recipient = String(recipientName || state.profile.partner.name || "对方").slice(0, 40);
    const outgoing = {
      id: uid("letter_"),
      direction: "outgoing",
      fromName: state.profile.user.name || "我",
      toName: recipient,
      body: text,
      signature: state.profile.user.name || "我",
      dateText: chineseDate(now),
      createdAt: now,
      deliverAt: now,
      deliveredAt: now,
      status: "delivered",
      replyToId: null,
      cardIds: [],
      readAt: now,
      updatedAt: now,
      deletedAt: 0
    };
    const reply = {
      id: uid("letter_"),
      direction: "incoming",
      fromName: recipient,
      toName: state.profile.user.name || "我",
      body: replyBody ? replyBody.body : "",
      signature: recipient,
      dateText: "",
      createdAt: now,
      deliverAt,
      deliveredAt: 0,
      status: replyBody ? "scheduled" : "waiting_cards",
      replyToId: outgoing.id,
      cardIds: replyBody ? replyBody.cardIds : [],
      readAt: 0,
      updatedAt: now,
      deletedAt: 0
    };
    state.letters.push(outgoing, reply);
    state.letters = state.letters.slice(-500);
    markModule("letters");
    if (currentApp === "letters") renderLetters();
    showToast("信已寄出，回信会慢慢来");
    return true;
  }

  function openLetterCompose() {
    const config = state.letterConfig;
    const recipients = letterRecipients();
    const api = showSheet({
      title: "写一封信",
      className: "modal-sheet--tall",
      body: `
        <div class="letter-compose-head">
          <span>致</span><b id="letter-recipient-preview">${escapeHTML(recipients[0])}</b>
          <small>回信约 ${config.replyMinHours}–${config.replyMaxHours} 小时</small>
        </div>
        <div class="sheet-form">
          ${recipients.length > 1 ? `
            <label class="sheet-field">
              <span>收件人</span>
              <select class="sheet-select" id="letter-recipient">
                ${recipients.map((name) => `<option value="${escapeAttr(name)}">${escapeHTML(name)}</option>`).join("")}
              </select>
            </label>
          ` : ""}
          <label class="sheet-field">
            <span>正文</span>
            <textarea class="sheet-textarea letter-textarea" id="letter-body-input" rows="9" placeholder="展信安。&#10;&#10;写下想说的话。"></textarea>
          </label>
        </div>
        <div class="sheet-buttons">
          <button type="button" data-letter-cancel>取消</button>
          <button type="button" class="is-primary" data-letter-send>寄出</button>
        </div>
      `,
      onMount: (body) => {
        setTimeout(() => $("#letter-body-input", body)?.focus(), 340);
        $("#letter-recipient", body)?.addEventListener("change", (event) => {
          const preview = $("#letter-recipient-preview", body);
          if (preview) preview.textContent = event.target.value;
        });
        $("[data-letter-cancel]", body).addEventListener("click", () => api.close());
        $("[data-letter-send]", body).addEventListener("click", () => {
          const text = $("#letter-body-input", body).value.trim();
          if (!text) return showToast("还没有写正文");
          const recipient = $("#letter-recipient", body)?.value || recipients[0];
          api.close();
          sendLetter(text, recipient);
        });
      }
    });
    return api;
  }

  function processLetters() {
    const now = Date.now();
    let changed = false;
    const notices = [];
    state.letters.forEach((letter) => {
      if (letter.deletedAt || letter.direction !== "incoming") return;
      if (letter.status === "scheduled" || letter.status === "waiting_cards") {
        if (letter.deliverAt > now) return;
        if (!letter.body) {
          const composed = composeLetterBodyFromCards();
          if (!composed) {
            if (letter.status !== "waiting_cards") {
              letter.status = "waiting_cards";
              letter.updatedAt = now;
              changed = true;
            }
            return;
          }
          letter.body = composed.body;
          letter.cardIds = composed.cardIds;
        }
        letter.status = "delivered";
        letter.deliveredAt = now;
        letter.dateText = chineseDate(now);
        letter.updatedAt = now;
        changed = true;
        notices.push(letter);
      }
    });

    const config = state.letterConfig;
    if (!config.nextProactiveAt) {
      config.nextProactiveAt = now + randInt(Number(config.proactiveMinHours) * 3600000, Number(config.proactiveMaxHours) * 3600000);
      changed = true;
    } else if (config.nextProactiveAt <= now) {
      config.nextProactiveAt = now + randInt(Number(config.proactiveMinHours) * 3600000, Number(config.proactiveMaxHours) * 3600000);
      changed = true;
      if (Math.random() * 100 < Number(config.proactiveChance || 0)) {
        const composed = composeLetterBodyFromCards();
        if (composed) {
          state.letters.push({
            id: uid("letter_"),
            direction: "incoming",
            fromName: state.profile.partner.name || "对方",
            toName: state.profile.user.name || "我",
            body: composed.body,
            signature: state.profile.partner.name || "对方",
            dateText: chineseDate(now),
            createdAt: now,
            deliverAt: now,
            deliveredAt: now,
            status: "delivered",
            replyToId: null,
            cardIds: composed.cardIds,
            readAt: 0,
            updatedAt: now,
            deletedAt: 0
          });
          state.letters = state.letters.slice(-500);
          notices.push(state.letters[state.letters.length - 1]);
        }
      }
    }

    if (changed) {
      markModule("letters");
      updateHomeBadge();
      if (currentApp === "letters") renderLetters();
    }
    if (notices.length) {
      const first = notices[0];
      if (document.visibilityState === "visible") showToast(notices.length > 1 ? `${notices.length} 封来信已抵达` : "有一封来信");
      notifyIncoming(first.fromName || state.profile.partner.name || "对方", "有一封来信");
    }
  }

  function deleteLetter(letterId) {
    const letter = state.letters.find((item) => item.id === letterId);
    if (!letter) return;
    confirmSheet({
      title: "删除信件",
      message: "这封信会从记录里移除。",
      confirmText: "删除",
      danger: true
    }).then((ok) => {
      if (!ok) return;
      const now = Date.now();
      letter.deletedAt = now;
      letter.updatedAt = now;
      if (letter.direction === "outgoing") {
        state.letters.forEach((item) => {
          if (item.replyToId === letter.id && !item.deletedAt) {
            item.deletedAt = now;
            item.updatedAt = now;
          }
        });
      }
      lettersUi.open = null;
      markModule("letters");
      renderLetters();
      updateHomeBadge();
      showToast("已删除");
    });
  }

  function openLetterSettings() {
    const config = state.letterConfig;
    const api = showSheet({
      title: "信使设置",
      body: `
        <div class="sheet-form">
          <div class="sheet-note">回信延迟与主动来信频率。主动来信按概率检查。</div>
          <div class="field-pair">
            <label class="sheet-field"><span>回信最短 / 小时</span><input class="sheet-input" id="letter-reply-min" type="number" min="1" max="720" value="${config.replyMinHours}"></label>
            <label class="sheet-field"><span>最长 / 小时</span><input class="sheet-input" id="letter-reply-max" type="number" min="1" max="720" value="${config.replyMaxHours}"></label>
          </div>
          <div class="field-pair">
            <label class="sheet-field"><span>主动最短 / 小时</span><input class="sheet-input" id="letter-proactive-min" type="number" min="1" max="720" value="${config.proactiveMinHours}"></label>
            <label class="sheet-field"><span>最长 / 小时</span><input class="sheet-input" id="letter-proactive-max" type="number" min="1" max="720" value="${config.proactiveMaxHours}"></label>
          </div>
          <label class="sheet-field"><span>主动来信概率 / %</span><input class="sheet-input" id="letter-proactive-chance" type="number" min="0" max="100" value="${config.proactiveChance}"></label>
        </div>
        <div class="sheet-buttons">
          <button type="button" data-letter-settings-cancel>取消</button>
          <button type="button" class="is-primary" data-letter-settings-save>保存</button>
        </div>
      `,
      onMount: (body) => {
        $("[data-letter-settings-cancel]", body).addEventListener("click", () => api.close());
        $("[data-letter-settings-save]", body).addEventListener("click", () => {
          const replyMin = clamp(Number($("#letter-reply-min", body).value) || 8, 1, 720);
          const replyMax = clamp(Number($("#letter-reply-max", body).value) || 10, replyMin, 720);
          const proMin = clamp(Number($("#letter-proactive-min", body).value) || 18, 1, 720);
          const proMax = clamp(Number($("#letter-proactive-max", body).value) || 42, proMin, 720);
          const chance = clamp(Number($("#letter-proactive-chance", body).value) || 0, 0, 100);
          state.letterConfig = {
            replyMinHours: replyMin,
            replyMaxHours: replyMax,
            proactiveMinHours: proMin,
            proactiveMaxHours: proMax,
            proactiveChance: chance,
            nextProactiveAt: 0
          };
          markModule("letters");
          api.close();
          processLetters();
          renderLetters();
          showToast("信使设置已更新");
        });
      }
    });
    return api;
  }

  function bindLetters() {
    $("#letter-add")?.addEventListener("click", openLetterCompose);
    $("#letters-more")?.addEventListener("click", openLetterSettings);
    $("#letters-content")?.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-letter-tab]");
      if (tab) {
        lettersUi.tab = tab.dataset.letterTab;
        return renderLetters();
      }
      if (event.target.closest("[data-letter-compose]")) return openLetterCompose();
      const open = event.target.closest("[data-letter-open]");
      if (open) {
        lettersUi.open = open.dataset.letterOpen;
        return renderLetters();
      }
      if (event.target.closest("[data-letter-back]")) {
        lettersUi.open = null;
        return renderLetters();
      }
      const remove = event.target.closest("[data-letter-delete]");
      if (remove) return deleteLetter(remove.dataset.letterDelete);
    });
    if (!letterTick) {
      letterTick = setInterval(processLetters, 60000);
    }
  }

  /* ————— 是与否转盘 ————— */

  let wheelUi = { angle: 0, result: "", question: "", spinning: false, token: 0 };

  function wheelSectorMarkup() {
    return Array.from({ length: 12 }, (_, index) => {
      const angle = index * 30 + 15;
      const yes = index % 2 === 0;
      return `<span class="wheel-sector-label${yes ? " is-yes" : " is-no"}" style="transform:rotate(${angle}deg) translateY(-106px) rotate(${-angle}deg)">${yes ? "是" : "否"}</span>`;
    }).join("");
  }

  function wheelFieldSvg() {
    const center = 200;
    const ticks = Array.from({ length: 120 }, (_, index) => {
      const radians = (index / 120) * Math.PI * 2 - Math.PI / 2;
      const inner = index % 10 === 0 ? 178 : index % 5 === 0 ? 186 : 190;
      const outer = 196;
      return `<line x1="${(center + Math.cos(radians) * inner).toFixed(1)}" y1="${(center + Math.sin(radians) * inner).toFixed(1)}" x2="${(center + Math.cos(radians) * outer).toFixed(1)}" y2="${(center + Math.sin(radians) * outer).toFixed(1)}" stroke="rgba(242,247,252,${index % 10 === 0 ? ".62" : ".24"})" stroke-width="${index % 10 === 0 ? ".9" : ".45"}"/>`;
    }).join("");
    const nodes = Array.from({ length: 22 }, (_, index) => {
      const radians = (index * 137.508) * Math.PI / 180;
      const radius = 88 + ((index * 37) % 92);
      const x = center + Math.cos(radians) * radius;
      const y = center + Math.sin(radians) * radius;
      const hot = index % 9 === 0;
      const warm = index % 13 === 0;
      const color = hot ? "#ff5d7a" : warm ? "#ffbf69" : "rgba(242,247,252,.62)";
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${hot || warm ? 2 : index % 4 === 0 ? 1.5 : 1}" fill="${color}" opacity="${hot || warm ? ".9" : ".5"}"/>`;
    }).join("");
    const constellations = [
      [0, 4, 8, 14, 19],
      [3, 7, 12, 17, 21],
      [2, 6, 11, 16]
    ].map((chain, chainIndex) => {
      const points = chain.map((index) => {
        const radians = (index * 137.508) * Math.PI / 180;
        const radius = 88 + ((index * 37) % 92);
        return `${(center + Math.cos(radians) * radius).toFixed(1)},${(center + Math.sin(radians) * radius).toFixed(1)}`;
      }).join(" ");
      return `<polyline points="${points}" stroke="${chainIndex === 1 ? "rgba(255,93,122,.24)" : "rgba(242,247,252,.16)"}" stroke-width=".55" stroke-linejoin="round"/>`;
    }).join("");
    return `
      <svg viewBox="0 0 400 400" fill="none" aria-hidden="true">
        <g opacity=".8">
          <circle cx="200" cy="200" r="197" stroke="rgba(242,247,252,.16)" stroke-width=".7"/>
          <circle cx="200" cy="200" r="168" stroke="rgba(242,247,252,.12)" stroke-width=".55" stroke-dasharray="1 7"/>
          <circle cx="200" cy="200" r="136" stroke="rgba(242,247,252,.08)" stroke-width=".5"/>
          <circle cx="200" cy="200" r="72" stroke="rgba(242,247,252,.12)" stroke-width=".55" stroke-dasharray="2 4"/>
          <ellipse cx="200" cy="200" rx="188" ry="86" stroke="rgba(242,247,252,.1)" stroke-width=".55" transform="rotate(-18 200 200)"/>
          <ellipse cx="200" cy="200" rx="184" ry="62" stroke="rgba(255,93,122,.12)" stroke-width=".5" transform="rotate(26 200 200)"/>
          <path d="M200 4v392M4 200h392" stroke="rgba(242,247,252,.11)" stroke-width=".55" stroke-dasharray="1 8"/>
          ${ticks}
          ${constellations}
          ${nodes}
          <g stroke="rgba(242,247,252,.2)" stroke-width=".55">
            <path d="M200 26v10M200 364v10M26 200h10M364 200h10"/>
            <path d="M64 64h9M64 64v9M336 64h-9M336 64v9M64 336h9M64 336v-9M336 336h-9M336 336v-9"/>
          </g>
          <g fill="none" stroke="rgba(242,247,252,.14)" stroke-width=".5">
            <circle cx="72" cy="104" r="18"/>
            <circle cx="72" cy="104" r="3"/>
            <circle cx="332" cy="304" r="24"/>
            <circle cx="332" cy="304" r="4"/>
          </g>
        </g>
      </svg>
    `;
  }

  function renderWheel() {
    const container = $("#wheel-content");
    if (!container) return;
    const stops = Array.from({ length: 12 }, (_, index) => {
      const yes = index % 2 === 0;
      return `${yes ? "var(--wheel-yes)" : "var(--wheel-no)"} ${index * 30}deg ${(index + 1) * 30}deg`;
    }).join(",");
    const history = state.wheelHistory.slice(-6).reverse();
    container.innerHTML = `
      <div class="wheel-stage">
        <div class="wheel-field" aria-hidden="true">${wheelFieldSvg()}</div>
        <div class="wheel-corner wheel-corner--tl" aria-hidden="true"></div>
        <div class="wheel-corner wheel-corner--tr" aria-hidden="true"></div>
        <div class="wheel-corner wheel-corner--bl" aria-hidden="true"></div>
        <div class="wheel-corner wheel-corner--br" aria-hidden="true"></div>
        <span class="wheel-satellite wheel-satellite--a" aria-hidden="true"></span>
        <span class="wheel-satellite wheel-satellite--b" aria-hidden="true"></span>
        <div class="wheel-pointer" aria-hidden="true"><span></span></div>
        <div class="wheel-disc${wheelUi.spinning ? " is-spinning" : ""}" style="--wheel-angle:${wheelUi.angle}deg;background:conic-gradient(from 0deg,${stops})">
          <div class="wheel-inner-ring">
            ${wheelSectorMarkup()}
          </div>
        </div>
        <span class="wheel-emblem" aria-hidden="true">
          <svg viewBox="0 0 100 100" fill="none">
            <path d="M50 4 62 25 84 16 78 39 96 52 75 59 84 82 58 75 43 96 32 75 8 68 21 48 5 29 31 32Z" stroke="rgba(242,247,252,.7)" stroke-width=".9" stroke-linejoin="round"/>
            <path d="M50 18 60 36 79 40 65 55 69 74 50 65 31 74 36 55 22 40 40 36Z" stroke="rgba(242,247,252,.28)" stroke-width=".6" stroke-linejoin="round"/>
            <circle cx="50" cy="50" r="11" stroke="rgba(255,93,122,.65)" stroke-width=".8"/>
            <circle cx="50" cy="50" r="2.4" fill="#ff5d7a"/>
            <path d="M50 11v8M50 81v8M11 50h8M81 50h8" stroke="rgba(242,247,252,.5)" stroke-width=".65"/>
            <circle cx="50" cy="11" r="1.5" fill="#ffbf69"/>
            <circle cx="86" cy="61" r="1.2" fill="#f2f7fc" opacity=".7"/>
          </svg>
        </span>
      </div>
      <div class="wheel-question-wrap">
        <input id="wheel-question" type="text" maxlength="120" value="${escapeAttr(wheelUi.question)}" placeholder="在心里问一个问题…" autocomplete="off">
        <button type="button" class="wheel-spin" data-wheel-spin ${wheelUi.spinning ? "disabled" : ""}>${wheelUi.spinning ? "卜" : "问"}</button>
      </div>
      <div class="wheel-verdict${wheelUi.result ? " is-shown" : ""}" data-wheel-verdict>
        ${wheelUi.result ? `<span class="wheel-verdict-seal">${wheelUi.result === "yes" ? "是" : "否"}</span><p>${wheelUi.result === "yes" ? "可。" : "且慢。"}</p>` : `<p class="wheel-hint">静心，问卜。</p>`}
      </div>
      ${history.length ? `
        <div class="wheel-history">
          <div class="section-heading"><span>近日</span></div>
          ${history.map((item) => `
            <div class="wheel-history-row">
              <span class="wheel-history-mark">${item.result === "yes" ? "是" : "否"}</span>
              <span>${escapeHTML(item.question || "未记问题")}</span>
              <small>${timeText(item.at)}</small>
            </div>
          `).join("")}
        </div>
      ` : ""}
    `;
    container.classList.remove("is-sliding");
    void container.offsetWidth;
    container.classList.add("is-sliding");
  }

  function spinWheel() {
    if (wheelUi.spinning) return;
    const input = $("#wheel-question");
    const question = input ? input.value.trim() : "";
    if (!question) {
      showToast("先问一个问题");
      input?.focus();
      return;
    }
    const index = randInt(0, 11);
    const result = index % 2 === 0 ? "yes" : "no";
    const turns = randInt(5, 7);
    const start = Number(wheelUi.angle) || 0;
    const targetAngle = (360 - (index * 30 + 15)) % 360;
    const startAngle = ((start % 360) + 360) % 360;
    const delta = ((targetAngle - startAngle) % 360 + 360) % 360;
    const target = start + turns * 360 + delta;
    wheelUi.spinning = true;
    wheelUi.question = question;
    const disk = $(".wheel-disc");
    const button = $("[data-wheel-spin]");
    if (button) {
      button.disabled = true;
      button.textContent = "卜";
    }
    if (disk) {
      disk.style.transition = "transform 5.4s cubic-bezier(0.12, 0.72, 0.1, 1)";
      disk.style.transform = `rotate(${target}deg)`;
    }
    const token = ++wheelUi.token;
    setTimeout(() => {
      if (token !== wheelUi.token) return;
      wheelUi.spinning = false;
      wheelUi.angle = target % 360;
      wheelUi.result = result;
      state.wheelHistory.push({
        id: uid("wheel_"),
        question,
        result,
        at: Date.now()
      });
      state.wheelHistory = state.wheelHistory.slice(-60);
      markModule("wheel");
      renderWheel();
    }, 5500);
  }

  function bindWheel() {
    $("#wheel-content")?.addEventListener("click", (event) => {
      if (event.target.closest("[data-wheel-spin]")) spinWheel();
    });
    $("#wheel-content")?.addEventListener("input", (event) => {
      if (event.target.id === "wheel-question") wheelUi.question = event.target.value;
    });
  }

  function settingNavRow(icon, label, value, detail) {
    return `
      <button type="button" class="settings-row" data-setting-detail="${detail}">
        <span class="settings-row-icon">${icon}</span>
        <span class="settings-row-copy">
          <span class="settings-row-label">${escapeHTML(label)}</span>
          <span class="settings-row-value">${escapeHTML(value || "")}</span>
        </span>
        ${icons.chevronRight}
      </button>
    `;
  }

  function switchRow(label, key, on, icon) {
    return `
      <div class="settings-row">
        ${icon ? `<span class="settings-row-icon">${icon}</span>` : ""}
        <div class="settings-row-copy"><div class="settings-row-label">${escapeHTML(label)}</div></div>
        <button type="button" class="switch${on ? " is-on" : ""}" data-setting-toggle="${key}" role="switch" aria-checked="${on}"></button>
      </div>
    `;
  }

  function rangeFill(value, min, max) {
    return `${((Number(value) - min) / (max - min)) * 100}%`;
  }

  function renderSettingsRoot() {
    const settings = state.settings;
    const identityLabel = presenceIdentity().label;
    const control = state.control || {};
    const controlInfo = controlCharacterInfo();
    const controlLabel = !control.enabled
      ? "未开启"
      : `控制开 · ${controlInfo ? controlInfo.person.name : "未选择角色"}${control.surveillanceEnabled ? " · 监视开" : ""}`;
    const bootLock = settings.bootLock || {};
    const bootLockReady = !!(bootLock.enabled && String(bootLock.question || "").trim() && String(bootLock.password || ""));
    const bootLockLabel = bootLockReady ? "已开启" : bootLock.enabled ? "待完善问题与密码" : "未开启";
    return `
      <div class="settings-group">
        <div class="settings-group-label">对话</div>
        <div class="settings-card">
          ${settingNavRow(icons.chat, "聊天设置", `${settings.replyMin}–${settings.replyMax} 秒 · 已读 ${settings.readDelay} 秒 · 主动${settings.activeEnabled ? "开" : "关"}`, "chat")}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">外观</div>
        <div class="settings-card">
          ${settingNavRow(icons.palette, "外观与字体", `${THEME_LABELS[settings.theme] || "跟随系统"} · ${settings.fontSize}px`, "appearance")}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">通话</div>
        <div class="settings-card">
          ${settingNavRow(icons.phone, "通话设置", `${state.calls.length} 条记录`, "call")}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">内容与数据</div>
        <div class="settings-card">
          ${settingNavRow(icons.bell, "通知", `${settings.notifications ? "系统通知开" : "系统通知关"} · 应用内${settings.inAppNotify ? "开" : "关"} · 他来了${settings.besideArrivalNotify ? "开" : "关"}`, "sound")}
          ${settingNavRow(icons.download, "数据与备份", `${state.cards.items.length} 条主字卡 · ${visibleMessages().length} 条消息`, "data")}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">角色控制</div>
        <div class="settings-card">
          ${settingNavRow(icons.lock, "角色控制与监视", controlLabel, "control")}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">开机锁</div>
        <div class="settings-card">
          ${settingNavRow(icons.lock, "开机锁", bootLockLabel, "bootlock")}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">沉浸</div>
        <div class="settings-card">
          ${settingNavRow(icons.eye, "沉浸模式", `${settings.fullscreenMode ? "全屏开" : "全屏关"} · 专注${settings.focusMode ? "开" : "关"}`, "immersion")}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">运行</div>
        <div class="settings-card">
          ${switchRow("后台保活", "keepAlive", settings.keepAlive)}
          <button type="button" class="settings-row" data-install-app>
            <span class="settings-row-icon">${icons.download}</span>
            <span class="settings-row-copy"><span class="settings-row-label">添加到桌面</span></span>
            ${icons.chevronRight}
          </button>
          <button type="button" class="settings-row" data-presence-config>
            <span class="settings-row-icon">${icons.clock}</span>
            <span class="settings-row-copy"><span class="settings-row-label">时间感知</span><span class="settings-row-value">${escapeHTML(identityLabel)}${settings.presenceEndpoint ? " · 云端" : " · 本地"}</span></span>
            ${icons.chevronRight}
          </button>
        </div>
      </div>

      <div class="settings-footer">Z</div>
    `;
  }

  function renderSettingsChat() {
    const settings = state.settings;
    return `
      <div class="settings-group">
        <div class="settings-group-label">回应</div>
        <div class="settings-card">
          <div class="field-block">
            <div class="field-label-line"><span>回复延迟</span><span>秒</span></div>
            <div class="dual-fields">
              <input class="field-number" type="number" inputmode="numeric" min="1" max="120" value="${settings.replyMin}" data-number-pair="reply" data-number-part="min">
              <span class="field-dash">—</span>
              <input class="field-number" type="number" inputmode="numeric" min="1" max="180" value="${settings.replyMax}" data-number-pair="reply" data-number-part="max">
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>角色已读时长</span><span>秒</span></div>
            <div class="dual-fields">
              <input class="field-number" type="number" inputmode="numeric" min="1" max="120" value="${settings.readDelay}" data-setting-number="readDelay">
              <span class="field-unit">秒</span>
            </div>
            <div class="field-hint">发送消息后，角色多久将消息标记为已读。</div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>主动消息</span><button type="button" class="switch${settings.activeEnabled ? " is-on" : ""}" data-setting-toggle="activeEnabled" role="switch" aria-checked="${settings.activeEnabled}"></button></div>
            <div class="dual-fields">
              <input class="field-number" type="number" inputmode="numeric" min="1" max="1440" value="${settings.activeMin}" data-number-pair="active" data-number-part="min">
              <span class="field-dash">—</span>
              <input class="field-number" type="number" inputmode="numeric" min="1" max="1440" value="${settings.activeMax}" data-number-pair="active" data-number-part="max">
              <span class="field-unit">分钟</span>
            </div>
            <button type="button" class="field-action" data-active-now>${icons.clock}<span>现在主动发一条</span></button>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>已读不回</span><button type="button" class="switch${settings.noReplyEnabled ? " is-on" : ""}" data-setting-toggle="noReplyEnabled" role="switch" aria-checked="${settings.noReplyEnabled}"></button></div>
            <div class="range-wrap">
              <input type="range" min="0" max="100" step="1" value="${settings.noReplyChance}" data-setting-range="noReplyChance" style="--range-fill:${rangeFill(settings.noReplyChance, 0, 100)}">
              <output data-output-for="noReplyChance">${settings.noReplyChance}%</output>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>角色撤回</span><button type="button" class="switch${settings.partnerRecallEnabled ? " is-on" : ""}" data-setting-toggle="partnerRecallEnabled" role="switch" aria-checked="${settings.partnerRecallEnabled}"></button></div>
            <div class="range-wrap">
              <input type="range" min="0" max="100" step="1" value="${settings.partnerRecallChance}" data-setting-range="partnerRecallChance" style="--range-fill:${rangeFill(settings.partnerRecallChance, 0, 100)}">
              <output data-output-for="partnerRecallChance">${settings.partnerRecallChance}%</output>
            </div>
            <div class="field-hint">角色发来的文字消息按此概率在几秒后撤回。</div>
          </div>
          ${switchRow("引用回复", "quoteEnabled", settings.quoteEnabled)}
          ${switchRow("回车发送", "enterToSend", settings.enterToSend)}
          <div class="field-block">
            <div class="field-label-line"><span>拼接字卡</span><button type="button" class="switch${settings.combineEnabled ? " is-on" : ""}" data-setting-toggle="combineEnabled" role="switch" aria-checked="${settings.combineEnabled}"></button></div>
            <div class="dual-fields">
              <input class="field-number" type="number" inputmode="numeric" min="2" max="6" value="${settings.combineMin}" data-number-pair="combine" data-number-part="min">
              <span class="field-dash">—</span>
              <input class="field-number" type="number" inputmode="numeric" min="2" max="6" value="${settings.combineMax}" data-number-pair="combine" data-number-part="max">
              <span class="field-unit">张</span>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>输入文案</span></div>
            <input class="field-text" type="text" maxlength="40" value="${escapeAttr(settings.typingText)}" data-setting-text="typingText" placeholder="正在输入">
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">字卡乱码</div>
        <div class="settings-card">
          ${switchRow("启用乱码", "cardGlitchEnabled", settings.cardGlitchEnabled)}
          <div class="field-block">
            <div class="field-label-line"><span>触发概率</span></div>
            <div class="range-wrap">
              <input type="range" min="0" max="100" step="1" value="${settings.cardGlitchChance}" data-setting-range="cardGlitchChance" style="--range-fill:${rangeFill(settings.cardGlitchChance, 0, 100)}">
              <output data-output-for="cardGlitchChance">${settings.cardGlitchChance}%</output>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>乱码字数</span></div>
            <div class="range-wrap">
              <input type="range" min="1" max="8" step="1" value="${settings.cardGlitchCount}" data-setting-range="cardGlitchCount" style="--range-fill:${rangeFill(settings.cardGlitchCount, 1, 8)}">
              <output data-output-for="cardGlitchCount">${settings.cardGlitchCount} 字</output>
            </div>
            <div class="field-hint">角色发送字卡时，随机把其中几个字替换成符号。</div>
          </div>
        </div>
      </div>

      <div class="settings-footer">Z</div>
    `;
  }

  function openThemePreview() {
    const preview = $("#theme-preview");
    if (!preview) return;
    const clock = $("#theme-preview-clock");
    if (clock) clock.textContent = `${pad2(new Date().getHours())}:${pad2(new Date().getMinutes())}`;
    paintThemeBackgroundLayer($("#theme-preview-bg"), state.settings.themeBackground);
    preview.hidden = false;
    requestAnimationFrame(() => preview.classList.add("is-open"));
  }

  function closeThemePreview() {
    const preview = $("#theme-preview");
    if (!preview || preview.hidden) return;
    preview.classList.remove("is-open");
    setTimeout(() => {
      if (!preview.classList.contains("is-open")) preview.hidden = true;
    }, 260);
  }

  function uploadThemeBackground() {
    chooseFile("image/*", async (file) => {
      try {
        const data = await imageFileToDataURL(file, 2200, 0.84);
        state.settings.themeBackground = Object.assign({}, state.settings.themeBackground, {
          type: "image",
          image: data
        });
        saveState();
        applyThemeBackground();
        rerenderSettingsKeepScroll();
        showToast("主题背景已更新");
      } catch (error) {
        showToast("图片读取失败");
      }
    });
  }

  const THEME_BG_PRESETS = [
    { id: "orbit", name: "轨道" },
    { id: "rain", name: "数据雨" },
    { id: "topography", name: "等高线" },
    { id: "silence", name: "静默" }
  ];

  function themeBackgroundGroupMarkup() {
    const bg = state.settings.themeBackground;
    const active = bg.type === "preset" || (bg.type === "image" && !!bg.image);
    return `
      <div class="settings-group">
        <div class="settings-group-label">主题背景</div>
        <div class="settings-card">
          <div class="field-block">
            <div class="segmented">
              ${[["none", "无"], ["preset", "氛围"], ["image", "图片"]].map(([type, label]) => `<button type="button" class="${bg.type === type ? "is-active" : ""}" data-theme-bg-type="${type}">${label}</button>`).join("")}
            </div>
          </div>
          ${bg.type === "preset" ? `
            <div class="field-block">
              <div class="theme-bg-preset-grid">
                ${THEME_BG_PRESETS.map((preset) => `
                  <button type="button" class="theme-bg-choice${bg.preset === preset.id ? " is-active" : ""}" data-theme-bg-preset="${preset.id}">
                    <span class="theme-bg-choice-swatch" data-preview-preset="${preset.id}"></span>
                    <span>${preset.name}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          ` : ""}
          ${bg.type === "image" ? `
            <div class="field-block">
              <button type="button" class="upload-tile" data-theme-bg-upload>
                <span class="upload-thumb${bg.image ? " has-image" : ""}"${bg.image ? ` style="background-image:url(${JSON.stringify(bg.image)})"` : ""}></span>
                <span>${bg.image ? "更换背景图片" : "选择背景图片"}</span>
                ${icons.upload}
              </button>
              ${bg.image ? `<button type="button" class="wide-button is-danger" style="margin-top:8px;height:36px" data-theme-bg-clear>移除图片</button>` : ""}
            </div>
          ` : ""}
          ${active ? `
            <div class="field-block">
              <div class="field-label-line"><span>透明度</span><span data-theme-bg-output="transparency">${bg.transparency}%</span></div>
              <div class="range-wrap">
                <input type="range" min="0" max="85" step="1" value="${bg.transparency}" data-theme-bg-range="transparency" style="--range-fill:${rangeFill(bg.transparency, 0, 85)}">
              </div>
            </div>
            <div class="field-block">
              <div class="field-label-line"><span>模糊</span><span data-theme-bg-output="blur">${bg.blur}px</span></div>
              <div class="range-wrap">
                <input type="range" min="0" max="30" step="1" value="${bg.blur}" data-theme-bg-range="blur" style="--range-fill:${rangeFill(bg.blur, 0, 30)}">
              </div>
            </div>
            <div class="field-block">
              <div class="field-label-line"><span>遮罩</span><span data-theme-bg-output="overlay">${bg.overlay}%</span></div>
              <div class="range-wrap">
                <input type="range" min="0" max="85" step="1" value="${bg.overlay}" data-theme-bg-range="overlay" style="--range-fill:${rangeFill(bg.overlay, 0, 85)}">
              </div>
            </div>
          ` : ""}
          <div class="field-block">
            <button type="button" class="wide-button theme-bg-preview-button" data-theme-bg-preview>
              ${icons.eye}<span>预览背景</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function iconSettingsGroupMarkup() {
    const settings = state.settings;
    return `
      <div class="settings-group">
        <div class="settings-group-label">图标</div>
        <div class="settings-card">
          ${switchRow("半透明玻璃材质", "iconGlass", settings.iconGlass, icons.spark)}
          <div class="field-block">
            <div class="icon-glass-preview" aria-hidden="true">
              <span class="app-icon app-icon--ink">${icons.chat}</span>
              <span class="app-icon app-icon--call">${icons.phone}</span>
              <span class="app-icon app-icon--paper">${icons.card}</span>
              <span class="icon-glass-preview-caption">实时预览</span>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>玻璃透明度</span><span data-icon-output="iconOpacity">${settings.iconOpacity}%</span></div>
            <div class="range-wrap">
              <input type="range" min="0" max="95" step="1" value="${settings.iconOpacity}" data-icon-range="iconOpacity" style="--range-fill:${rangeFill(settings.iconOpacity, 0, 95)}">
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>磨砂</span><span data-icon-output="iconFrost">${settings.iconFrost}px</span></div>
            <div class="range-wrap">
              <input type="range" min="0" max="30" step="1" value="${settings.iconFrost}" data-icon-range="iconFrost" style="--range-fill:${rangeFill(settings.iconFrost, 0, 30)}">
            </div>
          </div>
          <div class="settings-row">
            <span class="settings-row-icon">${icons.spark}</span>
            <div class="settings-row-copy">
              <div class="settings-row-label">图标 CSS</div>
              <div class="settings-row-value">${settings.iconCSS ? (settings.iconCSS.startsWith("http") ? "URL" : "CSS") : "未设置"}</div>
            </div>
            <button type="button" class="round-button" data-icon-css style="width:31px;height:31px">${icons.edit}</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderSettingsAppearance() {
    const settings = state.settings;
    const bg = settings.chatBackground;
    const bubble = settings.bubble;
    const backgroundStyle = bg.image ? `style="background-image:url(${JSON.stringify(bg.image)})"` : "";
    const bubbleLabels = { classic: "微信", mono: "黑白", card: "卡片", plain: "纯文字", custom: "自定义" };
    const bubbleChoices = ["classic", "mono", "card", "plain", "custom"].map((preset) => `
      <button type="button" class="bubble-choice${settings.bubblePreset === preset ? " is-active" : ""}" data-bubble-choice="${preset}">
        <span class="bubble-choice-swatch"><i></i><i></i></span>
        <span>${bubbleLabels[preset]}</span>
      </button>
    `).join("");
    return `
      <div class="settings-group">
        <div class="settings-group-label">主题</div>
        <div class="settings-card">
          <div class="field-block">
            <div class="segmented">
              ${["auto", "light", "dark"].map((theme) => `<button type="button" class="${settings.theme === theme ? "is-active" : ""}" data-theme-choice="${theme}">${THEME_LABELS[theme]}</button>`).join("")}
            </div>
          </div>
          <div class="settings-row">
            <span class="settings-row-icon">${icons.spark}</span>
            <div class="settings-row-copy">
              <div class="settings-row-label">主题 CSS</div>
              <div class="settings-row-value">${settings.themeCSS ? (settings.themeCSS.startsWith("http") ? "URL" : "CSS") : "未设置"}</div>
            </div>
            <button type="button" class="round-button" data-theme-css style="width:31px;height:31px">${icons.edit}</button>
          </div>
        </div>
      </div>

      ${themeBackgroundGroupMarkup()}
      ${iconSettingsGroupMarkup()}

      <div class="settings-group">
        <div class="settings-group-label">聊天背景</div>
        <div class="settings-card">
          <div class="field-block">
            <div class="segmented">
              ${[["none", "默认"], ["image", "图片"], ["gradient", "渐变"], ["solid", "纯色"]].map(([type, label]) => `<button type="button" class="${bg.type === type ? "is-active" : ""}" data-bg-type="${type}">${label}</button>`).join("")}
            </div>
          </div>

          <div class="field-block">
            <div class="chat-preview" id="chat-preview">
              <div class="chat-preview-bg" id="chat-preview-bg"></div>
              <div class="chat-preview-overlay" id="chat-preview-overlay"></div>
              <div class="chat-preview-veil"></div>
              <div class="chat-preview-msgs">
                <div class="chat-preview-bubble message message-received">今天也辛苦了。</div>
                <div class="chat-preview-bubble is-right message message-sent">在忙吗？</div>
              </div>
            </div>
          </div>

          ${bg.type === "image" ? `
            <div class="field-block">
              <button type="button" class="upload-tile" data-upload-background>
                <span class="upload-thumb" ${backgroundStyle}></span>
                <span>${bg.image ? "更换图片" : "选择图片"}</span>
                ${icons.upload}
              </button>
              ${bg.image ? `<button type="button" class="wide-button is-danger" style="margin-top:8px;height:36px" data-clear-background>移除图片</button>` : ""}
            </div>
            <div class="field-block">
              <div class="field-label-line"><span>透明度</span></div>
              <div class="range-wrap">
                <input type="range" min="10" max="100" step="1" value="${bg.opacity}" data-bg-range="opacity" style="--range-fill:${rangeFill(bg.opacity, 10, 100)}">
                <output data-bg-output="opacity">${bg.opacity}%</output>
              </div>
            </div>
            <div class="field-block">
              <div class="field-label-line"><span>模糊度</span></div>
              <div class="range-wrap">
                <input type="range" min="0" max="20" step="1" value="${bg.blur}" data-bg-range="blur" style="--range-fill:${rangeFill(bg.blur, 0, 20)}">
                <output data-bg-output="blur">${bg.blur}px</output>
              </div>
            </div>
            <div class="field-block">
              <div class="field-label-line"><span>平铺</span></div>
              <div class="segmented">
                ${[["cover", "铺满"], ["repeat", "平铺"], ["repeat-x", "横向"], ["repeat-y", "纵向"]].map(([tile, label]) => `<button type="button" class="${bg.tile === tile ? "is-active" : ""}" data-bg-tile="${tile}">${label}</button>`).join("")}
              </div>
            </div>
          ` : ""}

          ${bg.type === "gradient" ? `
            <div class="field-block">
              <div class="color-field"><span>起色</span><input type="color" value="${escapeAttr(bg.gradientFrom)}" data-bg-color="gradientFrom"></div>
              <div class="color-field"><span>止色</span><input type="color" value="${escapeAttr(bg.gradientTo)}" data-bg-color="gradientTo"></div>
            </div>
            <div class="field-block">
              <div class="field-label-line"><span>角度</span></div>
              <div class="range-wrap">
                <input type="range" min="0" max="360" step="1" value="${bg.gradientAngle}" data-bg-range="gradientAngle" style="--range-fill:${rangeFill(bg.gradientAngle, 0, 360)}">
                <output data-bg-output="gradientAngle">${bg.gradientAngle}°</output>
              </div>
            </div>
          ` : ""}

          ${bg.type === "solid" ? `
            <div class="field-block">
              <div class="color-field"><span>颜色</span><input type="color" value="${escapeAttr(bg.solid)}" data-bg-color="solid"></div>
            </div>
          ` : ""}

          ${bg.type !== "none" ? `
            <div class="field-block">
              <div class="field-label-line"><span>遮罩浓度</span></div>
              <div class="range-wrap">
                <input type="range" min="0" max="85" step="1" value="${bg.overlay}" data-bg-range="overlay" style="--range-fill:${rangeFill(bg.overlay, 0, 85)}">
                <output data-bg-output="overlay">${bg.overlay}%</output>
              </div>
            </div>
          ` : ""}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">气泡</div>
        <div class="settings-card">
          <div class="field-block">
            <div class="bubble-preset-grid">${bubbleChoices}</div>
          </div>
          ${settings.bubblePreset === "custom" ? `
            <div class="field-block">
              <div class="color-field"><span>左侧颜色</span><input type="color" value="${escapeAttr(bubble.leftBg)}" data-bubble-color="leftBg"></div>
              <div class="color-field"><span>右侧颜色</span><input type="color" value="${escapeAttr(bubble.rightBg)}" data-bubble-color="rightBg"></div>
              <div class="color-field"><span>左侧文字</span><input type="color" value="${escapeAttr(bubble.leftInk)}" data-bubble-color="leftInk"></div>
              <div class="color-field"><span>右侧文字</span><input type="color" value="${escapeAttr(bubble.rightInk)}" data-bubble-color="rightInk"></div>
            </div>
            <div class="field-block">
              <div class="field-label-line"><span>圆角</span></div>
              <div class="range-wrap">
                <input type="range" min="0" max="28" step="1" value="${bubble.radius}" data-bubble-range="radius" style="--range-fill:${rangeFill(bubble.radius, 0, 28)}">
                <output data-bubble-output="radius">${bubble.radius}px</output>
              </div>
            </div>
            <div class="field-block">
              <div class="field-label-line"><span>边框</span></div>
              <div class="range-wrap">
                <input type="range" min="0" max="4" step="1" value="${bubble.borderWidth}" data-bubble-range="borderWidth" style="--range-fill:${rangeFill(bubble.borderWidth, 0, 4)}">
                <output data-bubble-output="borderWidth">${bubble.borderWidth}px</output>
              </div>
              <div class="color-field"><span>边框颜色</span><input type="color" value="${escapeAttr(bubble.borderColor)}" data-bubble-color="borderColor"></div>
            </div>
            <div class="field-block">
              <div class="field-label-line"><span>最大宽度</span></div>
              <div class="range-wrap">
                <input type="range" min="55" max="92" step="1" value="${bubble.maxWidth}" data-bubble-range="maxWidth" style="--range-fill:${rangeFill(bubble.maxWidth, 55, 92)}">
                <output data-bubble-output="maxWidth">${bubble.maxWidth}%</output>
              </div>
            </div>
            ${switchRow("阴影", "bubbleShadow", bubble.shadow)}
          ` : ""}
          <button type="button" class="field-action" data-bubble-advanced>${icons.spark}<span>气泡 CSS</span></button>
          <div class="field-block"><div class="field-hint">用一段 CSS 控制气泡、苹果贴纸和图片消息外观。</div></div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">字体</div>
        <div class="settings-card">
          <div class="field-block">
            <div class="field-label-line"><span>全局字号</span></div>
            <div class="range-wrap">
              <input type="range" min="12" max="22" step="1" value="${settings.fontSize}" data-setting-range="fontSize" style="--range-fill:${rangeFill(settings.fontSize, 12, 22)}">
              <output data-output-for="fontSize">${settings.fontSize}px</output>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>系统字体</span></div>
            <input class="field-text" type="text" value="${escapeAttr(settings.systemFont)}" data-setting-text="systemFont" spellcheck="false">
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>气泡字体</span></div>
            <input class="field-text" type="text" value="${escapeAttr(settings.bubbleFont)}" data-setting-text="bubbleFont" placeholder="留空沿用系统字体" spellcheck="false">
          </div>
          <div class="settings-row">
            <span class="settings-row-icon">${icons.spark}</span>
            <div class="settings-row-copy">
              <div class="settings-row-label">字体 CSS</div>
              <div class="settings-row-value">${settings.fontCSS ? (settings.fontCSS.startsWith("http") ? "URL" : "CSS") : "未设置"}</div>
            </div>
            <button type="button" class="round-button" data-font-css style="width:31px;height:31px">${icons.edit}</button>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">显示</div>
        <div class="settings-card">
          ${switchRow("名称", "showName", state.profile.showName)}
          ${switchRow("头像", "showAvatar", state.profile.showAvatar)}
          ${switchRow("常显时间", "showTimestamp", settings.showTimestamp)}
          ${switchRow("已读状态", "showRead", settings.showRead)}
          <div class="field-block">
            <div class="field-label-line"><span>已读形式</span></div>
            <div class="segmented">
              ${[["text", "文字"], ["shape", "形状"]].map(([style, label]) => `<button type="button" class="${settings.readStyle === style ? "is-active" : ""}" data-read-style="${style}">${label}</button>`).join("")}
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>已读文案</span></div>
            <input class="field-text" type="text" maxlength="20" value="${escapeAttr(settings.readText)}" data-setting-text="readText" placeholder="已读">
          </div>
        </div>
      </div>
      <div class="settings-footer">Z</div>
    `;
  }

  function renderSettingsBootLock() {
    const lock = state.settings.bootLock || { enabled: false, question: "", password: "" };
    const ready = !!(String(lock.question || "").trim() && String(lock.password || ""));
    return `
      <div class="settings-group">
        <div class="settings-group-label">开机锁</div>
        <div class="settings-card">
          ${switchRow("启用开机锁", "bootLockEnabled", lock.enabled)}
          <div class="field-block">
            <div class="field-label-line"><span>开机问题</span></div>
            <input class="field-text" type="text" maxlength="80" value="${escapeAttr(lock.question)}" data-bootlock="question" placeholder="例如：今天想我了吗？" autocomplete="off">
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>开机密码</span></div>
            <input class="field-text" type="text" maxlength="80" value="${escapeAttr(lock.password)}" data-bootlock="password" placeholder="设置解锁密码" autocomplete="off">
          </div>
          <div class="field-hint">开启后，每次打开网站都需要先回答问题并输入密码。密码仅保存在本机。${lock.enabled && !ready ? " 请先填写开机问题与密码。" : ""}</div>
        </div>
      </div>
      <div class="settings-footer">Z</div>
    `;
  }

  function renderSettingsImmersion() {
    const settings = state.settings;
    return `
      <div class="settings-group">
        <div class="settings-group-label">沉浸</div>
        <div class="settings-card">
          ${switchRow("全屏模式", "fullscreenMode", settings.fullscreenMode)}
          ${switchRow("专注模式", "focusMode", settings.focusMode)}
        </div>
      </div>
      <div class="settings-group">
        <div class="settings-card">
          <div class="field-hint">全屏模式会隐藏模拟状态栏并铺满屏幕；专注模式会在对话中隐藏顶部信息。开启状态会保存到本地。</div>
        </div>
      </div>
      <div class="settings-footer">Z</div>
    `;
  }

  function renderSettingsSound() {
    const settings = state.settings;
    return `
      <div class="settings-group">
        <div class="settings-group-label">通知</div>
        <div class="settings-card">
          ${switchRow("系统通知", "notifications", settings.notifications, icons.bell)}
          ${switchRow("页面弹窗", "inAppNotify", settings.inAppNotify)}
          ${switchRow("他来了", "besideArrivalNotify", settings.besideArrivalNotify, icons.spark)}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">提示音</div>
        <div class="settings-card">
          ${switchRow("发送提示音", "soundEnabled", settings.soundEnabled, icons.volume)}
          ${switchRow("随机播放", "soundRandom", settings.soundRandom)}
          <div class="field-block">
            <div class="sound-row">
              <button type="button" class="sound-icon" data-play-default aria-label="试听">${icons.play}</button>
              <span class="sound-name">默认提示音</span>
              <span class="manage-count">Z</span>
            </div>
            ${settings.sounds.map((sound) => `
              <div class="sound-row" data-sound-row="${sound.id}">
                <button type="button" class="sound-icon" data-play-sound="${sound.id}" aria-label="试听">${icons.play}</button>
                <span class="sound-name">${escapeHTML(sound.name)}</span>
                <button type="button" class="sound-delete" data-delete-sound="${sound.id}" aria-label="删除提示音">${icons.trash}</button>
              </div>
            `).join("")}
            <button type="button" class="add-member" data-upload-sound>${icons.plus}<span>添加提示音</span></button>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">来电提示音</div>
        <div class="settings-card">
          ${switchRow("来电提示音", "callRingEnabled", settings.callRingEnabled)}
          <div class="field-block">
            ${settings.callRingSound ? `
              <div class="sound-row">
                <button type="button" class="sound-icon" data-preview-ring aria-label="试听">${icons.play}</button>
                <span class="sound-name">${escapeHTML(settings.callRingName || "自定义铃声")}</span>
                <button type="button" class="sound-delete" data-clear-ring aria-label="移除铃声">${icons.trash}</button>
              </div>
            ` : ""}
            <button type="button" class="add-member" data-upload-ring>${icons.plus}<span>导入提示音乐</span></button>
          </div>
        </div>
      </div>

      <div class="settings-footer">Z</div>
    `;
  }

  function dataKindRow(kind) {
    const meta = DATA_KIND_META[kind];
    return `
      <button type="button" class="settings-row" data-data-kind="${kind}">
        <span class="settings-row-icon">${meta.icon()}</span>
        <span class="settings-row-copy">
          <span class="settings-row-label">${escapeHTML(meta.label)}</span>
          <span class="settings-row-value">${escapeHTML(dataKindCount(kind))}</span>
        </span>
        ${icons.chevronRight}
      </button>
    `;
  }

  function renderSettingsControl() {
    const control = state.control || {};
    const info = controlCharacterInfo();
    const focusActive = Number(control.focusUntil || 0) > Date.now();
    const events = Array.isArray(control.events) ? control.events.slice(0, 8) : [];
    const people = [
      ...(partnerIsVisible() ? [{ id: "partner", person: state.profile.partner, role: "主角色" }] : []),
      ...state.profile.group.members.map((member) => ({ id: member.id, person: member, role: "联系人" }))
    ];
    return `
      <div class="settings-group">
        <div class="settings-group-label">角色控制</div>
        <div class="settings-card">
          ${switchRow("启用控制", "controlEnabled", !!control.enabled, icons.lock)}
          ${switchRow("启用监视", "surveillanceEnabled", !!control.surveillanceEnabled, icons.eye)}
          <div class="field-block"><div class="field-hint">监视可能自动删除其他普通联系人及其聊天记录，不会删除主角色。控制权只属于下面选中的角色。</div></div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">拥有控制权的角色</div>
        <div class="settings-card">
          ${people.length ? people.map((item) => `
            <button type="button" class="control-person-row${control.characterId === item.id ? " is-active" : ""}" data-control-character="${escapeAttr(item.id)}">
              ${avatarMarkup(item.person, { className: "control-person-avatar", fallback: (item.person.name || "角").slice(0, 1) })}
              <span class="control-person-copy"><b>${escapeHTML(item.person.name || "未命名")}</b><small>${item.role}</small></span>
              ${control.characterId === item.id ? `<span class="control-person-check">${icons.check}</span>` : ""}
            </button>
          `).join("") : `<div class="empty-state" style="min-height:120px"><p>还没有可选角色</p></div>`}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">状态</div>
        <div class="settings-card">
          <div class="settings-row">
            <div class="settings-row-copy"><div class="settings-row-label">当前角色</div><div class="settings-row-value">${info ? escapeHTML(info.person.name) : "未选择"}</div></div>
          </div>
          <div class="settings-row">
            <div class="settings-row-copy"><div class="settings-row-label">上次回复</div><div class="settings-row-value">${control.lastReplyAt ? `${dayText(control.lastReplyAt)} ${timeText(control.lastReplyAt)}` : "尚未记录"}</div></div>
          </div>
          <div class="settings-row">
            <div class="settings-row-copy"><div class="settings-row-label">专注勿打扰</div><div class="settings-row-value">${focusActive ? `至 ${dayText(control.focusUntil)} ${timeText(control.focusUntil)}` : "未开启"}</div></div>
            ${focusActive ? `<button type="button" class="control-clear-dnd" data-control-clear-dnd>解除</button>` : ""}
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">最近事件</div>
        <div class="settings-card">
          ${events.length ? events.map((event) => `
            <div class="control-event-row">
              <span>${escapeHTML(controlEventLabel(event.type))}</span>
              <b>${escapeHTML(event.text)}</b>
              <small>${dayText(event.at)} ${timeText(event.at)}</small>
            </div>
          `).join("") : `<div class="field-block"><div class="field-hint">暂无事件</div></div>`}
        </div>
      </div>
      <div class="settings-footer">Z</div>
    `;
  }

  function renderSettingsData() {
    return `
      <div class="settings-group">
        <div class="settings-group-label">全部数据</div>
        <div class="settings-card">
          <div class="data-actions">
            <button type="button" class="wide-button is-solid" data-data-action="export">${icons.download}<span>导出全部数据</span></button>
            <button type="button" class="wide-button" data-data-action="import">${icons.upload}<span>导入全部数据</span></button>
            <button type="button" class="wide-button" data-data-action="import-chatapp">${icons.upload}<span>导入 ChatApp 备份</span></button>
            <button type="button" class="wide-button is-danger" data-data-action="reset">${icons.trash}<span>重置所有数据</span></button>
          </div>
        </div>
      </div>
      <div class="settings-group">
        <div class="settings-group-label">自定义回复（按用途分组）</div>
        <div class="settings-card">
          ${dataKindRow("cards")}
          <button type="button" class="settings-row" data-external-library-import>
            <span class="settings-row-icon">${icons.upload}</span>
            <span class="settings-row-copy">
              <span class="settings-row-label">导入外部字卡库</span>
              <span class="settings-row-value">回复 / 拍一拍 / 状态 / 格言 / 开场白</span>
            </span>
            ${icons.chevronRight}
          </button>
          <div class="settings-row settings-row--static">
            <div class="settings-row-copy">
              <div class="settings-row-label">用途分布</div>
              <div class="settings-row-value">聊天 ${cardsForPurpose("chat").length} · 拍一拍 ${cardsForPurpose("pat").length} · 心情 ${cardsForPurpose("mood").length} · 格言 ${cardsForPurpose("motto").length} · 状态 ${cardsForPurpose("status").length} · 今天做了什么 ${cardsForPurpose("did").length} · 表情 ${state.stickers.custom.length}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="settings-group">
        <div class="settings-group-label">分项导入导出</div>
        <div class="settings-card">
          ${dataKindRow("chat")}
          ${dataKindRow("stickers")}
          ${dataKindRow("roles")}
          ${dataKindRow("appearance")}
          ${dataKindRow("settings")}
          ${dataKindRow("moments")}
          ${dataKindRow("letters")}
          ${dataKindRow("calls")}
          ${dataKindRow("wallet")}
          ${dataKindRow("shop")}
          ${dataKindRow("calendar")}
          ${dataKindRow("wheel")}
        </div>
      </div>
      <div class="settings-group">
        <div class="settings-group-label">当前</div>
        <div class="settings-card">
          <div class="settings-row">
            <div class="settings-row-copy">
              <div class="settings-row-label">自定义回复</div>
              <div class="settings-row-value">${state.cards.items.length} 张 · ${state.cards.groups.length} 组</div>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-copy">
              <div class="settings-row-label">消息</div>
              <div class="settings-row-value">${visibleMessages().length} 条</div>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-copy">
              <div class="settings-row-label">朋友圈</div>
              <div class="settings-row-value">${state.moments.filter((post) => !post.deletedAt).length} 条 · ${state.moments.reduce((sum, post) => sum + post.comments.length, 0)} 条评论</div>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-copy">
              <div class="settings-row-label">信件</div>
              <div class="settings-row-value">${state.letters.filter((letter) => !letter.deletedAt).length} 封 · 未读 ${unreadLetterCount()}</div>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-copy">
              <div class="settings-row-label">余额</div>
              <div class="settings-row-value">${moneyText(walletBalanceCents())} · ${state.redPackets.length} 个红包</div>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-copy">
              <div class="settings-row-label">实时状态</div>
              <div class="settings-row-value">${statusCardPool().length} 张状态字卡 · ${state.widgets.filter((widget) => widget.type === "status").length} 个首页插件</div>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-copy">
              <div class="settings-row-label">音效</div>
              <div class="settings-row-value">${state.settings.sounds.length + 1} 段</div>
            </div>
          </div>
        </div>
      </div>
      <div class="settings-footer">Z</div>
    `;
  }

  function renderSettingsCall() {
    const settings = state.settings;
    const bg = settings.callBackground;
    const mediaStyle = bg.image ? `style="background-image:url(${JSON.stringify(bg.image)})"` : "";
    const imageUrl = bg.image && /^https?:\/\//i.test(bg.image) ? bg.image : "";
    const incomingGroup = `
      <div class="settings-group">
        <div class="settings-group-label">来电</div>
        <div class="settings-card">
          ${switchRow("主动来电", "callIncomingEnabled", settings.callIncomingEnabled, icons.phone)}
          <div class="field-block">
            <div class="field-label-line"><span>来电概率</span></div>
            <div class="range-wrap">
              <input type="range" min="0" max="100" step="1" value="${settings.callIncomingChance}" data-setting-range="callIncomingChance" style="--range-fill:${rangeFill(settings.callIncomingChance, 0, 100)}">
              <output data-output-for="callIncomingChance">${settings.callIncomingChance}%</output>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>来电间隔</span></div>
            <div class="dual-fields">
              <input class="field-number" type="number" inputmode="numeric" min="1" max="1440" value="${settings.callIncomingMin}" data-number-pair="callIncoming" data-number-part="min">
              <span class="field-dash">—</span>
              <input class="field-number" type="number" inputmode="numeric" min="1" max="1440" value="${settings.callIncomingMax}" data-number-pair="callIncoming" data-number-part="max">
              <span class="field-unit">分钟</span>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>响铃时长</span></div>
            <div class="dual-fields">
              <input class="field-number" type="number" inputmode="numeric" min="5" max="120" value="${settings.callRingTimeout}" data-call-number="callRingTimeout">
              <span class="field-unit">秒</span>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>对方挂断</span></div>
            <div class="range-wrap">
              <input type="range" min="0" max="100" step="1" value="${settings.callRemoteHangup}" data-setting-range="callRemoteHangup" style="--range-fill:${rangeFill(settings.callRemoteHangup, 0, 100)}">
              <output data-output-for="callRemoteHangup">${settings.callRemoteHangup}%</output>
            </div>
          </div>
          <button type="button" class="field-action" data-call-ring-now>${icons.phone}<span>现在来电</span></button>
        </div>
      </div>
    `;
    return `
      ${callSecretUnlocked ? incomingGroup : ""}

      <div class="settings-group">
        <div class="settings-group-label">背景</div>
        <div class="settings-card">
          <div class="field-block">
            <div class="call-preset-grid">
              ${CALL_PRESETS.map((preset) => `<button type="button" class="call-preset${bg.preset === preset.id && !bg.image && !bg.video ? " is-active" : ""}" data-call-preset="${preset.id}">${preset.label}</button>`).join("")}
            </div>
            <div class="call-preview" id="call-preview" data-tone="light">
              <div class="call-bg" id="call-preview-bg" data-preset="${bg.preset}"></div>
              <div class="call-preview-veil" id="call-preview-veil"></div>
              <span>语音通话</span>
            </div>
          </div>
          <div class="field-block">
            ${bg.video ? `<div class="call-media-preview is-video"></div>` : bg.image ? `<div class="call-media-preview" style="background-image:url(${JSON.stringify(bg.image)})"></div>` : ""}
            <button type="button" class="upload-tile" data-call-upload-image>
              <span class="upload-thumb" ${mediaStyle}></span>
              <span>${bg.image ? "更换图片" : "选择图片"}</span>
              ${icons.upload}
            </button>
            <input class="field-text" type="url" value="${escapeAttr(imageUrl)}" data-call-image-url placeholder="图片链接" spellcheck="false">
            <button type="button" class="wide-button" style="margin-top:8px" data-call-upload-video>${icons.camera}<span>${bg.video ? "更换视频" : "添加视频"}</span></button>
            ${bg.image || bg.video ? `<button type="button" class="wide-button is-danger" style="margin-top:8px;height:36px" data-call-clear-media>移除自定义背景</button>` : ""}
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-label">画面</div>
        <div class="settings-card">
          <div class="field-block">
            <div class="field-label-line"><span>模糊度</span></div>
            <div class="range-wrap">
              <input type="range" min="0" max="20" step="1" value="${bg.blur}" data-call-range="blur" style="--range-fill:${rangeFill(bg.blur, 0, 20)}">
              <output data-call-output="blur">${bg.blur}px</output>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>亮度</span></div>
            <div class="range-wrap">
              <input type="range" min="55" max="140" step="1" value="${bg.brightness}" data-call-range="brightness" style="--range-fill:${rangeFill(bg.brightness, 55, 140)}">
              <output data-call-output="brightness">${bg.brightness}%</output>
            </div>
          </div>
          <div class="field-block">
            <div class="field-label-line"><span>遮罩浓度</span></div>
            <div class="range-wrap">
              <input type="range" min="0" max="85" step="1" value="${bg.overlay}" data-call-range="overlay" style="--range-fill:${rangeFill(bg.overlay, 0, 85)}">
              <output data-call-output="overlay">${bg.overlay}%</output>
            </div>
          </div>
        </div>
      </div>

      <div class="settings-footer">Z</div>
    `;
  }

  function renderSettings() {
    const container = $("#settings-content");
    const title = $("#settings-title");
    if (!container) return;
    if (currentDetail && !SETTING_TITLES[currentDetail]) currentDetail = null;
    if (title) title.textContent = currentDetail ? SETTING_TITLES[currentDetail] : "设置";
    if (!currentDetail) container.innerHTML = renderSettingsRoot();
    else if (currentDetail === "chat") container.innerHTML = renderSettingsChat();
    else if (currentDetail === "appearance") container.innerHTML = renderSettingsAppearance();
    else if (currentDetail === "immersion") container.innerHTML = renderSettingsImmersion();
    else if (currentDetail === "bootlock") container.innerHTML = renderSettingsBootLock();
    else if (currentDetail === "sound") container.innerHTML = renderSettingsSound();
    else if (currentDetail === "data") container.innerHTML = renderSettingsData();
    else if (currentDetail === "call") container.innerHTML = renderSettingsCall();
    else if (currentDetail === "control") container.innerHTML = renderSettingsControl();
    if (currentDetail === "call") applyCallBackground();
    if (currentDetail === "appearance") {
      applyBubbleStyle();
      applyChatBackground();
    }
    container.classList.remove("is-sliding");
    void container.offsetWidth;
    container.classList.add("is-sliding");
    container.scrollTop = 0;
  }

  function renderSoundApp() {
    const container = $("#sound-content");
    if (!container) return;
    container.innerHTML = renderSettingsSound();
    container.classList.remove("is-sliding");
    void container.offsetWidth;
    container.classList.add("is-sliding");
    container.scrollTop = 0;
  }

  function renderDataApp() {
    const container = $("#data-content");
    if (!container) return;
    container.innerHTML = renderSettingsData();
    container.classList.remove("is-sliding");
    void container.offsetWidth;
    container.classList.add("is-sliding");
    container.scrollTop = 0;
  }

  async function handleSettingToggle(key, button) {
    if (key === "bubbleShadow") {
      state.settings.bubble.shadow = !state.settings.bubble.shadow;
      button.classList.toggle("is-on", state.settings.bubble.shadow);
      button.setAttribute("aria-checked", String(state.settings.bubble.shadow));
      applyBubbleStyle();
      saveState();
      return;
    }
    if (key === "controlEnabled") {
      const control = state.control;
      const next = !control.enabled;
      if (next && !controlCharacterInfo()) {
        const fallback = state.profile.group.members[0];
        if (fallback) control.characterId = fallback.id;
        else {
          showToast("还没有可控制的角色");
          return;
        }
      }
      control.enabled = next;
      if (next) {
        control.lastReplyAt = Date.now();
        control.lastLockCheckAt = Date.now();
      } else {
        control.surveillanceEnabled = false;
        control.lockPending = false;
        endSurveillance();
        clearControlLock();
      }
      saveState();
      renderSettings();
      return;
    }
    if (key === "surveillanceEnabled") {
      const control = state.control;
      const next = !control.surveillanceEnabled;
      if (next) {
        if (!control.enabled) {
          showToast("请先启用控制");
          return;
        }
        if (!controlCharacterInfo()) {
          showToast("请先选择拥有控制权的角色");
          return;
        }
        const ok = await confirmSheet({
          title: "开启监视",
          message: "开启后，角色可能在你与其他普通联系人聊天时删除对方的联系方式及聊天记录。主角色不会被删除。确定开启？",
          confirmText: "开启",
          danger: true
        });
        if (!ok) return;
        control.surveillanceEnabled = true;
        control.lastSurveillanceAt = Date.now();
      } else {
        control.surveillanceEnabled = false;
        endSurveillance();
      }
      saveState();
      renderSettings();
      return;
    }
    if (key === "notifications") {
      const next = !state.settings.notifications;
      if (next) {
        const granted = await ensureNotificationPermission();
        if (!granted) {
          showToast("通知权限未开启");
          return;
        }
      }
      state.settings.notifications = next;
      button.classList.toggle("is-on", next);
      button.setAttribute("aria-checked", String(next));
      const row = button.closest(".settings-row");
      const value = row ? $(".settings-row-value", row) : null;
      if (value) value.textContent = next ? "开" : "关";
      saveState();
      return;
    }
    if (key === "bootLockEnabled") {
      const lock = state.settings.bootLock || (state.settings.bootLock = { enabled: false, question: "", password: "" });
      if (!lock.enabled && (!String(lock.question || "").trim() || !String(lock.password || ""))) {
        showToast("请先填写开机问题与密码");
        return;
      }
      lock.enabled = !lock.enabled;
      button.classList.toggle("is-on", lock.enabled);
      button.setAttribute("aria-checked", String(lock.enabled));
      saveState();
      return;
    }
    state.settings[key] = !state.settings[key];
    button.classList.toggle("is-on", state.settings[key]);
    button.setAttribute("aria-checked", String(state.settings[key]));
    if (key === "showName" || key === "showAvatar") {
      updateHomeProfile();
      renderChat({ scroll: false });
    }
    if (key === "showTimestamp" || key === "showRead") renderChat({ scroll: false });
    if (key === "activeEnabled") scheduleActiveMessage();
    if (key === "partnerRecallEnabled") processPartnerRecalls();
    if (key === "callIncomingEnabled") scheduleIncomingCall();
    if (key === "callRingEnabled" && !state.settings.callRingEnabled) stopCallRingtone();
    if (key === "keepAlive") applyKeepAlive();
    if (key === "iconGlass") applyIconStyle();
    if (key === "besideArrivalNotify" && !state.settings.besideArrivalNotify) hideArrivalPopup();
    if (key === "fullscreenMode") {
      if (state.settings.fullscreenMode) {
        enterAppFullscreen();
        restoreAppFullscreen();
      } else {
        exitAppFullscreen();
      }
      applyChromeModes();
    }
    if (key === "focusMode") applyChromeModes();
    saveState(key === "fullscreenMode" || key === "focusMode");
  }

  function wireRangeFill(range) {
    if (!range) return;
    const min = Number(range.min) || 0;
    const max = Number(range.max) || 100;
    range.style.setProperty("--range-fill", rangeFill(Number(range.value), min, max));
  }

  function openThemeCssSheet() {
    const original = state.settings.themeCSS || "";
    let saveTimer = 0;
    const api = showSheet({
      title: "主题 CSS",
      className: "modal-sheet--tall",
      body: `
        <div class="sheet-form">
          <label class="sheet-field">
            <span>URL 或 CSS</span>
            <textarea class="sheet-textarea" id="theme-css-input" rows="8" placeholder=":root { --accent: #ff5d7a; } 或 .phone { ... }">${escapeHTML(state.settings.themeCSS || "")}</textarea>
          </label>
          <p class="css-live-status" data-css-status>改动会实时预览，关闭后自动保存。</p>
        </div>
        <div class="sheet-buttons">
          <button type="button" data-theme-cancel>取消</button>
          <button type="button" data-theme-clear>清空</button>
          <button type="button" class="is-primary" data-theme-save>保存</button>
        </div>
      `,
      onDismiss: () => {
        clearTimeout(saveTimer);
        saveState();
      },
      onMount: (body) => {
        const input = $("#theme-css-input", body);
        const status = $("[data-css-status]", body);
        const applyValue = (value) => {
          state.settings.themeCSS = value;
          applyThemeCSS();
          setCssStatus(status, "ling-theme-style", value);
        };
        setCssStatus(status, "ling-theme-style", state.settings.themeCSS || "");
        input.addEventListener("input", () => {
          applyValue(input.value);
          clearTimeout(saveTimer);
          saveTimer = setTimeout(() => saveState(), 450);
        });
        setTimeout(() => input.focus(), 300);
        $("[data-theme-clear]", body).addEventListener("click", () => {
          input.value = "";
          input.dispatchEvent(new Event("input", { bubbles: true }));
          clearTimeout(saveTimer);
          saveState();
          input.focus();
          showToast("已清空主题 CSS");
        });
        $("[data-theme-cancel]", body).addEventListener("click", () => {
          clearTimeout(saveTimer);
          applyValue(original);
          saveState();
          api.close();
          showToast("已取消主题样式修改");
        });
        $("[data-theme-save]", body).addEventListener("click", () => {
          clearTimeout(saveTimer);
          applyValue(input.value.trim());
          saveState();
          api.close();
          renderSettings();
          showToast("主题样式已更新");
        });
      }
    });
    return api;
  }

  function openIconCssSheet() {
    const original = state.settings.iconCSS || "";
    let saveTimer = 0;
    const api = showSheet({
      title: "图标 CSS",
      className: "modal-sheet--tall",
      body: `
        <div class="sheet-form">
          <label class="sheet-field">
            <span>URL 或 CSS</span>
            <textarea class="sheet-textarea" id="icon-css-input" rows="8" placeholder=".app-icon { border-radius: 30%; }">${escapeHTML(state.settings.iconCSS || "")}</textarea>
          </label>
          <p class="css-live-status" data-css-status>改动会实时预览，关闭后自动保存。</p>
        </div>
        <div class="sheet-buttons">
          <button type="button" data-icon-css-cancel>取消</button>
          <button type="button" data-icon-css-clear>清空</button>
          <button type="button" class="is-primary" data-icon-css-save>保存</button>
        </div>
      `,
      onDismiss: () => {
        clearTimeout(saveTimer);
        saveState();
      },
      onMount: (body) => {
        const input = $("#icon-css-input", body);
        const status = $("[data-css-status]", body);
        const applyValue = (value) => {
          state.settings.iconCSS = value;
          applyIconStyle();
          setCssStatus(status, "ling-icon-style", value);
        };
        setCssStatus(status, "ling-icon-style", state.settings.iconCSS || "");
        input.addEventListener("input", () => {
          applyValue(input.value);
          clearTimeout(saveTimer);
          saveTimer = setTimeout(() => saveState(), 450);
        });
        setTimeout(() => input?.focus(), 300);
        $("[data-icon-css-clear]", body).addEventListener("click", () => {
          input.value = "";
          input.dispatchEvent(new Event("input", { bubbles: true }));
          clearTimeout(saveTimer);
          saveState();
          input.focus();
          showToast("已清空图标 CSS");
        });
        $("[data-icon-css-cancel]", body).addEventListener("click", () => {
          clearTimeout(saveTimer);
          applyValue(original);
          saveState();
          api.close();
          showToast("已取消图标样式修改");
        });
        $("[data-icon-css-save]", body).addEventListener("click", () => {
          clearTimeout(saveTimer);
          applyValue(input.value.trim());
          saveState();
          api.close();
          renderSettings();
          showToast("图标样式已更新");
        });
      }
    });
    return api;
  }

  function openFontCssSheet() {
    const original = state.settings.fontCSS || "";
    let saveTimer = 0;
    const api = showSheet({
      title: "字体 CSS",
      body: `
        <div class="sheet-form">
          <label class="sheet-field">
            <span>URL 或 CSS</span>
            <textarea class="sheet-textarea" id="font-css-input" placeholder="https://fonts.googleapis.com/... 或 @font-face { ... }"></textarea>
          </label>
          <p class="css-live-status" data-css-status>改动会实时预览，关闭后自动保存。</p>
        </div>
        <div class="sheet-buttons">
          <button type="button" data-font-cancel>取消</button>
          <button type="button" data-font-clear>清空</button>
          <button type="button" class="is-primary" data-font-save>保存</button>
        </div>
      `,
      onDismiss: () => {
        clearTimeout(saveTimer);
        saveState();
      },
      onMount: (body) => {
        const input = $("#font-css-input", body);
        const status = $("[data-css-status]", body);
        input.value = state.settings.fontCSS || "";
        const applyValue = (value) => {
          state.settings.fontCSS = value;
          applyFontCSS();
          setCssStatus(status, "ling-font-style", value);
        };
        setCssStatus(status, "ling-font-style", state.settings.fontCSS || "");
        input.addEventListener("input", () => {
          applyValue(input.value);
          clearTimeout(saveTimer);
          saveTimer = setTimeout(() => saveState(), 450);
        });
        setTimeout(() => input.focus(), 300);
        $("[data-font-clear]", body).addEventListener("click", () => {
          input.value = "";
          input.dispatchEvent(new Event("input", { bubbles: true }));
          clearTimeout(saveTimer);
          saveState();
          input.focus();
          showToast("已清空字体 CSS");
        });
        $("[data-font-cancel]", body).addEventListener("click", () => {
          clearTimeout(saveTimer);
          applyValue(original);
          saveState();
          api.close();
          showToast("已取消字体样式修改");
        });
        $("[data-font-save]", body).addEventListener("click", () => {
          clearTimeout(saveTimer);
          applyValue(input.value.trim());
          saveState();
          api.close();
          renderSettings();
          showToast("字体样式已更新");
        });
      }
    });
    return api;
  }

  function openBubbleAdvancedSheet() {
    const bubble = state.settings.bubble;
    const mergedCSS = [
      bubble.globalCSS || "",
      bubble.leftCSS || "",
      bubble.rightCSS || ""
    ].filter((value) => String(value || "").trim()).join("\n\n");
    const original = {
      leftImage: bubble.leftImage || null,
      rightImage: bubble.rightImage || null,
      globalCSS: bubble.globalCSS || "",
      leftCSS: bubble.leftCSS || "",
      rightCSS: bubble.rightCSS || ""
    };
    let saveTimer = 0;
    const api = showSheet({
      title: "气泡 CSS",
      className: "modal-sheet--tall",
      body: `
        <div class="sheet-form">
          <label class="sheet-field">
            <span>气泡 CSS</span>
            <textarea class="sheet-textarea" id="bubble-css-input" rows="14" spellcheck="false" placeholder=".message.message-sent { ... }\n.message.message-received { ... }">${escapeHTML(mergedCSS)}</textarea>
          </label>
          <p class="css-live-status" data-css-status>输入后实时预览，关闭后自动保存。</p>
          <div class="field-hint">支持 .message.message-sent（我发的）和 .message.message-received（对方发的）。图片消息会自动带上 .message-image-bubble-none。</div>
        </div>
        <div class="sheet-buttons">
          <button type="button" data-bubble-cancel>取消</button>
          <button type="button" data-bubble-clear>清空</button>
          <button type="button" class="is-primary" data-bubble-save>保存</button>
        </div>
      `,
      onDismiss: () => {
        clearTimeout(saveTimer);
        saveState();
      },
      onMount: (body) => {
        const input = $("#bubble-css-input", body);
        const status = $("[data-css-status]", body);
        const applyValue = (value) => {
          state.settings.bubble.globalCSS = value;
          state.settings.bubble.leftCSS = "";
          state.settings.bubble.rightCSS = "";
          applyBubbleStyle();
          setCssStatus(status, "ling-bubble-css", value);
        };
        setCssStatus(status, "ling-bubble-css", mergedCSS);
        input.addEventListener("input", () => {
          applyValue(input.value);
          clearTimeout(saveTimer);
          saveTimer = setTimeout(() => saveState(), 450);
        });
        $("[data-bubble-clear]", body).addEventListener("click", () => {
          input.value = "";
          input.dispatchEvent(new Event("input", { bubbles: true }));
          clearTimeout(saveTimer);
          saveState();
          input.focus();
          showToast("已清空气泡 CSS");
        });
        $("[data-bubble-cancel]", body).addEventListener("click", () => {
          clearTimeout(saveTimer);
          Object.assign(state.settings.bubble, original);
          applyBubbleStyle();
          saveState();
          api.close();
          showToast("已取消气泡样式修改");
        });
        $("[data-bubble-save]", body).addEventListener("click", () => {
          clearTimeout(saveTimer);
          applyValue(input.value.trim());
          saveState();
          rerenderSettingsKeepScroll();
          api.close();
          showToast("气泡样式已更新");
        });
      }
    });
    return api;
  }

  function uploadChatBackground() {
    chooseFile("image/*", async (file) => {
      try {
        const data = await imageFileToDataURL(file, 1800, 0.84);
        state.settings.chatBackground.type = "image";
        state.settings.chatBackground.image = data;
        saveState();
        applyChatBackground();
        rerenderSettingsKeepScroll();
        showToast("背景已更换");
      } catch (error) {
        showToast("图片读取失败");
      }
    });
  }

  function rerenderSettingsKeepScroll() {
    const container = $("#settings-content");
    const y = container ? container.scrollTop : 0;
    renderSettings();
    if (container) container.scrollTop = y;
  }

  function uploadCallImage() {
    chooseFile("image/*", async (file) => {
      try {
        const data = await imageFileToDataURL(file, 2000, 0.86);
        state.settings.callBackground.image = data;
        state.settings.callBackground.video = null;
        saveState();
        applyCallBackground();
        rerenderSettingsKeepScroll();
        showToast("通话背景已更新");
      } catch (error) {
        showToast("图片读取失败");
      }
    });
  }

  function uploadCallVideo() {
    chooseFile("video/*", async (file) => {
      if (file.size > 40 * 1024 * 1024) {
        showToast("视频文件过大");
        return;
      }
      try {
        const data = await readFileAsDataURL(file);
        state.settings.callBackground.video = data;
        state.settings.callBackground.image = null;
        saveState();
        applyCallBackground();
        rerenderSettingsKeepScroll();
        showToast("视频背景已更新");
      } catch (error) {
        showToast("视频读取失败");
      }
    });
  }

  function uploadSound() {
    chooseFile("audio/*", async (file) => {
      if (file.size > 18 * 1024 * 1024) {
        showToast("提示音文件过大");
        return;
      }
      try {
        const data = await readFileAsDataURL(file);
        state.settings.sounds.push({ id: uid("sound_"), name: file.name || "提示音", data });
        saveState();
        renderSoundApp();
        showToast("提示音已添加");
      } catch (error) {
        showToast("音效读取失败");
      }
    });
  }

  function previewSound(id) {
    if (!id) {
      playDefaultTone();
      return;
    }
    const sound = state.settings.sounds.find((item) => item.id === id);
    if (!sound) return;
    try {
      if (currentAudio) currentAudio.pause();
      currentAudio = new Audio(sound.data);
      currentAudio.volume = 0.8;
      currentAudio.play().catch(() => showToast("无法播放"));
    } catch (error) {
      showToast("无法播放");
    }
  }

  const DATA_KIND_META = {
    cards: { label: "自定义回复", icon: () => icons.card },
    chat: { label: "聊天记录", icon: () => icons.chat },
    stickers: { label: "表情包", icon: () => icons.spark },
    roles: { label: "通讯录与关系", icon: () => icons.people },
    appearance: { label: "外观与背景", icon: () => icons.palette },
    settings: { label: "全部设置", icon: () => icons.sliders },
    moments: { label: "朋友圈", icon: () => icons.card },
    letters: { label: "写信", icon: () => icons.upload },
    calls: { label: "通话记录", icon: () => icons.phone },
    wallet: { label: "余额与红包", icon: () => icons.download },
    shop: { label: "商城与心愿", icon: () => icons.download },
    calendar: { label: "日历", icon: () => icons.clock },
    wheel: { label: "转盘记录", icon: () => icons.spark }
  };

  const APPEARANCE_KEYS = [
    "theme", "fontSize", "systemFont", "bubbleFont", "themeCSS", "fontCSS",
    "themeBackground", "chatBackground", "bubble", "bubblePreset", "bubbleRadius",
    "bubbleShadow", "iconGlass", "iconOpacity", "iconFrost", "iconCSS",
    "homeLayout", "callBackground", "readStyle", "readText", "showTimestamp", "showRead"
  ];

  function dataKindCount(kind) {
    if (kind === "cards") return `${state.cards.items.length} 张 · ${state.cards.groups.length} 组`;
    if (kind === "chat") return `${visibleMessages().length} 条 · ${state.redPackets.length} 个红包`;
    if (kind === "stickers") return `${state.stickers.custom.length} 个自定义表情`;
    if (kind === "roles") return `${state.profile.group.members.length + 2} 个角色`;
    if (kind === "appearance") return `${THEME_LABELS[state.settings.theme] || "跟随系统"} · ${state.settings.fontSize}px`;
    if (kind === "settings") return "聊天 / 通话 / 通知";
    if (kind === "moments") return `${state.moments.filter((post) => !post.deletedAt).length} 条`;
    if (kind === "letters") return `${state.letters.filter((letter) => !letter.deletedAt).length} 封`;
    if (kind === "calls") return `${state.calls.length} 条`;
    if (kind === "wallet") return `${moneyText(walletBalanceCents())} · ${state.redPackets.length} 个红包`;
    if (kind === "shop") return `${state.shop.orders.length} 个订单 · ${state.shop.wishlist.user.length + state.shop.wishlist.partner.length} 个心愿`;
    if (kind === "calendar") return `${state.calendar.todos.length} 项待办 · ${state.calendar.countdowns.length} 个倒数`;
    if (kind === "wheel") return `${state.wheelHistory.length} 次`;
    return "";
  }

  function pickAppearanceSettings() {
    const picked = {};
    APPEARANCE_KEYS.forEach((key) => {
      if (key in state.settings) picked[key] = state.settings[key];
    });
    return picked;
  }

  function buildDataKindPayload(kind) {
    if (kind === "cards") return cardsTransferPayload(state.cards.groups.map((group) => group.id), true);
    if (kind === "chat") {
      return {
        messages: state.messages,
        redPackets: state.redPackets,
        partnerActivity: state.partnerActivity
      };
    }
    if (kind === "stickers") return { custom: state.stickers.custom };
    if (kind === "roles") return { profile: state.profile };
    if (kind === "appearance") return { settings: pickAppearanceSettings() };
    if (kind === "settings") return { settings: state.settings };
    if (kind === "moments") return { items: state.moments, meta: state.momentsMeta };
    if (kind === "letters") return { items: state.letters, config: state.letterConfig };
    if (kind === "calls") return { calls: state.calls };
    if (kind === "wallet") {
      return {
        ledger: state.wallet.ledger,
        redPackets: state.redPackets,
        partnerActivity: state.partnerActivity
      };
    }
    if (kind === "shop") return state.shop;
    if (kind === "calendar") return { calendar: state.calendar };
    if (kind === "wheel") return { history: state.wheelHistory };
    return null;
  }

  function applyCardsData(data, replace = false) {
    const allGroups = Array.isArray(data.groups) ? data.groups : [];
    const droppedGroups = new Set(allGroups.filter((group) => group && group.purpose === "letter" && group.id).map((group) => group.id));
    const groups = allGroups.filter((group) => group && !droppedGroups.has(group.id));
    const items = (Array.isArray(data.items) ? data.items : []).filter((item) => !item.groupId || !droppedGroups.has(item.groupId));
    if (replace) {
      state.cards.groups = [];
      state.cards.items = [];
    }
    const byKey = new Map(state.cards.groups.map((group) => [`${group.name}::${group.purpose || "chat"}`, group]));
    const idMap = new Map();
    groups.forEach((raw) => {
      const purpose = CARD_PURPOSES[raw.purpose] ? raw.purpose : "chat";
      const name = String(raw.name || "未命名").slice(0, 40);
      const key = `${name}::${purpose}`;
      let group = byKey.get(key);
      if (!group) {
        group = { id: uid("group_"), name, muted: !!raw.muted, purpose };
        state.cards.groups.push(group);
        byKey.set(key, group);
      }
      if (raw.id) idMap.set(raw.id, group);
    });
    const seen = new Set(state.cards.items.map((card) => `${card.groupId || ""}::${normalizeText(card.text)}`));
    items.forEach((item, index) => {
      const text = String(item.text || "").trim();
      if (!text) return;
      let group = item.groupId ? idMap.get(item.groupId) : null;
      if (!group && item.groupName && item.groupName !== "未分组") {
        const purpose = CARD_PURPOSES[item.purpose] ? item.purpose : "chat";
        const key = `${String(item.groupName).slice(0, 40)}::${purpose}`;
        group = byKey.get(key);
        if (!group) {
          group = { id: uid("group_"), name: String(item.groupName).slice(0, 40), muted: false, purpose };
          state.cards.groups.push(group);
          byKey.set(key, group);
        }
      }
      const groupId = group ? group.id : null;
      const key = `${groupId || ""}::${normalizeText(text)}`;
      if (seen.has(key)) return;
      state.cards.items.push({
        id: uid("card_"),
        groupId,
        text: text.slice(0, 4000),
        muted: !!item.muted,
        createdAt: Number(item.createdAt) || Date.now() + index
      });
      seen.add(key);
    });
    state.cards.purposeSeeded = true;
  }

  function applyDataKind(kind, data, replace = false) {
    if (!data || typeof data !== "object") return false;
    if (kind === "cards") {
      applyCardsData(data, replace);
    } else if (kind === "chat") {
      state.messages = replace
        ? (Array.isArray(data.messages) ? data.messages : [])
        : mergeRecordLists(state.messages, data.messages, ["updatedAt", "ts", "createdAt"]);
      state.redPackets = replace
        ? (Array.isArray(data.redPackets) ? data.redPackets : [])
        : mergeRecordLists(state.redPackets, data.redPackets, ["updatedAt", "claimedAt", "createdAt"]);
      if (data.partnerActivity && typeof data.partnerActivity === "object") {
        mergePartnerActivity(data.partnerActivity);
      }
      state.moduleUpdatedAt.chat = Date.now();
    } else if (kind === "stickers") {
      state.stickers.custom = replace
        ? (Array.isArray(data.custom) ? data.custom : [])
        : mergeRecordLists(state.stickers.custom, data.custom, ["createdAt"]);
      state.moduleUpdatedAt.stickers = Date.now();
    } else if (kind === "roles") {
      if (replace) {
        state.profile = data.profile && typeof data.profile === "object" ? data.profile : state.profile;
      } else if (data.profile && typeof data.profile === "object") {
        state.profile = deepMerge(state.profile, data.profile);
      }
    } else if (kind === "appearance") {
      const incoming = data.settings && typeof data.settings === "object" ? data.settings : {};
      state.settings = deepMerge(state.settings, incoming);
    } else if (kind === "settings") {
      const incoming = data.settings && typeof data.settings === "object" ? data.settings : {};
      state.settings = replace ? incoming : deepMerge(state.settings, incoming);
    } else if (kind === "moments") {
      state.moments = replace
        ? (Array.isArray(data.items) ? data.items : [])
        : mergeRecordLists(state.moments, data.items, ["updatedAt", "createdAt"]);
      if (data.meta && typeof data.meta === "object") {
        state.momentsMeta = replace
          ? data.meta
          : Object.assign({}, state.momentsMeta, data.meta);
      }
      state.moduleUpdatedAt.moments = Date.now();
    } else if (kind === "letters") {
      state.letters = replace
        ? (Array.isArray(data.items) ? data.items : [])
        : mergeRecordLists(state.letters, data.items, ["updatedAt", "deliveredAt", "createdAt"]);
      if (data.config && typeof data.config === "object") {
        state.letterConfig = replace ? data.config : Object.assign({}, state.letterConfig, data.config);
      }
      state.moduleUpdatedAt.letters = Date.now();
    } else if (kind === "calls") {
      state.calls = replace
        ? (Array.isArray(data.calls) ? data.calls : [])
        : mergeRecordLists(state.calls, data.calls, ["updatedAt", "ts", "startedAt"]);
    } else if (kind === "wallet") {
      state.wallet.ledger = replace
        ? (Array.isArray(data.ledger) ? data.ledger : [])
        : mergeLedgerLists(state.wallet.ledger, data.ledger);
      state.redPackets = replace
        ? (Array.isArray(data.redPackets) ? data.redPackets : [])
        : mergeRecordLists(state.redPackets, data.redPackets, ["updatedAt", "claimedAt", "createdAt"]);
      if (data.partnerActivity && typeof data.partnerActivity === "object") {
        mergePartnerActivity(data.partnerActivity);
      }
      state.moduleUpdatedAt.wallet = Date.now();
    } else if (kind === "shop") {
      if (replace) state.shop = data;
      else state.shop = Object.assign({}, state.shop, data);
    } else if (kind === "calendar") {
      const incoming = data.calendar && typeof data.calendar === "object" ? data.calendar : {};
      if (replace) {
        state.calendar = incoming;
      } else {
        state.calendar = Object.assign({}, state.calendar, incoming, {
          periods: mergeRecordLists(state.calendar.periods, incoming.periods, ["updatedAt", "createdAt", "startDate"]),
          todos: mergeRecordLists(state.calendar.todos, incoming.todos, ["updatedAt", "createdAt"]),
          countdowns: mergeRecordLists(state.calendar.countdowns, incoming.countdowns, ["updatedAt", "createdAt"]),
          moods: mergeRecordLists(state.calendar.moods, incoming.moods, ["updatedAt", "createdAt"]),
          settings: Object.assign({}, state.calendar.settings, incoming.settings || {})
        });
      }
    } else if (kind === "wheel") {
      state.wheelHistory = replace
        ? (Array.isArray(data.history) ? data.history : [])
        : mergeRecordLists(state.wheelHistory, data.history, ["updatedAt", "at"]);
      state.moduleUpdatedAt.wheel = Date.now();
    } else {
      return false;
    }
    state = normalizeState(state);
    return true;
  }

  function exportDataKind(kind) {
    const data = buildDataKindPayload(kind);
    if (!data) return showToast("没有可导出的内容");
    downloadFile(
      `z-${kind}-${dateKey(Date.now())}.json`,
      JSON.stringify({ app: "Z", kind, version: 2, exportedAt: new Date().toISOString(), data }, null, 2),
      "application/json"
    );
    showToast(`${DATA_KIND_META[kind].label}已导出`);
  }

  function importDataKind(kind, replace = false) {
    chooseFile(".json,application/json", async (file) => {
      let parsed;
      try {
        parsed = JSON.parse(await file.text());
      } catch (error) {
        showToast("文件无法读取");
        return;
      }
      if (isChatAppBackup(parsed)) {
        showToast("这是 ChatApp 完整备份，请从「设置 → 数据与备份 → 导入 ChatApp 备份」导入");
        return;
      }
      const external = externalCardEntries(parsed);
      if (external.length) {
        if (kind === "cards") {
          openCardImportSheet({ groups: [], items: external, external: true }, file.name);
        } else {
          showToast("这是外部字卡库文件，请从「自定义回复」导入");
        }
        return;
      }
      let data = null;
      if (parsed && parsed.kind === kind && parsed.data) data = parsed.data;
      else if (parsed && parsed[kind] && typeof parsed[kind] === "object") data = parsed[kind];
      else if (kind === "cards" && parsed && parsed.cards) data = parsed.cards;
      else if (kind === "chat" && parsed && parsed.messages) data = { messages: parsed.messages, redPackets: parsed.redPackets, partnerActivity: parsed.partnerActivity };
      else if (kind === "settings" && parsed && parsed.settings) data = { settings: parsed.settings };
      else if (kind === "roles" && parsed && parsed.profile) data = { profile: parsed.profile };
      if (!data) {
        showToast("不是有效的分项数据");
        return;
      }
      const label = DATA_KIND_META[kind].label;
      const ok = await confirmSheet({
        title: `导入${label}`,
        message: replace
          ? `将用文件中的${label}覆盖当前同名数据，其他数据不受影响。`
          : `将把文件中的${label}合并到当前数据。`,
        confirmText: "导入",
        danger: replace
      });
      if (!ok) return;
      const done = applyDataKind(kind, data, replace);
      if (!done) {
        showToast("导入失败");
        return;
      }
      await new Promise((resolve) => {
        saveState(true);
        setTimeout(resolve, 40);
      });
      try {
        await flushState();
      } catch (error) {}
      showToast(`${label}已导入`);
      setTimeout(() => location.reload(), 320);
    });
  }

  function openDataKindActions(kind) {
    const meta = DATA_KIND_META[kind];
    if (!meta) return;
    if (kind === "cards") {
      showActions("自定义回复", [
        { label: "导出自定义回复（选择分组）", icon: icons.download, onClick: openCardExportSheet },
        { label: "导入自定义回复（支持外部字卡库）", icon: icons.upload, onClick: importCardsFromFile }
      ]);
      return;
    }
    showActions(meta.label, [
      { label: "导出", icon: icons.download, meta: dataKindCount(kind), onClick: () => exportDataKind(kind) },
      { label: "合并导入", icon: icons.upload, onClick: () => importDataKind(kind, false) },
      { label: "覆盖导入", icon: icons.upload, onClick: () => importDataKind(kind, true) }
    ]);
  }


  async function exportAllData() {
    const payload = Object.assign({}, state, {
      exportedAt: new Date().toISOString(),
      app: "Z"
    });
    downloadFile(`z-all-${dateKey(Date.now())}.json`, JSON.stringify(payload, null, 2), "application/json");
    showToast("全部数据已导出");
  }

  function importAllData() {
    chooseFile(".json,application/json", async (file) => {
      let parsed;
      try {
        parsed = JSON.parse(await file.text());
      } catch (error) {
        showToast("文件无法读取");
        return;
      }
      if (isChatAppBackup(parsed)) {
        openChatAppImportSheet(parsed, file.name);
        return;
      }
      const external = externalCardEntries(parsed);
      if (external.length) {
        openCardImportSheet({ groups: [], items: external, external: true }, file.name);
        return;
      }
      if (!parsed || typeof parsed !== "object" || !parsed.cards || !parsed.settings || !parsed.profile) {
        showToast("不是有效的数据文件");
        return;
      }
      const next = normalizeState(parsed);
      const ok = await confirmSheet({
        title: "导入全部数据",
        message: `将覆盖当前全部数据：${next.cards.items.length} 张主字卡、${next.messages.filter((message) => !message.deletedAt).length} 条消息、${next.letters.filter((letter) => !letter.deletedAt).length} 封信。`,
        confirmText: "导入",
        danger: true
      });
      if (!ok) return;
      cancelReply();
      state = next;
      state.moduleScope = moduleIdentity().scope;
      const importedPresence = Number(next.presence && next.presence.last) || 0;
      if (importedPresence) writePresenceLocal(presenceIdentity(), importedPresence);
      applyTheme();
      applyAppearance();
      renderHome();
      pendingSave = true;
      clearTimeout(saveTimer);
      await flushState();
      await saveModuleCache(activeModuleScope || moduleIdentity().scope);
      scheduleActiveMessage();
      location.reload();
    });
  }

  async function resetAllData() {
    const ok = await confirmSheet({
      title: "重置所有数据",
      message: "所有消息、自定义回复、角色、余额、朋友圈、信件、通话记录和设置都会被清空。",
      confirmText: "重置",
      danger: true
    });
    if (!ok) return;
    cancelReply();
    await resetPersisted();
    location.reload();
  }

  function bindSettingsPanel(container, rerender) {
    const rerenderKeepScroll = () => {
      const y = container ? container.scrollTop : 0;
      rerender();
      if (container) container.scrollTop = y;
    };

    container?.addEventListener("click", async (event) => {
      const detail = event.target.closest("[data-setting-detail]");
      if (detail) {
        pushNav("settings", detail.dataset.settingDetail);
        return;
      }
      const toggle = event.target.closest("[data-setting-toggle]");
      if (toggle) {
        await handleSettingToggle(toggle.dataset.settingToggle, toggle);
        return;
      }
      const controlCharacter = event.target.closest("[data-control-character]");
      if (controlCharacter) {
        state.control.characterId = controlCharacter.dataset.controlCharacter;
        state.control.lastReplyAt = Date.now();
        state.control.lastLockCheckAt = Date.now();
        state.control.lockPending = false;
        state.control.lockStage = "hold";
        state.control.lockProgress = 0;
        clearControlLock();
        saveState();
        rerenderKeepScroll();
        showToast("已选择控制角色");
        return;
      }
      if (event.target.closest("[data-control-clear-dnd]")) {
        state.control.focusUntil = 0;
        state.control.lastLockCheckAt = Date.now();
        saveState();
        rerenderKeepScroll();
        showToast("已解除专注勿打扰");
        return;
      }
      const preset = event.target.closest("[data-call-preset]");
      if (preset) {
        state.settings.callBackground.preset = preset.dataset.callPreset;
        state.settings.callBackground.image = null;
        state.settings.callBackground.video = null;
        saveState();
        applyCallBackground();
        rerenderKeepScroll();
        return;
      }
      if (event.target.closest("[data-call-upload-image]")) {
        uploadCallImage();
        return;
      }
      if (event.target.closest("[data-call-upload-video]")) {
        uploadCallVideo();
        return;
      }
      if (event.target.closest("[data-call-clear-media]")) {
        state.settings.callBackground.image = null;
        state.settings.callBackground.video = null;
        saveState();
        applyCallBackground();
        rerenderKeepScroll();
        return;
      }
      if (event.target.closest("[data-call-ring-now]")) {
        beginIncomingCall();
        return;
      }
      const theme = event.target.closest("[data-theme-choice]");
      if (theme) {
        state.settings.theme = theme.dataset.themeChoice;
        applyTheme();
        $$("[data-theme-choice]", container).forEach((button) => {
          button.classList.toggle("is-active", button.dataset.themeChoice === state.settings.theme);
        });
        saveState();
        return;
      }
      const themeBgType = event.target.closest("[data-theme-bg-type]");
      if (themeBgType) {
        state.settings.themeBackground.type = themeBgType.dataset.themeBgType;
        saveState();
        applyThemeBackground();
        rerenderKeepScroll();
        return;
      }
      const themeBgPreset = event.target.closest("[data-theme-bg-preset]");
      if (themeBgPreset) {
        state.settings.themeBackground.type = "preset";
        state.settings.themeBackground.preset = themeBgPreset.dataset.themeBgPreset;
        saveState();
        applyThemeBackground();
        rerenderKeepScroll();
        return;
      }
      if (event.target.closest("[data-theme-bg-upload]")) {
        uploadThemeBackground();
        return;
      }
      if (event.target.closest("[data-theme-bg-clear]")) {
        state.settings.themeBackground.type = "none";
        state.settings.themeBackground.image = null;
        saveState();
        applyThemeBackground();
        rerenderKeepScroll();
        return;
      }
      if (event.target.closest("[data-theme-bg-preview]")) {
        openThemePreview();
        return;
      }
      const readStyle = event.target.closest("[data-read-style]");
      if (readStyle) {
        state.settings.readStyle = readStyle.dataset.readStyle;
        $$("[data-read-style]", container).forEach((button) => {
          button.classList.toggle("is-active", button.dataset.readStyle === state.settings.readStyle);
        });
        saveState();
        renderChat({ scroll: false });
        return;
      }
      if (event.target.closest("[data-active-now]")) {
        sendActiveNow();
        return;
      }
      if (event.target.closest("[data-font-css]")) {
        openFontCssSheet();
        return;
      }
      if (event.target.closest("[data-theme-css]")) {
        openThemeCssSheet();
        return;
      }
      if (event.target.closest("[data-icon-css]")) {
        openIconCssSheet();
        return;
      }
      if (event.target.closest("[data-upload-background]")) {
        uploadChatBackground();
        return;
      }
      if (event.target.closest("[data-clear-background]")) {
        state.settings.chatBackground.type = "none";
        state.settings.chatBackground.image = null;
        saveState();
        applyChatBackground();
        rerender();
        return;
      }
      const bgType = event.target.closest("[data-bg-type]");
      if (bgType) {
        state.settings.chatBackground.type = bgType.dataset.bgType;
        saveState();
        applyChatBackground();
        rerenderKeepScroll();
        return;
      }
      const bgTile = event.target.closest("[data-bg-tile]");
      if (bgTile) {
        state.settings.chatBackground.tile = bgTile.dataset.bgTile;
        saveState();
        applyChatBackground();
        $$("[data-bg-tile]", container).forEach((button) => {
          button.classList.toggle("is-active", button.dataset.bgTile === state.settings.chatBackground.tile);
        });
        return;
      }
      const bubbleChoice = event.target.closest("[data-bubble-choice]");
      if (bubbleChoice) {
        const next = bubbleChoice.dataset.bubbleChoice;
        if (next === "custom" && state.settings.bubblePreset !== "custom") {
          const current = resolvedBubbleStyle();
          state.settings.bubble = Object.assign({}, state.settings.bubble, {
            leftBg: colorToHex(current.leftBg, "#fbf8f1"),
            rightBg: colorToHex(current.rightBg, "#191816"),
            leftInk: colorToHex(current.leftInk, "#191816"),
            rightInk: colorToHex(current.rightInk, "#f8f5ee"),
            radius: current.radius,
            borderWidth: current.borderWidth,
            borderColor: colorToHex(current.borderColor, "#d9d3c7"),
            maxWidth: current.maxWidth,
            shadow: current.shadow !== "none"
          });
        }
        state.settings.bubblePreset = next;
        saveState();
        applyBubbleStyle();
        rerenderKeepScroll();
        return;
      }
      if (event.target.closest("[data-bubble-advanced]")) {
        openBubbleAdvancedSheet();
        return;
      }
      if (event.target.closest("[data-play-default]")) {
        previewSound(null);
        return;
      }
      const play = event.target.closest("[data-play-sound]");
      if (play) {
        previewSound(play.dataset.playSound);
        return;
      }
      const removeSound = event.target.closest("[data-delete-sound]");
      if (removeSound) {
        state.settings.sounds = state.settings.sounds.filter((sound) => sound.id !== removeSound.dataset.deleteSound);
        saveState();
        rerender();
        showToast("音效已删除");
        return;
      }
      if (event.target.closest("[data-upload-sound]")) {
        uploadSound();
        return;
      }
      if (event.target.closest("[data-upload-ring]")) {
        uploadCallRing();
        return;
      }
      if (event.target.closest("[data-install-app]")) {
        installApp();
        return;
      }
      if (event.target.closest("[data-presence-config]")) {
        openPresenceSheet();
        return;
      }
      if (event.target.closest("[data-preview-ring]")) {
        previewCallRing();
        return;
      }
      if (event.target.closest("[data-clear-ring]")) {
        state.settings.callRingSound = null;
        state.settings.callRingName = "";
        saveState();
        rerender();
        showToast("铃声已移除");
        return;
      }
      if (event.target.closest("[data-external-library-import]")) {
        importCardsFromFile();
        return;
      }
      const dataKind = event.target.closest("[data-data-kind]");
      if (dataKind) {
        openDataKindActions(dataKind.dataset.dataKind);
        return;
      }
      const dataAction = event.target.closest("[data-data-action]");
      if (dataAction) {
        const action = dataAction.dataset.dataAction;
        if (action === "export") await exportAllData();
        else if (action === "import") importAllData();
        else if (action === "import-chatapp") importChatAppBackupFile();
        else if (action === "reset") await resetAllData();
      }
    });

    container?.addEventListener("input", (event) => {
      const iconRange = event.target.closest("[data-icon-range]");
      if (iconRange) {
        const key = iconRange.dataset.iconRange;
        const value = Number(iconRange.value);
        state.settings[key] = value;
        wireRangeFill(iconRange);
        const output = $(`[data-icon-output="${key}"]`, container);
        if (output) output.textContent = key === "iconFrost" ? `${value}px` : `${value}%`;
        applyIconStyle();
        saveState();
        return;
      }
      const themeBgRange = event.target.closest("[data-theme-bg-range]");
      if (themeBgRange) {
        const key = themeBgRange.dataset.themeBgRange;
        const value = Number(themeBgRange.value);
        state.settings.themeBackground[key] = value;
        wireRangeFill(themeBgRange);
        const output = $(`[data-theme-bg-output="${key}"]`, container);
        if (output) output.textContent = key === "blur" ? `${value}px` : `${value}%`;
        applyThemeBackground();
        saveState();
        return;
      }
      const bgRange = event.target.closest("[data-bg-range]");
      if (bgRange) {
        const key = bgRange.dataset.bgRange;
        const value = Number(bgRange.value);
        state.settings.chatBackground[key] = value;
        wireRangeFill(bgRange);
        const output = $(`[data-bg-output="${key}"]`, container);
        if (output) output.textContent = key === "blur" ? `${value}px` : key === "gradientAngle" ? `${value}°` : `${value}%`;
        applyChatBackground();
        saveState();
        return;
      }
      const bgColor = event.target.closest("[data-bg-color]");
      if (bgColor) {
        state.settings.chatBackground[bgColor.dataset.bgColor] = bgColor.value;
        applyChatBackground();
        saveState();
        return;
      }
      const bubbleRange = event.target.closest("[data-bubble-range]");
      if (bubbleRange) {
        const key = bubbleRange.dataset.bubbleRange;
        const value = Number(bubbleRange.value);
        state.settings.bubble[key] = value;
        wireRangeFill(bubbleRange);
        const output = $(`[data-bubble-output="${key}"]`, container);
        if (output) output.textContent = key === "maxWidth" ? `${value}%` : `${value}px`;
        applyBubbleStyle();
        saveState();
        return;
      }
      const bubbleColor = event.target.closest("[data-bubble-color]");
      if (bubbleColor) {
        state.settings.bubble[bubbleColor.dataset.bubbleColor] = bubbleColor.value;
        applyBubbleStyle();
        saveState();
        return;
      }
      const callRange = event.target.closest("[data-call-range]");
      if (callRange) {
        const key = callRange.dataset.callRange;
        const value = Number(callRange.value);
        state.settings.callBackground[key] = value;
        wireRangeFill(callRange);
        const output = $(`[data-call-output="${key}"]`, container);
        if (output) output.textContent = key === "blur" ? `${value}px` : `${value}%`;
        applyCallBackground();
        saveState();
        return;
      }
      const range = event.target.closest("[data-setting-range]");
      if (range) {
        const key = range.dataset.settingRange;
        const value = Number(range.value);
        state.settings[key] = value;
        wireRangeFill(range);
        const output = $(`[data-output-for="${key}"]`, container);
        const percent = ["noReplyChance", "partnerRecallChance", "cardGlitchChance", "callIncomingChance", "callRemoteHangup"].includes(key);
        if (output) {
          if (percent) output.textContent = `${value}%`;
          else if (key === "cardGlitchCount") output.textContent = `${value} 字`;
          else output.textContent = `${value}px`;
        }
        if (key === "fontSize" || key === "bubbleRadius") applyAppearance();
        saveState();
        return;
      }
      const bootField = event.target.closest("[data-bootlock]");
      if (bootField) {
        const key = bootField.dataset.bootlock;
        if (!state.settings.bootLock) state.settings.bootLock = { enabled: false, question: "", password: "" };
        state.settings.bootLock[key] = bootField.value.slice(0, 80);
        saveState();
        return;
      }
      const text = event.target.closest("[data-setting-text]");
      if (text) {
        const key = text.dataset.settingText;
        state.settings[key] = text.value;
        if (key === "systemFont" || key === "bubbleFont") applyAppearance();
        saveState();
      }
    });

    container?.addEventListener("change", (event) => {
      const callNumber = event.target.closest("[data-call-number]");
      if (callNumber) {
        const key = callNumber.dataset.callNumber;
        const value = clamp(Number(callNumber.value) || 20, 5, 120);
        state.settings[key] = value;
        callNumber.value = value;
        saveState();
        return;
      }
      const callUrl = event.target.closest("[data-call-image-url]");
      if (callUrl) {
        const value = callUrl.value.trim();
        state.settings.callBackground.image = value || null;
        if (value) state.settings.callBackground.video = null;
        saveState();
        applyCallBackground();
        rerenderKeepScroll();
        return;
      }
      const singleNumber = event.target.closest("[data-setting-number]");
      if (singleNumber) {
        const key = singleNumber.dataset.settingNumber;
        const lower = Number(singleNumber.min) || 1;
        const upper = Number(singleNumber.max) || 120;
        const value = clamp(Number(singleNumber.value) || lower, lower, upper);
        state.settings[key] = value;
        singleNumber.value = value;
        if (key === "readDelay" && typeof scheduleUserRead === "function") scheduleUserRead();
        saveState();
        return;
      }
      const number = event.target.closest("[data-number-pair]");
      if (!number) return;
      const pair = number.dataset.numberPair;
      const part = number.dataset.numberPart;
      const ranges = {
        reply: { minKey: "replyMin", maxKey: "replyMax", lower: 1, upper: 180 },
        active: { minKey: "activeMin", maxKey: "activeMax", lower: 1, upper: 1440 },
        combine: { minKey: "combineMin", maxKey: "combineMax", lower: 2, upper: 6 },
        callIncoming: { minKey: "callIncomingMin", maxKey: "callIncomingMax", lower: 1, upper: 1440 }
      };
      const range = ranges[pair];
      if (!range) return;
      const { minKey, maxKey, lower, upper } = range;
      let value = clamp(Number(number.value) || lower, lower, upper);
      if (part === "min") {
        state.settings[minKey] = value;
        if (state.settings[maxKey] < value) state.settings[maxKey] = value;
      } else {
        state.settings[maxKey] = value;
        if (state.settings[minKey] > value) state.settings[minKey] = value;
      }
      $$(`[data-number-pair="${pair}"]`, container).forEach((input) => {
        input.value = input.dataset.numberPart === "min" ? state.settings[minKey] : state.settings[maxKey];
      });
      if (pair === "active") scheduleActiveMessage();
      if (pair === "callIncoming") scheduleIncomingCall();
      saveState();
    });
  }

  function bindSettings() {
    $("#settings-back")?.addEventListener("click", goBack);
    let titleTaps = [];
    $("#settings-title")?.addEventListener("click", () => {
      if (currentDetail !== "call") return;
      const now = Date.now();
      titleTaps = titleTaps.filter((time) => now - time < 1800);
      titleTaps.push(now);
      if (titleTaps.length >= 5) {
        titleTaps = [];
        callSecretUnlocked = true;
        renderSettings();
        showToast("已解锁来电设置");
      }
    });
    bindSettingsPanel($("#settings-content"), renderSettings);
    bindSettingsPanel($("#sound-content"), renderSoundApp);
    bindSettingsPanel($("#data-content"), renderDataApp);
  }

  /* ————— 启动 ————— */

  let introTimer = 0;
  let introFinished = false;
  let bootUnlocked = false;

  function bootLockActive() {
    const lock = state.settings && state.settings.bootLock;
    return !!(lock && lock.enabled && String(lock.question || "").trim() && String(lock.password || ""));
  }

  function showBootLock() {
    if (!bootLockActive() || introFinished) return;
    const lock = $("#boot-lock");
    if (!lock) return;
    const question = $("#boot-lock-question");
    if (question) question.textContent = state.settings.bootLock.question;
    lock.hidden = false;
    const intro = $("#intro");
    intro?.classList.add("is-secured", "is-locked");
    setTimeout(() => $("#boot-lock-password")?.focus(), 120);
  }

  function bindBootLock() {
    const form = $("#boot-lock-form");
    if (!form || form.dataset.bound === "1") return;
    form.dataset.bound = "1";
    const input = $("#boot-lock-password");
    const error = $("#boot-lock-error");
    const panel = $("#boot-lock-panel");
    input?.addEventListener("input", () => {
      if (error) error.textContent = "";
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!bootLockActive()) {
        bootUnlocked = true;
        finishIntro();
        return;
      }
      if (input && input.value === state.settings.bootLock.password) {
        bootUnlocked = true;
        if (error) error.textContent = "";
        panel?.classList.add("is-success");
        if (input) input.disabled = true;
        const submit = $("button[type='submit']", form);
        if (submit) submit.disabled = true;
        setTimeout(() => finishIntro(), 420);
      } else {
        if (error) error.textContent = "密码不对，再试一次。";
        panel?.classList.add("is-error");
        setTimeout(() => panel?.classList.remove("is-error"), 420);
        if (input) {
          input.value = "";
          input.focus();
        }
      }
    });
  }

  function finishIntro() {
    if (introFinished) return;
    if (bootLockActive() && !bootUnlocked) {
      showBootLock();
      return;
    }
    introFinished = true;
    clearTimeout(introTimer);
    const intro = $("#intro");
    setTimeout(() => maybeShowCalendarPrompt(), 1100);
    if (!intro) return;
    intro.classList.add("is-leaving");
    setTimeout(() => intro.remove(), 1100);
  }

  function bindGlobal() {
    document.addEventListener("click", (event) => {
      const opener = event.target.closest("[data-open-app]");
      if (opener) {
        event.preventDefault();
        if (opener.dataset.tarotMode) {
          tarotUi.deckMode = opener.dataset.tarotMode === "lenormand" ? "lenormand" : "tarot";
        }
        pushNav(opener.dataset.openApp, null, opener);
        return;
      }
      const closer = event.target.closest("[data-close-app]");
      if (closer) {
        event.preventDefault();
        goBack();
      }
    });
    $("#theme-cycle")?.addEventListener("click", cycleTheme);
    $("#theme-preview-close")?.addEventListener("click", closeThemePreview);
    $("#theme-preview")?.addEventListener("click", (event) => {
      if (event.target.closest(".theme-preview-ui") || event.target.closest(".theme-preview-close")) return;
      closeThemePreview();
    });
    $("#immersive-exit")?.addEventListener("click", exitImmersiveModes);
    $("#msg-pop")?.addEventListener("click", (event) => {
      if (!event.target.closest("[data-msg-pop]")) return;
      hideMessagePopup();
      closeSheet();
      pushNav("chat");
    });
    document.addEventListener("pointerdown", () => {
      if (state.settings.keepAlive !== false) startKeepAliveAudio();
    }, { once: true });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        applyKeepAlive();
        if (Date.now() - (state.statusState.updatedAt || 0) > 120000) pickStatus(true);
      } else {
        saveModuleCache();
        flushState();
      }
    });
    window.addEventListener("pageshow", (event) => {
      applyKeepAlive();
      if (event.persisted) initPresence();
    });
    window.addEventListener("popstate", (event) => {
      const nav = event.state && event.state.ling ? event.state.ling : { app: null, detail: null };
      applyNav(nav);
    });
    window.addEventListener("pagehide", () => {
      if (!pendingSave) return;
      try {
        const snapshot = JSON.stringify(state);
        if (snapshot.length < 4200000) localStorage.setItem(STORAGE_KEY, snapshot);
      } catch (error) {}
      saveModuleCache();
      flushState();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        const preview = $("#theme-preview");
        if (preview && !preview.hidden) {
          closeThemePreview();
        } else if (sheetState) {
          closeSheet();
        }
      }
    });
    $("#intro-skip")?.addEventListener("click", finishIntro);
  }

  async function boot() {
    try {
      const loaded = await loadPersisted();
      if (loaded) state = loaded;
    } catch (error) {
      state = createDefaultState();
    }
    await initModuleScope();
    applyTheme();
    applyAppearance();
    recordLoginDay();
    restoreAppFullscreen();
    applyKeepAlive();
    initPresence();
    pickStatus(false);
    startStatusRotation();
    maybeRotateRoleRegions();
    maybeRotateMoods();
    initAnalogClock();
    renderHome();
    applyChatBackground();
    applyCallBackground();
    history.replaceState({ ling: { app: null, detail: null } }, "", location.href);
    bindGlobal();
    bindHomeDrag();
    bindChat();
    bindLibrary();
    bindShop();
    bindMusic();
    bindRoles();
    bindProfileApp();
    bindSettings();
    bindCalls();
    bindCall();
    bindWeather();
    bindWidgets();
    bindPresenceApp();
    bindMoments();
    bindCalendar();
    bindNotes();
    bindBeside();
    bindArrivalPopup();
    startArrivalWatcher();
    bindControlLock();
    startControlWatcher();
    restoreControlLock();
    bindTarot();
    bindLetters();
    bindWheel();
    bindWallet();
    bindWarehouse();
    bindPhone();
    bindQuestions();
    autoGrowComposer();
    scheduleActiveMessage();
    scheduleIncomingCall();
    refreshWeatherIfNeeded();
    processLetters();
    processShopOrders();
    processPartnerGifts();
    showPendingGift();
    processProxyRequests();
    processPartnerCabinet();
    maybeIntimatePrompt();
    ensurePartnerDiaryEntry();
    processQuestionAnswers();
    processQuestionBankAsk();
    maybeGeneratePartnerMoment(false);
    processMomentReactions();
    processPartnerRecalls();
    initModuleSync();
    registerServiceWorker();
    bindBootLock();

    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (bootLockActive()) {
      $("#intro")?.classList.add("is-secured");
      introTimer = setTimeout(showBootLock, reduceMotion ? 600 : 2600);
    } else {
      introTimer = setTimeout(finishIntro, reduceMotion ? 520 : 3350);
    }
    setInterval(updateClock, 1000);
    setInterval(() => {
      if (maybeGeneratePartnerMoment(false) && currentApp === "moments") renderMoments();
    }, 5 * 60 * 1000);
    setInterval(() => {
      processMomentReactions();
    }, 5 * 1000);
    setInterval(() => {
      processShopOrders();
      processPartnerGifts();
      processProxyRequests();
      maybePartnerProxyRequest();
      processQuestionBankAsk();
    }, 30 * 1000);
    setInterval(() => {
      processQuestionAnswers();
    }, 5 * 1000);
    setInterval(() => {
      processPartnerCabinet();
      maybeIntimatePrompt();
    }, 5 * 60 * 1000);
    setInterval(() => {
      processPartnerRecalls();
    }, 2000);
    setInterval(() => {
      maybeShowCalendarPrompt();
    }, 60 * 1000);
    setInterval(maybeRotateRoleRegions, 60 * 1000);
    setInterval(maybeRotateMoods, 60 * 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
