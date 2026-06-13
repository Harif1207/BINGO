# Script untuk Build APK Android - BinGo! App
# Build APK yang bisa diinstall tanpa Expo Go

Write-Host "`n================================================" -ForegroundColor Cyan
Write-Host "  📱 BinGo! APK Builder" -ForegroundColor Yellow
Write-Host "================================================`n" -ForegroundColor Cyan

# Check if EAS CLI is installed
Write-Host "🔍 Checking EAS CLI..." -ForegroundColor Yellow
$easInstalled = Get-Command eas -ErrorAction SilentlyContinue

if (-not $easInstalled) {
    Write-Host "❌ EAS CLI belum terinstall!" -ForegroundColor Red
    Write-Host "`n📦 Installing EAS CLI..." -ForegroundColor Yellow
    npm install -g eas-cli
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "`n❌ Gagal install EAS CLI" -ForegroundColor Red
        Write-Host "   Coba manual: npm install -g eas-cli" -ForegroundColor Yellow
        exit 1
    }
    Write-Host "✅ EAS CLI berhasil diinstall!`n" -ForegroundColor Green
} else {
    Write-Host "✅ EAS CLI sudah terinstall`n" -ForegroundColor Green
}

# Check login status
Write-Host "🔐 Checking Expo login status..." -ForegroundColor Yellow
eas whoami 2>$null

if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ Belum login ke Expo!" -ForegroundColor Red
    Write-Host "📝 Silakan login terlebih dahulu:`n" -ForegroundColor Yellow
    
    eas login
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "`n❌ Login gagal!" -ForegroundColor Red
        exit 1
    }
}

Write-Host "✅ Logged in!`n" -ForegroundColor Green

# Show build options
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Pilih Tipe Build:" -ForegroundColor Yellow
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "1. APK Preview    - Untuk testing & distribusi (RECOMMENDED)" -ForegroundColor White
Write-Host "2. AAB Production - Untuk Google Play Store" -ForegroundColor White
Write-Host "3. Development    - Untuk development dengan hot reload" -ForegroundColor White
Write-Host "4. Exit`n" -ForegroundColor Gray

$choice = Read-Host "Pilih (1-4)"

switch ($choice) {
    "1" {
        Write-Host "`n🚀 Building APK Preview..." -ForegroundColor Magenta
        Write-Host "   Ini akan memakan waktu 10-20 menit`n" -ForegroundColor Yellow
        eas build -p android --profile preview
    }
    "2" {
        Write-Host "`n🚀 Building AAB Production..." -ForegroundColor Magenta
        Write-Host "   Ini akan memakan waktu 15-25 menit`n" -ForegroundColor Yellow
        eas build -p android --profile production
    }
    "3" {
        Write-Host "`n🚀 Building Development Client..." -ForegroundColor Magenta
        Write-Host "   Ini akan memakan waktu 10-20 menit`n" -ForegroundColor Yellow
        eas build -p android --profile development
    }
    "4" {
        Write-Host "`nBye! 👋" -ForegroundColor Cyan
        exit 0
    }
    default {
        Write-Host "`n❌ Pilihan tidak valid!" -ForegroundColor Red
        exit 1
    }
}

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n================================================" -ForegroundColor Green
    Write-Host "  ✅ Build Berhasil!" -ForegroundColor Green
    Write-Host "================================================" -ForegroundColor Green
    Write-Host "`n📱 Download APK/AAB dari link di atas" -ForegroundColor Yellow
    Write-Host "📲 Install di HP Android Anda" -ForegroundColor Yellow
    Write-Host "🎉 Selesai!`n" -ForegroundColor Cyan
} else {
    Write-Host "`n================================================" -ForegroundColor Red
    Write-Host "  ❌ Build Gagal!" -ForegroundColor Red
    Write-Host "================================================" -ForegroundColor Red
    Write-Host "`n🔍 Troubleshooting:" -ForegroundColor Yellow
    Write-Host "   1. Pastikan koneksi internet stabil" -ForegroundColor White
    Write-Host "   2. Cek eas.json configuration" -ForegroundColor White
    Write-Host "   3. Pastikan app.json valid" -ForegroundColor White
    Write-Host "   4. Baca: BUILD_ANDROID_APK.md`n" -ForegroundColor White
}
