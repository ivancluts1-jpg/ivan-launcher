# Ivan Only little web server. Runs the website at http://localhost:8777
$root = [IO.Path]::GetFullPath((Split-Path -Parent $MyInvocation.MyCommand.Path))
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add('http://localhost:8777/')
try { $l.Start() } catch { Write-Host 'Ivan Only is already running (or port 8777 is busy).'; Start-Process 'http://localhost:8777/'; exit }
Write-Host 'Ivan Only is running at http://localhost:8777'
Write-Host 'Keep this window open while you stream. Close it to stop.'
Start-Process 'http://localhost:8777/'
$types = @{'.html'='text/html; charset=utf-8';'.js'='text/javascript; charset=utf-8';'.json'='application/json';'.jpg'='image/jpeg';'.jpeg'='image/jpeg';'.png'='image/png';'.gif'='image/gif';'.webp'='image/webp';'.css'='text/css';'.svg'='image/svg+xml';'.mp3'='audio/mpeg';'.wav'='audio/wav';'.ogg'='audio/ogg';'.glb'='model/gltf-binary';'.wasm'='application/wasm'}
while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
    if ($p -eq '' -or $p.EndsWith('/')) { $p += 'index.html' }
    $full = [IO.Path]::GetFullPath((Join-Path $root $p))
    if ($full.StartsWith($root) -and (Test-Path $full -PathType Leaf)) {
      $b = [IO.File]::ReadAllBytes($full)
      $ext = [IO.Path]::GetExtension($full).ToLower()
      $c.Response.ContentType = $(if ($types[$ext]) { $types[$ext] } else { 'application/octet-stream' })
      $c.Response.Headers.Add('Cache-Control','no-store')
      $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
  } catch {}
  $c.Response.Close()
}
