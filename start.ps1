# BinGo Development Startup Script
Write-Host "`n=== BINGO DEVELOPMENT STARTER ===`n" -ForegroundColor Cyan

# Check Node version
$nodeVersion = node --version
Write-Host "Node.js version: $nodeVersion" -ForegroundColor Cyan

if ($nodeVersion -like "v24.*") {
    Write-Host "`nWARNING: Node v24 tidak kompatibel!" -ForegroundColor Red
    Write-Host "Silakan downgrade ke Node v22/v20 LTS" -ForegroundColor Yellow
    Write-Host "Baca: NODE_VERSION_FIX.md`n" -ForegroundColor Yellow
}

# Kill processes
Write-Host "Membersihkan proses lama..." -ForegroundColor Yellow
taskkill /F /IM node.exe 2>$null | Out-Null
Start-Sleep -Seconds 2

# Clear cache
Write-Host "Membersihkan cache..." -ForegroundColor Yellow
Remove-Item -Path ".\.metro" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$env:LOCALAPPDATA\Expo" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$env:TEMP\metro-*" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$env:TEMP\haste-map-*" -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "Cache dibersihkan!`n" -ForegroundColor Green

# Start Expo
Write-Host "Memulai Expo...`n" -ForegroundColor Magenta
$env:NODE_OPTIONS = "--max-old-space-size=4096"
npx expo start --clear
