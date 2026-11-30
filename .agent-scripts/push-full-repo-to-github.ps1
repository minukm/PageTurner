# Purpose: Upload the FULL PageTurner project to GitHub via git (web "Upload file" cannot upload folders).
# Triggered by: user cannot upload app/ folder on github.com

$ErrorActionPreference = "Stop"

$nodejs = "C:\Program Files\nodejs"
if (Test-Path $nodejs) {
  $env:Path = "$nodejs;" + $env:Path
}

$git = Get-Command git -ErrorAction SilentlyContinue
if (-not $git) {
  Write-Host "Git is not installed. Install from https://git-scm.com/download/win then run this script again." -ForegroundColor Red
  exit 1
}

Set-Location (Split-Path $PSScriptRoot -Parent)

$remote = "https://github.com/minukm/PageTurner.git"

Write-Host ""
Write-Host "Do NOT use GitHub 'Upload files' for app/ — it cannot upload folders reliably." -ForegroundColor Yellow
Write-Host "This script pushes the whole project in one go (node_modules is skipped via .gitignore)." -ForegroundColor Yellow
Write-Host ""

foreach ($must in @("app\page.tsx", "components", "lib", ".github\workflows\deploy-github-pages.yml", "package.json")) {
  if (-not (Test-Path $must)) {
    Write-Host "Missing $must — run from the PageTurner project root." -ForegroundColor Red
    exit 1
  }
}

if (-not (Test-Path ".git")) {
  git init -b main
  Write-Host "Created git repository." -ForegroundColor Green
}

$existing = git remote get-url origin 2>$null
if (-not $existing) {
  git remote add origin $remote
} elseif ($existing -ne $remote) {
  Write-Host "Keeping existing remote: $existing" -ForegroundColor Yellow
}

git add -A
$porcelain = git status --porcelain
if ($porcelain) {
  git commit -m "PageTurner full app (GitHub Pages deploy)"
  Write-Host "Committed $($porcelain.Split("`n").Count) path(s)." -ForegroundColor Green
} else {
  Write-Host "Already committed — nothing new." -ForegroundColor DarkGray
}

Write-Host ""
Write-Host "Pushing to GitHub..." -ForegroundColor Cyan
Write-Host "If asked to sign in: use your GitHub username and a Personal Access Token as password." -ForegroundColor DarkGray
Write-Host "Create token: https://github.com/settings/tokens (scope: repo)" -ForegroundColor DarkGray
Write-Host ""

git push -u origin main
if ($LASTEXITCODE -ne 0) {
  Write-Host ""
  Write-Host "If push was rejected, try:" -ForegroundColor Yellow
  Write-Host "  git pull origin main --rebase --allow-unrelated-histories"
  Write-Host "  git push -u origin main"
  exit $LASTEXITCODE
}

Write-Host ""
Write-Host "SUCCESS. On GitHub:" -ForegroundColor Green
Write-Host "  Settings -> Pages -> Source = GitHub Actions"
Write-Host "  Actions -> wait for green Deploy"
Write-Host "  Open https://minukm.github.io/PageTurner/"
Write-Host ""