# 🚀 Quick Start - Build APK

## Langkah Singkat Build APK (5 Menit)

### 1️⃣ Install EAS CLI
```powershell
npm install -g eas-cli
```

### 2️⃣ Login ke Expo
```powershell
eas login
```

Belum punya akun? Daftar di: https://expo.dev/signup

### 3️⃣ Build APK
```powershell
npm run build:apk
```

**ATAU gunakan script otomatis:**
```powershell
.\build-apk.ps1
```

### 4️⃣ Tunggu 10-20 Menit

EAS akan build di cloud. Anda akan dapat:
- ✅ Link download APK
- ✅ QR code untuk download
- ✅ Email notification

### 5️⃣ Download & Install

1. Buka link dari terminal atau email
2. Download APK ke HP Android
3. Install APK (enable "Unknown Sources" jika diminta)
4. Buka aplikasi BinGo!

---

## 📱 Hasil Akhir

APK yang dihasilkan:
- ✅ Bisa diinstall di HP Android manapun
- ✅ Tidak perlu Expo Go
- ✅ Standalone app dengan icon & splash screen
- ✅ Semua fitur native berfungsi (camera, location, notifications, dll)
- ✅ Bisa di-share ke user/client lain

---

## 🎯 Perintah Build

```powershell
# APK untuk testing & distribusi (RECOMMENDED)
npm run build:apk

# AAB untuk Google Play Store
npm run build:aab

# Development build (seperti Expo Go tapi custom)
npm run build:dev
```

---

## ❓ Troubleshooting

### "eas: command not found"
```powershell
npm install -g eas-cli
```

### "Not logged in"
```powershell
eas login
```

### "Build failed"
Pastikan:
- ✅ Koneksi internet stabil
- ✅ Sudah login (`eas whoami`)
- ✅ app.json & eas.json valid
- ✅ Dependencies terinstall (`npm install --legacy-peer-deps`)

---

## 📊 Build Status

Cek status build Anda di:
https://expo.dev/accounts/[your-username]/projects/bingo-app/builds

---

**Ready to build? Run:** `npm run build:apk` 🚀
