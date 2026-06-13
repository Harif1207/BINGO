# Script untuk memperbaiki dan restart aplikasi BinGo!
# Mengatasi error "Something went wrong" layar biru

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  BinGo! App - Fix & Restart Script" -ForegroundColor Yellow
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Stop all Node processes
Write-Host "[1/6] Menghentikan semua proses Node..." -ForegroundColor Yellow
Get-Process node,npm -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Write-Host "✅ Proses Node dihentikan" -ForegroundColor Green
Write-Host ""

# Step 2: Clean NPM cache
Write-Host "[2/6] Membersihkan NPM cache..." -ForegroundColor Yellow
npm cache clean --force 2>&1 | Out-Null
Write-Host "✅ NPM cache dibersihkan" -ForegroundColor Green
Write-Host ""

# Step 3: Remove node_modules
Write-Host "[3/6] Menghapus node_modules..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Remove-Item -Path "node_modules" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "✅ node_modules dihapus" -ForegroundColor Green
} else {
    Write-Host "⚠️  node_modules tidak ditemukan (skip)" -ForegroundColor Gray
}

if (Test-Path "package-lock.json") {
    Remove-Item -Path "package-lock.json" -Force -ErrorAction SilentlyContinue
    Write-Host "✅ package-lock.json dihapus" -ForegroundColor Green
}
Write-Host ""

# Step 4: Clean Expo caches
Write-Host "[4/6] Membersihkan Expo & Metro cache..." -ForegroundColor Yellow
Remove-Item -Path "$env:LOCALAPPDATA\Expo\*" -Recurse -Force -ErrorAction SilentlyContinue 2>&1 | Out-Null
Remove-Item -Path "$env:TEMP\metro-*" -Recurse -Force -ErrorAction SilentlyContinue 2>&1 | Out-Null
Remove-Item -Path "$env:TEMP\haste-map-*" -Recurse -Force -ErrorAction SilentlyContinue 2>&1 | Out-Null
Remove-Item -Path ".expo" -Recurse -Force -ErrorAction SilentlyContinue 2>&1 | Out-Null
Write-Host "✅ Expo & Metro cache dibersihkan" -ForegroundColor Green
Write-Host ""

# Step 5: Install dependencies
Write-Host "[5/6] Installing dependencies..." -ForegroundColor Yellow
Write-Host "    Ini mungkin memakan waktu 2-3 menit..." -ForegroundColor Gray
npm install --legacy-peer-deps --loglevel=error
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Dependencies berhasil diinstall" -ForegroundColor Green
} else {
    Write-Host "❌ Error saat install dependencies" -ForegroundColor Red
    Write-Host "    Coba jalankan: npm install --legacy-peer-deps" -ForegroundColor Yellow
    exit 1
}
Write-Host ""

# Step 6: Start Expo
Write-Host "[6/6] Memulai Expo development server..." -ForegroundColor Yellow
Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  Expo akan dimulai dalam 3 detik..." -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Cyan
Start-Sleep -Seconds 3

# Start Expo with clear cache
npx expo start --clear

# If Metro crashes, show troubleshooting
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "=========================================" -ForegroundColor Red
    Write-Host "  Metro Bundler gagal start!" -ForegroundColor Red
    Write-Host "=========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting:" -ForegroundColor Yellow
    Write-Host "1. Cek apakah ada syntax error:" -ForegroundColor White
    Write-Host "   npx tsc --noEmit" -ForegroundColor Gray
    Write-Host ""
    Write-Host "2. Coba jalankan Expo doctor:" -ForegroundColor White
    Write-Host "   npx expo-doctor" -ForegroundColor Gray
    Write-Host ""
    Write-Host "3. Periksa file FIXES_APPLIED.md untuk detail perbaikan" -ForegroundColor White
    Write-Host ""
}
