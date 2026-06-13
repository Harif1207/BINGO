# Script untuk menjalankan Expo dengan mode yang optimal untuk Android
# Menghentikan semua proses Node.js yang sedang berjalan

Write-Host "Menghentikan Metro bundler yang sedang berjalan..." -ForegroundColor Yellow
taskkill /F /IM node.exe 2>$null

Write-Host "Menunggu proses selesai..." -ForegroundColor Yellow
Start-Sleep -Seconds 2

Write-Host "Membersihkan cache Metro..." -ForegroundColor Cyan
Remove-Item -Path "$env:LOCALAPPDATA\Expo\*" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$env:TEMP\metro-*" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$env:TEMP\haste-map-*" -Recurse -Force -ErrorAction SilentlyContinue

Write-Host "Memulai Metro bundler dengan mode LAN..." -ForegroundColor Green
Write-Host "Pastikan HP dan Laptop terhubung ke WiFi yang sama!" -ForegroundColor Magenta
Write-Host ""

# Menjalankan Expo dalam mode LAN (lebih stabil untuk Android)
npx expo start --lan --clear
