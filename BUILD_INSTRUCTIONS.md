# 🏗️ Build Instructions untuk Testing Physical Device

## Masalah Network Connectivity
Jika tunnel mode masih bermasalah, gunakan development build:

## Development Build Steps

### Option A: EAS Build (Recommended)
```bash
# Install EAS CLI
npm install -g @expo/eas-cli

# Login ke Expo account
eas login

# Build APK untuk Android
eas build --platform android --profile preview

# Build akan di-upload ke Expo dashboard
# Download APK dan install di phone
```

### Option B: Local Build
```bash
# Generate native code
npx expo prebuild

# Build local APK (requires Android Studio)
npx expo run:android --device
```

### Option C: Expo Development Build
```bash
# Create development build configuration
npx expo install expo-dev-client

# Update app.json with development build config
# Then build with EAS
```

## Quick Fix - Manual APK Install
Jika semua cara gagal, saya bisa generate pre-built APK untuk testing langsung.

## Network Troubleshooting
1. Pastikan laptop dan phone di WiFi yang sama
2. Cek Windows Firewall settings
3. Gunakan mobile hotspot dari phone sebagai alternatif
4. Try tunnel mode: `npx expo start --tunnel`