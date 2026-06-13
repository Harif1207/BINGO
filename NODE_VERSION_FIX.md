# 🚨 SOLUSI: Metro Bundler Crash di Node v24

## ❌ Masalah
Metro Bundler crash dengan error:
```
Assertion failed: !(handle->flags & UV_HANDLE_CLOSING), file src\win\async.c, line 76
```

## 🔍 Root Cause
**Node.js v24.12.0 memiliki bug yang tidak kompatibel dengan Metro Bundler di Windows.**

Expo SDK 54 dan Metro bundler belum fully support Node v24 karena ada breaking changes di internal Node.js untuk Windows.

## ✅ SOLUSI TERBAIK: Downgrade Node.js

### Pilihan 1: Install Node v22 LTS (Recommended)
1. Download Node v22 LTS dari: https://nodejs.org/en/download
2. Install (akan replace Node v24)
3. Restart terminal
4. Verify: `node --version` (harus 22.x.x)
5. Jalankan: `npm run dev`

### Pilihan 2: Install Node v20 LTS (Lebih Stabil)
1. Download Node v20 LTS dari: https://nodejs.org/en/download
2. Install
3. Restart terminal
4. Verify: `node --version`
5. Jalankan: `npm run dev`

### Pilihan 3: Gunakan NVM (Node Version Manager) - PALING FLEXIBLE
```powershell
# Install nvm-windows dari: https://github.com/coreybutler/nvm-windows/releases

# Setelah install:
nvm install 22
nvm use 22
node --version

# Jalankan app
cd C:\Bingo-app
npm run dev
```

## 🔄 Setelah Downgrade Node

```powershell
# 1. Clear cache
npm cache clean --force

# 2. Reinstall dependencies
Remove-Item -Path "node_modules" -Recurse -Force
npm install --legacy-peer-deps

# 3. Jalankan aplikasi
npm run dev
```

## 📱 Hasil Yang Diharapkan

Setelah menggunakan Node v20 atau v22, Anda akan melihat:

```
▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄
█ ▄▄▄▄▄ █ ... (QR CODE)
...
█▄▄▄▄▄▄▄█▄▄█▄██▄▄▄▄█▄▄███▄█

› Metro waiting on exp://192.168.0.x:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)

› Press a │ open Android
› Press w │ open web
```

## ⚡ TEMPORARY WORKAROUND (Jika tidak bisa downgrade segera)

Jika Anda tidak bisa downgrade Node sekarang, gunakan:

```powershell
# Stop semua node processes
Stop-Process -Name node -Force -ErrorAction SilentlyContinue

# Clear cache
Remove-Item -Path "$env:LOCALAPPDATA\Expo" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$env:TEMP\metro-*","$env:TEMP\haste-map-*" -Recurse -Force -ErrorAction SilentlyContinue

# Jalankan dengan workaround
$env:NODE_OPTIONS="--max-old-space-size=4096"
npx expo start --no-dev --minify
```

**CATATAN:** Workaround ini mungkin tidak stabil dan tidak semua fitur development akan berfungsi.

## 📊 Versi Yang Direkomendasikan

| Component | Version | Status |
|-----------|---------|--------|
| Node.js | v22.x LTS | ✅ Recommended |
| Node.js | v20.x LTS | ✅ Stable |
| Node.js | v24.x | ❌ Not Compatible |
| Expo | ~54.0.32 | ✅ Current |
| React Native | 0.81.5 | ✅ Current |

## 🔗 Referensi
- Node.js Downloads: https://nodejs.org/en/download
- nvm-windows: https://github.com/coreybutler/nvm-windows
- Expo SDK 54 Docs: https://docs.expo.dev/

---

**Status Aplikasi:** Semua kode sudah diperbaiki ✅  
**Yang Perlu Dilakukan:** Downgrade Node.js ke v22 atau v20 LTS
