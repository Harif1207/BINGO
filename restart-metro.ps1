# Quick Restart Metro Bundler
# Script untuk restart cepat Metro tanpa clear cache penuh

Write-Host "`n⚡ QUICK RESTART METRO BUNDLER`n" -ForegroundColor Yellow

# Kill all node processes
Write-Host "🛑 Menghentikan Metro Bundler..." -ForegroundColor Red
taskkill /F /IM node.exe 2>$null

Start-Sleep -Seconds 1

# Restart
Write-Host "🚀 Memulai ulang Metro Bundler...`n" -ForegroundColor Green
npx expo start
