# 🚀 BinGo Development Scripts

## Quick Start Scripts

Beberapa script telah dibuat untuk mempermudah development:

### 1. **Start Development (Recommended)**
```powershell
.\start-dev.ps1
```
atau
```bash
npm run dev
```
- ✅ Kill proses Node.js lama
- ✅ Clear Metro cache
- ✅ Start Expo dengan cache bersih

### 2. **Quick Restart Metro**
```powershell
.\restart-metro.ps1
```
atau
```bash
npm run restart
```
- ⚡ Restart cepat tanpa clear cache
- 🎯 Berguna saat edit code dan perlu reload

### 3. **Full Clean Rebuild**
```powershell
.\clean-rebuild.ps1
```
atau
```bash
npm run full-clean
```
- 🧼 Pembersihan menyeluruh
- 🗑️ Hapus semua cache (Metro, Babel, Expo)
- 🔄 Reset cache penuh
- ⚠️ Gunakan saat ada masalah persistent

### 4. **NPM Scripts Available**

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo normal |
| `npm run dev` | Start dengan clear cache |
| `npm run dev:clean` | Start dengan full reset cache |
| `npm run android` | Start untuk Android |
| `npm run ios` | Start untuk iOS |
| `npm run web` | Start untuk Web |
| `npm run restart` | Kill & restart Metro |
| `npm run full-clean` | Pembersihan menyeluruh |

## 🎯 Workflow Recommended

### Development Normal:
```powershell
.\start-dev.ps1
# atau
npm run dev
```

### Ketika Error Syntax/Cache:
```powershell
# 1. Quick restart dulu
.\restart-metro.ps1

# 2. Jika masih error, full clean
.\clean-rebuild.ps1
```

### Setelah Pull Code Baru:
```powershell
npm install
.\clean-rebuild.ps1
```

## 📱 Reload App di Expo Go

Setelah Metro bundler running:

1. **Shake device** di HP
2. Tap **"Reload"**
3. Atau press **`r`** di terminal Metro

## 🔧 Troubleshooting

### Metro stuck/freeze:
```powershell
taskkill /F /IM node.exe
.\start-dev.ps1
```

### Syntax error persistent:
```powershell
.\clean-rebuild.ps1
```

### Cache issues:
```powershell
# Manual clear
Remove-Item -Path ".\.metro" -Recurse -Force
Remove-Item -Path ".\.babel-cache" -Recurse -Force
npx expo start --clear --reset-cache
```

## ⚙️ Execution Policy (Jika Script Tidak Bisa Dijalankan)

Jika mendapat error "execution policy", jalankan di PowerShell sebagai Admin:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Atau jalankan script dengan bypass:
```powershell
powershell -ExecutionPolicy Bypass -File .\start-dev.ps1
```

---

**Happy Coding! 🎉**
