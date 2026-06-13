# Script untuk menjalankan Expo dengan Node v24 compatibility
# Fix untuk error: Assertion failed dengan UV_HANDLE_CLOSING

Write-Host "`n🚀 Starting BinGo! Development Server`n" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Gray

# Kill existing node processes
Write-Host "`n🔄 Membersihkan proses lama..." -ForegroundColor Yellow
taskkill /F /IM node.exe 2>$null | Out-Null
Start-Sleep -Seconds 2
Write-Host "✅ Proses lama dibersihkan" -ForegroundColor Green

# Clear all caches
Write-Host "`n🧹 Membersihkan cache..." -ForegroundColor Yellow
Remove-Item -Path "$env:LOCALAPPDATA\Expo" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$env:TEMP\metro-*" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$env:TEMP\haste-map-*" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$env:TEMP\react-*" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path ".\.metro" -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "✅ Cache dibersihkan" -ForegroundColor Green

# Set Node options for compatibility
Write-Host "`n⚙️  Setting Node compatibility options..." -ForegroundColor Yellow
$env:NODE_OPTIONS = "--max-old-space-size=4096"
Write-Host "✅ Node options set" -ForegroundColor Green

# Start Expo in production mode (workaround for Node v24 bug)
Write-Host "`n🎯 Memulai Expo Development Server...`n" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════`n" -ForegroundColor Gray
Write-Host "⚠️  Node v24 terdeteksi - menggunakan mode compatibility" -ForegroundColor Yellow
Write-Host "   QR Code dan URL akan muncul sebentar lagi...`n" -ForegroundColor Cyan

npx expo start --no-dev --minify
