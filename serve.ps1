$ErrorActionPreference = "Stop"
$root = [System.IO.Path]::GetFullPath("D:\Ling")
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 4173)
$listener.Start()
Write-Output "LING server on http://localhost:4173"
while ($true) {
  $client = $null
  try {
    $client = $listener.AcceptTcpClient()
    $stream = $client.GetStream()
    $stream.ReadTimeout = 4000
    $stream.WriteTimeout = 4000
    $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 4096, $true)
    $requestLine = $reader.ReadLine()
    if (-not $requestLine) { $client.Close(); continue }
    while ($true) {
      $line = $reader.ReadLine()
      if ($null -eq $line -or $line -eq "") { break }
    }
    $parts = $requestLine.Split(" ")
    $url = $parts[1]
    $path = [System.Uri]::UnescapeDataString(($url.Split("?")[0]))
    if ($path -eq "/") { $path = "/index.html" }
    $relative = $path.TrimStart("/").Replace("/", "\")
    $file = [System.IO.Path]::GetFullPath((Join-Path $root $relative))
    $exists = $file.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $file -PathType Leaf)
    if (-not $exists) {
      $body = [System.Text.Encoding]::UTF8.GetBytes("Not found")
      $head = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
      $headBytes = [System.Text.Encoding]::ASCII.GetBytes($head)
      $stream.Write($headBytes, 0, $headBytes.Length)
      $stream.Write($body, 0, $body.Length)
      $stream.Flush()
      $client.Close()
      continue
    }
    $ext = [System.IO.Path]::GetExtension($file).ToLowerInvariant()
    $mime = switch ($ext) {
      ".html" { "text/html; charset=utf-8" }
      ".css" { "text/css; charset=utf-8" }
      ".js" { "application/javascript; charset=utf-8" }
      ".json" { "application/json; charset=utf-8" }
      ".svg" { "image/svg+xml" }
      ".png" { "image/png" }
      ".jpg" { "image/jpeg" }
      ".jpeg" { "image/jpeg" }
      ".webp" { "image/webp" }
      ".mp3" { "audio/mpeg" }
      ".wav" { "audio/wav" }
      ".txt" { "text/plain; charset=utf-8" }
      default { "application/octet-stream" }
    }
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $head = "HTTP/1.1 200 OK`r`nContent-Type: $mime`r`nContent-Length: $($bytes.Length)`r`nCache-Control: no-store`r`nService-Worker-Allowed: /`r`nConnection: close`r`n`r`n"
    $headBytes = [System.Text.Encoding]::ASCII.GetBytes($head)
    $stream.Write($headBytes, 0, $headBytes.Length)
    $stream.Write($bytes, 0, $bytes.Length)
    $stream.Flush()
    $client.Close()
  } catch {
    if ($null -ne $client) { try { $client.Close() } catch {} }
  }
}
