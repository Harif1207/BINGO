# Simple Build Script
Write-Host "`n=== BinGo Android Builder ===`n" -ForegroundColor Cyan

Write-Host "Step 1: Check login..." -ForegroundColor Yellow
eas whoami
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Not logged in`n" -ForegroundColor Red
    exit 1
}

Write-Host "`nStep 2: Validate files..." -ForegroundColor Yellow
if (!(Test-Path "app.json")) {
    Write-Host "ERROR: app.json not found`n" -ForegroundColor Red
    exit 1
}
Write-Host "OK: Files validated`n" -ForegroundColor Green

Write-Host "Step 3: Starting build..." -ForegroundColor Yellow
Write-Host "Platform: Android" -ForegroundColor White
Write-Host "Profile: preview (APK)" -ForegroundColor White
Write-Host "Time: ~10-20 minutes`n" -ForegroundColor Gray

Write-Host "=== Build Starting ===`n" -ForegroundColor Cyan

# Run build directly
eas build --platform android --profile preview

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n=== SUCCESS ===`n" -ForegroundColor Green
    Write-Host "Build submitted to EAS cloud" -ForegroundColor Green
    Write-Host "Check: https://expo.dev`n" -ForegroundColor Yellow
} else {
    Write-Host "`n=== FAILED ===`n" -ForegroundColor Red
    Write-Host "Try manual: eas build --platform android --profile preview`n" -ForegroundColor Yellow
}
