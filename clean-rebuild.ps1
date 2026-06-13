# Full Clean and Rebuild
# Script untuk pembersihan menyeluruh dan rebuild dari awal

Write-Host "`n🧼 FULL CLEAN AND REBUILD`n" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Gray

# Kill all node processes
Write-Host "`n1️⃣  Menghentikan semua proses Node.js..." -ForegroundColor Yellow
taskkill /F /IM node.exe 2>$null
Start-Sleep -Seconds 1
Write-Host "   ✅ Selesai" -ForegroundColor Green

# Clean all caches
Write-Host "`n2️⃣  Membersihkan cache..." -ForegroundColor Yellow
Write-Host "   - Metro cache" -ForegroundColor Gray
Remove-Item -Path ".\.metro" -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "   - Babel cache" -ForegroundColor Gray
Remove-Item -Path ".\.babel-cache" -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "   - Expo cache" -ForegroundColor Gray
Remove-Item -Path "node_modules\.cache" -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "   ✅ Cache dibersihkan" -ForegroundColor Green

# Optional: Clean node_modules and reinstall (uncomment jika perlu)
# Write-Host "`n3️⃣  Reinstall dependencies..." -ForegroundColor Yellow
# Remove-Item -Path "node_modules" -Recurse -Force -ErrorAction SilentlyContinue
# npm install
# Write-Host "   ✅ Dependencies reinstalled" -ForegroundColor Green

# Start with full cache reset
Write-Host "`n4️⃣  Memulai Expo dengan reset cache penuh..." -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════`n" -ForegroundColor Gray
npx expo start --clear --reset-cache
