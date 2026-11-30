# Purpose: Start PageTurner so an Android phone on the same Wi-Fi can open it.
# Triggered by: user could not open the app on Android (localhost only works on the PC).

$nodejs = "C:\Program Files\nodejs"
if (Test-Path $nodejs) {
  $env:Path = "$nodejs;" + $env:Path
}

Set-Location (Split-Path $PSScriptRoot -Parent)
if (-not (Test-Path ".\node_modules")) {
  npm install
}

$ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object {
    $_.IPAddress -notlike "127.*" -and
    $_.PrefixOrigin -ne "WellKnown"
  } |
  Select-Object -ExpandProperty IPAddress -Unique

Write-Host ""
Write-Host "PageTurner — open on your Android phone (same Wi-Fi as this PC):" -ForegroundColor Cyan
if ($ips) {
  foreach ($ip in $ips) {
    Write-Host "  http://${ip}:3000" -ForegroundColor Green
  }
} else {
  Write-Host "  (Could not detect IP. Run: ipconfig  and use your Wi-Fi IPv4 address)" -ForegroundColor Yellow
  Write-Host "  http://YOUR-PC-IP:3000" -ForegroundColor Green
}
Write-Host ""
Write-Host "On PC: http://localhost:3000" -ForegroundColor DarkGray
Write-Host "If the phone cannot connect, allow Node.js through Windows Firewall when prompted." -ForegroundColor DarkGray
Write-Host ""

npm run dev:phone