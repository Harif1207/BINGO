# Build APK Android - BinGo App
Write-Host "`n=== BinGo APK Builder ===`n" -ForegroundColor Cyan

# Check EAS CLI
Write-Host "Checking EAS CLI..." -ForegroundColor Yellow
$easInstalled = Get-Command eas -ErrorAction SilentlyContinue

if (-not $easInstalled) {
    Write-Host "ERROR: EAS CLI tidak ditemukan!" -ForegroundColor Red
    Write-Host "Install dengan: npm install -g eas-cli`n" -ForegroundColor Yellow
    exit 1
}

Write-Host "EAS CLI: OK`n" -ForegroundColor Green

# Check login
Write-Host "Checking login status..." -ForegroundColor Yellow
eas whoami 2>$null

if ($LASTEXITCODE -ne 0) {
    Write-Host "`nBelum login! Silakan login dulu:`n" -ForegroundColor Red
    eas login
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "`nLogin gagal!`n" -ForegroundColor Red
        exit 1
    }
}

Write-Host "Login: OK`n" -ForegroundColor Green

# Build menu
Write-Host "=== Pilih Tipe Build ===`n" -ForegroundColor Cyan
Write-Host "1. APK Preview (untuk testing - RECOMMENDED)" -ForegroundColor White
Write-Host "2. AAB Production (untuk Play Store)" -ForegroundColor White
Write-Host "3. Development Build" -ForegroundColor White
Write-Host "4. Exit`n" -ForegroundColor Gray

$choice = Read-Host "Pilih (1-4)"

switch ($choice) {
    "1" {
        Write-Host "`nBuilding APK Preview..." -ForegroundColor Magenta
        Write-Host "Waktu: ~10-20 menit`n" -ForegroundColor Yellow
        eas build -p android --profile preview
    }
    "2" {
        Write-Host "`nBuilding AAB Production..." -ForegroundColor Magenta
        Write-Host "Waktu: ~15-25 menit`n" -ForegroundColor Yellow
        eas build -p android --profile production
    }
    "3" {
        Write-Host "`nBuilding Development..." -ForegroundColor Magenta
        Write-Host "Waktu: ~10-20 menit`n" -ForegroundColor Yellow
        eas build -p android --profile development
    }
    "4" {
        Write-Host "`nBye!`n" -ForegroundColor Cyan
        exit 0
    }
    default {
        Write-Host "`nPilihan tidak valid!`n" -ForegroundColor Red
        exit 1
    }
}

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n=== Build Berhasil! ===`n" -ForegroundColor Green
    Write-Host "Download APK dari link di atas" -ForegroundColor Yellow
    Write-Host "Install di HP Android Anda`n" -ForegroundColor Yellow
} else {
    Write-Host "`n=== Build Gagal! ===`n" -ForegroundColor Red
    Write-Host "Cek error di atas`n" -ForegroundColor Yellow
}
