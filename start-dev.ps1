# BinGo Development Startup Script
# Menjalankan Metro Bundler dengan cache clearing otomatis

Write-Host "`n🚀 BINGO DEVELOPMENT STARTER`n" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Gray

# Check Node version
$nodeVersion = node --version
Write-Host "`n📦 Node.js version: $nodeVersion" -ForegroundColor Cyan
if ($nodeVersion -like "v24.*") {
    Write-Host "⚠️  WARNING: Node v24 tidak kompatibel dengan Metro!" -ForegroundColor Red
    Write-Host "   Silakan downgrade ke Node v22 atau v20 LTS" -ForegroundColor Yellow
    Write-Host "   Baca: NODE_VERSION_FIX.md untuk instruksi lengkap`n" -ForegroundColor Yellow
    
    $response = Read-Host "Tetap lanjutkan dengan workaround? (y/n)"
    if ($response -ne "y") {
        exit 1
    }
}

# Kill existing node processes
Write-Host "`n🔄 Membersihkan proses Node.js yang sedang berjalan..." -ForegroundColor Yellow
taskkill /F /IM node.exe 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Proses Node.js dihentikan" -ForegroundColor Green
} else {
    Write-Host "ℹ️  Tidak ada proses Node.js yang berjalan" -ForegroundColor Cyan
}

# Wait a moment
Start-Sleep -Seconds 2

# Clear Metro cache
Write-Host "`n🧹 Membersihkan Metro Bundler cache..." -ForegroundColor Yellow
Remove-Item -Path ".\.metro" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$env:LOCALAPPDATA\Expo" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$env:TEMP\metro-*","$env:TEMP\haste-map-*" -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "✅ Cache dibersihkan" -ForegroundColor Green

# Start Expo with clean cache
Write-Host "`n🎯 Memulai Expo Development Server..." -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════`n" -ForegroundColor Gray

# Set Node options for compatibility
$env:NODE_OPTIONS = "--max-old-space-size=4096"

npx expo start --clear
