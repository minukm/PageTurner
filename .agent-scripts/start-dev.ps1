# Purpose: Start PageTurner dev server when Node is not on PATH.
# Triggered by: user could not see the app in the browser.

$nodejs = "C:\Program Files\nodejs"
if (Test-Path $nodejs) {
  $env:Path = "$nodejs;" + $env:Path
}

Set-Location (Split-Path $PSScriptRoot -Parent)
if (-not (Test-Path ".\node_modules")) {
  npm install
}
Write-Host "Open http://localhost:3000 in your browser." -ForegroundColor Green
npm run dev