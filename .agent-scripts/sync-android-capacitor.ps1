# Purpose: Sync Capacitor Android project with CAPACITOR_SERVER_URL from .env.capacitor
# Triggered by: user wants installable Android app (APK)

$nodejs = "C:\Program Files\nodejs"
if (Test-Path $nodejs) {
  $env:Path = "$nodejs;" + $env:Path
}

Set-Location (Split-Path $PSScriptRoot -Parent)

if (-not (Test-Path ".\.env.capacitor")) {
  Write-Host "Create .env.capacitor from .env.capacitor.example and set CAPACITOR_SERVER_URL first." -ForegroundColor Yellow
  exit 1
}

npm install
npx cap sync android
Write-Host "Open Android Studio: npm run cap:android" -ForegroundColor Green
Write-Host "See docs/ANDROID-INSTALL.md for building the APK." -ForegroundColor Green