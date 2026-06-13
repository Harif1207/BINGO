# Solusi Error Layar Biru Expo (Metro Connection Error)

## Masalah
Error dengan latar belakang biru saat scan barcode QR untuk menjalankan aplikasi di Android. Metro bundler tidak bisa diakses dari device Android.

## Penyebab
- Metro bundler tidak dapat diakses dari jaringan lokal
- Device Android dan PC tidak terhubung ke WiFi yang sama
- Firewall memblokir koneksi
- Cache Metro corrupt

## Solusi yang Telah Diterapkan

### 1. Update Metro Config
File `metro.config.js` telah diupdate dengan:
- CORS headers untuk mengizinkan akses cross-origin
- Konfigurasi network yang lebih baik
- Source extensions tambahan

### 2. Script Baru Ditambahkan

#### Cara Cepat (Recommended):
```powershell
.\start-android.ps1
```
Script ini akan otomatis:
- Menghentikan Metro bundler lama
- Membersihkan cache
- Menjalankan Expo dengan mode LAN

#### Alternatif Manual:
```bash
# Mode LAN (Lebih stabil untuk Android)
npm run dev:lan

# Mode Tunnel (Jika LAN tidak work)
npm run dev:tunnel

# Mode Normal dengan clear cache
npm run dev:clean
```

## Langkah-Langkah Troubleshooting

### Jika Masih Error:

1. **Pastikan HP dan Laptop di WiFi yang sama**
   - Cek nama WiFi di HP dan Laptop harus sama
   - Jangan gunakan Hotspot HP

2. **Nonaktifkan Firewall Sementara**
   ```powershell
   # Run as Administrator di PowerShell
   Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled False
   ```
   **PENTING**: Aktifkan kembali setelah testing!

3. **Gunakan Tunnel Mode** (Lebih lambat tapi lebih reliable)
   ```bash
   npm run dev:tunnel
   ```

4. **Full Clean & Restart**
   ```bash
   npm run full-clean
   ```

5. **Clear Cache Expo Go di HP**
   - Buka Expo Go app
   - Masuk ke Settings
   - Clear Cache

6. **Restart Semuanya**
   - Tutup Expo Go di HP
   - Jalankan `.\start-android.ps1`
   - Scan QR code lagi

## Mode Koneksi Expo

| Mode | Kecepatan | Stabilitas | Catatan |
|------|-----------|------------|---------|
| **LAN** | ⚡⚡⚡ Fast | ⭐⭐⭐ Stable | Recommended. Butuh WiFi sama |
| **Tunnel** | 🐌 Slow | ⭐⭐⭐⭐ Very Stable | Gunakan jika LAN gagal |
| **Default** | ⚡⚡ Normal | ⭐⭐ OK | Kadang tidak work di Android |

## Perintah Berguna

```bash
# Cek IP Address PC
ipconfig

# Cek port yang digunakan
netstat -ano | findstr :8081

# Kill semua Node.js
taskkill /F /IM node.exe
```

## Kesalahan Umum

❌ **HP menggunakan Data Seluler bukan WiFi**
✅ Pastikan WiFi aktif dan sama dengan Laptop

❌ **Firewall memblokir port 8081**
✅ Izinkan Node.js di Windows Firewall

❌ **Metro bundler crash**
✅ Jalankan `.\start-android.ps1` untuk restart bersih

❌ **IP Address berubah**
✅ Restart Metro, scan QR baru

## Tambahan untuk Developer

Jika masih gagal setelah semua cara di atas:
1. Uninstall Expo Go, install ulang
2. Update Expo CLI: `npm install -g expo-cli`
3. Restart Router WiFi
4. Gunakan USB Debugging (via `adb`)
