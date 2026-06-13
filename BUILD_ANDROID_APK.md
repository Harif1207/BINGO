# 📱 Panduan Build APK Android - BinGo! App

## 🎯 Cara Membuat APK yang Bisa Diinstall di Android

Ada 2 cara untuk membuat aplikasi Android tanpa Expo Go:

---

## ✅ CARA 1: Build APK Preview (RECOMMENDED - Paling Mudah)

APK Preview bisa langsung diinstall di HP Android manapun tanpa perlu Expo Go.

### Langkah-langkah:

#### 1. Install EAS CLI (Jika Belum)
```powershell
npm install -g eas-cli
```

#### 2. Login ke Expo Account
```powershell
eas login
```

Jika belum punya akun, daftar di: https://expo.dev/signup

#### 3. Setup EAS Build (Pertama Kali Saja)
```powershell
eas build:configure
```

#### 4. Build APK Preview
```powershell
eas build -p android --profile preview
```

**Proses:**
- ⏱️ Memakan waktu 10-20 menit (build di cloud Expo)
- 📦 Gratis untuk 30 build pertama per bulan
- 🔗 Setelah selesai, Anda akan dapat link download APK

#### 5. Download & Install APK
- Buka link yang diberikan
- Download APK ke HP Android Anda
- Install APK (izinkan "Install from Unknown Sources")
- Selesai! ✅

---

## ⚡ CARA 2: Build Local (Lebih Cepat, Tapi Perlu Android Studio)

Jika Anda punya Android Studio terinstall, bisa build local.

### Prasyarat:
- ✅ Android Studio terinstall
- ✅ Android SDK & Build Tools
- ✅ Java JDK 17 atau 21

### Langkah-langkah:

#### 1. Prebuild Project
```powershell
npx expo prebuild --platform android --clean
```

#### 2. Build APK Debug
```powershell
cd android
.\gradlew assembleDebug
```

#### 3. Lokasi APK
APK akan ada di:
```
android\app\build\outputs\apk\debug\app-debug.apk
```

#### 4. Install ke HP
- Transfer APK ke HP via USB/Email/WhatsApp
- Install di HP Android

---

## 🏗️ CARA 3: Development Build (Untuk Development)

Development Build seperti Expo Go tapi dengan native modules custom Anda.

### Build Development Client:
```powershell
eas build --profile development --platform android
```

### Install di HP, lalu jalankan:
```powershell
npm run dev
```

Scan QR code dengan Development Build app (bukan Expo Go).

---

## 📊 Perbandingan Cara

| Cara | Kecepatan | Kompleksitas | Best For |
|------|-----------|--------------|----------|
| **EAS Preview** | 10-20 menit | ⭐ Mudah | Testing & Distribusi |
| **Build Local** | 3-5 menit | ⭐⭐⭐ Susah | Development cepat |
| **Development** | 10-20 menit | ⭐⭐ Sedang | Development |

---

## 🎯 REKOMENDASI UNTUK ANDA

**Gunakan EAS Build - Preview:**

```powershell
# 1. Install EAS CLI
npm install -g eas-cli

# 2. Login
eas login

# 3. Build APK
eas build -p android --profile preview

# Tunggu 10-20 menit
# Download APK dari link yang diberikan
# Install di HP Android
```

---

## 🔧 Update eas.json untuk Production Build

Jika ingin build untuk production (Google Play Store), gunakan:

```powershell
eas build -p android --profile production
```

Ini akan membuat AAB (Android App Bundle) yang bisa diupload ke Play Store.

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

### "Project not configured"
```powershell
eas build:configure
```

### Build Error - Gradle/Dependencies
Pastikan package.json sudah benar dan jalankan:
```powershell
npm install --legacy-peer-deps
```

---

## 📱 Testing APK di HP

1. ✅ Download APK dari link EAS atau transfer dari PC
2. ✅ Buka Settings > Security > Enable "Install from Unknown Sources"
3. ✅ Buka file APK dan install
4. ✅ Buka aplikasi BinGo!
5. ✅ Login dan test semua fitur

---

## 🚀 Next Steps

Setelah APK terinstall:
- ✅ Tidak perlu Expo Go lagi
- ✅ Bisa distribute ke user/client
- ✅ Bisa update dengan build ulang
- ✅ Bisa upload ke Play Store (gunakan profile production)

---

**Status:** Ready to build! 🎉
**Rekomendasi:** Mulai dengan `eas build -p android --profile preview`
