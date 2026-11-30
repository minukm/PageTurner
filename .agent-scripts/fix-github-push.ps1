# Purpose: Fix "rejected - remote contains work you do not have locally" then push.
# Triggered by: user could not upload; git push rejected.

$nodejs = "C:\Program Files\nodejs"
if (Test-Path $nodejs) {
  $env:Path = "$nodejs;" + $env:Path
}

Set-Location (Split-Path $PSScriptRoot -Parent)

Write-Host "Step 1: Download what is already on GitHub..." -ForegroundColor Cyan
git pull origin main --rebase --allow-unrelated-histories
if ($LASTEXITCODE -ne 0) {
  Write-Host ""
  Write-Host "Rebase had trouble. Trying merge instead..." -ForegroundColor Yellow
  git rebase --abort 2>$null
  git pull origin main --allow-unrelated-histories --no-rebase
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Merge failed. If you are stuck, ask for help with the message above." -ForegroundColor Red
    exit $LASTEXITCODE
  }
}

Write-Host ""
Write-Host "Step 2: Send your full app to GitHub..." -ForegroundColor Cyan
git push -u origin main
if ($LASTEXITCODE -ne 0) {
  Write-Host "Push failed. Complete sign-in in the browser if asked." -ForegroundColor Red
  exit $LASTEXITCODE
}

Write-Host ""
Write-Host "Done. Check https://github.com/minukm/PageTurner for app, components, lib folders." -ForegroundColor Green
Write-Host "Then: Settings -> Pages -> Source = GitHub Actions" -ForegroundColor Green