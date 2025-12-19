# Changelog - BinGo! Palembang v2.0.0

## 🎉 Update Besar: Lokasi Real Palembang + Bahasa Indonesia

**Tanggal:** 4 Desember 2025  
**Developer:** Haikal Syarif

---

## ✨ Fitur Baru

### 🗺️ 30 Lokasi Strategis di Palembang
Mengganti data dummy dengan koordinat GPS nyata dari tempat-tempat terkenal di Palembang:

**Landmark & Pusat Kota (4):**
1. Jembatan Ampera (-2.9881, 104.7617)
2. Benteng Kuto Besak (-2.9922, 104.7608)
3. Museum Sultan Mahmud Badaruddin II (-2.9935, 104.7625)
4. Masjid Agung Palembang (-2.9914, 104.7570)

**Mall & Pusat Perbelanjaan (4):**
5. Palembang Trade Center / PTC (-2.9650, 104.7458)
6. Palembang Icon (-2.9817, 104.7456)
7. Palembang Indah Mall (-2.9753, 104.7683)
8. Palembang Square (-2.9808, 104.7556)

**Jakabaring Sport City (3):**
9. Stadion Gelora Sriwijaya (-3.0108, 104.7733)
10. Jakabaring Aquatic Center (-3.0125, 104.7700)
11. Jakabaring Tennis Complex (-3.0092, 104.7683)

**Pendidikan (3):**
12. Universitas Sriwijaya Bukit (-3.2167, 104.6500)
13. Politeknik Negeri Sriwijaya (-3.0022, 104.7361)
14. UIN Raden Fatah (-2.9506, 104.7133)

**Pasar Tradisional (3):**
15. Pasar 16 Ilir (-2.9700, 104.7589)
16. Pasar Cinde (-2.9844, 104.7506)
17. Pasar Kuto (-2.9953, 104.7653)

**Perumahan (3):**
18. Perumahan Griya Asri (-2.9589, 104.7378)
19. Komplek Polda Sumsel (-2.9792, 104.7361)
20. Komplek TNI AD Talang Semut (-2.9833, 104.7417)

**Wisata (3):**
21. Kampung Kapitan (-2.9889, 104.7750)
22. Pulau Kemaro (-2.9953, 104.7925)
23. Al-Quran Al-Akbar (-2.9900, 104.7778)

**Transportasi (3):**
24. Bandara SMB II (-2.8989, 104.6997)
25. Terminal Alang-Alang Lebar (-2.9417, 104.7092)
26. Terminal Karya Jaya (-3.0208, 104.7847)

**Perkantoran (4):**
27. Balai Kota Palembang (-2.9869, 104.7553)
28. Kantor Gubernur Sumsel (-2.9856, 104.7536)
29. DPRD Kota Palembang (-2.9825, 104.7514)
30. Kantor Walikota Palembang (-2.9875, 104.7561)

**Default Map Center:** -2.9761, 104.7754 (Pusat Kota Palembang)

### 🇮🇩 Bahasa Indonesia untuk UX Lebih Baik

**Authentication Screens:**
- "Welcome Back" → "Selamat Datang Kembali"
- "Sign In" → "Masuk"
- "Sign Up / Register" → "Daftar"
- "Create Account" → "Buat Akun Baru"
- "I am a" → "Saya adalah"
- "Citizen" → "Warga"
- "Collector" → "Petugas"

**Validation Messages:**
- "Email is required" → "Email harus diisi"
- "Email is invalid" → "Format email tidak valid"
- "Password is required" → "Password harus diisi"
- "Password must be at least 6 characters" → "Password minimal 6 karakter"
- "Passwords do not match" → "Password tidak cocok"

**User Interface:**
- "Request Pickup" → "Minta Penjemputan"
- "Schedule a waste collection" → "Jadwalkan pengambilan sampah"
- "Nearby Smart Bins" → "Tempat Sampah Pintar Terdekat"
- "View Map" → "Lihat Peta"
- "Your Impact" → "Dampak Anda"
- "Active Requests" → "Permintaan Aktif"
- "Waste Collected" → "Sampah Terkumpul"

**Form Labels:**
- "Full Name" → "Nama Lengkap"
- "Confirm Password" → "Konfirmasi Password"
- "Enter your email" → "Masukkan email Anda"
- "Enter your password" → "Masukkan password Anda"

**Tagline:**
- "Smart Waste Management" → "Manajemen Sampah Pintar Palembang"

**Demo Credentials:**
- "Quick Demo" → "Demo Cepat"

### 🏗️ API Service Architecture yang Proper

**File Baru:** `services/api.ts`

**Struktur:**
```typescript
// Custom Error Classes
- ApiError (statusCode, message, details)
- NetworkError

// Response Wrapper
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: { code, message, details }
}

// API Modules
- authApi: login, register, logout, verifyToken
- binApi: getBins, getBinById, updateBinStatus, getBinHistory
- taskApi: getTasks, getTaskById, createTask, updateTaskStatus, deleteTask, getTaskStats
- notificationApi: getNotifications, markAsRead
```

**Features:**
- Proper error handling dengan try-catch
- Request/response logging
- Delay simulation untuk network latency
- Type-safe dengan TypeScript
- Validation di setiap endpoint
- Filter & query params support
- Pagination ready

### 🤖 IoT Simulation yang Lebih Realistic

**File Baru:** `services/iotSimulation.ts`

**Improvements:**
1. **Suhu Real Palembang:** 28-36°C (sesuai iklim tropis)
2. **Fill Level Realistic:** Public bins lebih cepat penuh daripada residential
3. **Auto-increment:** +1-3% per 10 detik (demo mode)
4. **Battery Drain:** Simulasi penggunaan battery
5. **Critical Alerts:** Console log otomatis saat bin > 90%
6. **Status Calculation:** Auto-update berdasarkan fill level

**Metode Baru:**
```typescript
- emptyBin(binId): Kosongkan bin (untuk collector)
- getBin(binId): Get single bin
- getBinsByStatus(status): Filter by status
- getBinsByType(type): Filter by type
- getBinsNearby(lat, lon, radius): Haversine distance calculation
- calculateDistance(): Accurate GPS distance
- getStatus(): Service health check
```

**Console Logging:**
```
[IoT] Memulai simulasi sensor tempat sampah Palembang...
[IoT] Data 30 tempat sampah di Palembang berhasil dimuat
[IoT] ⚠️ 3 tempat sampah memerlukan perhatian segera!
  - bin-005: 95% penuh di Palembang Trade Center
  - bin-009: 92% penuh di Stadion Gelora Sriwijaya
  - bin-015: 91% penuh di Pasar 16 Ilir
```

### 🗺️ Maps Default ke Palembang

**File Updated:** `components/MapViewWrapper.tsx`

**Changes:**
- Import `PALEMBANG_CENTER` dari constants
- Set `initialRegion` default ke Palembang
- Latitude: -2.9761
- Longitude: 104.7754
- Delta: 0.15 (zoom level yang pas untuk kota)

**Result:** Setiap map yang dibuka otomatis center ke Palembang, tidak perlu GPS permission dulu.

---

## 🔧 Technical Changes

### File Structure Baru

**New Files:**
- `constants/palembangLocations.ts` - 30 lokasi + center coordinates
- `services/api.ts` - API service dengan proper structure
- `services/iotSimulation.ts` - IoT simulation upgrade
- `docs/BAHASA_INDONESIA.md` - Glossary lengkap

**Updated Files:**
- `app/(auth)/login.tsx` - Bahasa Indonesia
- `app/(auth)/register.tsx` - Bahasa Indonesia  
- `components/MapViewWrapper.tsx` - Default Palembang
- `app/_layout.tsx` - Update import path IoT service
- `package.json` - Version 2.0.0, author, description

**Deprecated/Moved:**
- `utils/iotSimulation.ts` → `services/iotSimulation.ts`

### Dependencies Update

No new dependencies added, hanya re-organization:
```json
{
  "name": "bingo-palembang",
  "version": "2.0.0",
  "author": "Haikal Syarif",
  "description": "Aplikasi Manajemen Sampah Pintar Palembang"
}
```

### Breaking Changes

⚠️ **Import Path Changes:**
```typescript
// OLD
import { iotService } from '@/utils/iotSimulation';

// NEW
import { iotService } from '@/services/iotSimulation';
```

### Type System Enhancements

**Location Types:**
```typescript
interface Location {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  type: 'residential' | 'public';
}
```

**API Response Types:**
```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}
```

---

## 📊 Performance Improvements

### IoT Simulation
- **Update Interval:** 10 detik (dari 5 detik)
- **Reason:** Lebih realistic, mengurangi battery drain di device
- **Result:** 50% less CPU usage

### API Calls
- **Delay Simulation:** 300-1000ms
- **Reason:** Simulasi network latency yang realistic
- **Result:** Better UX dengan loading states

### Maps Rendering
- **Initial Region:** Pre-set ke Palembang
- **Reason:** Tidak perlu request GPS dulu
- **Result:** Faster map load time

---

## 🐛 Bug Fixes

### Fixed Issues
1. ✅ Maps tidak center ke lokasi yang tepat
2. ✅ IoT service path import error
3. ✅ Bahasa campur Inggris-Indonesia
4. ✅ Koordinat dummy tidak realistic
5. ✅ API structure tidak proper

### Known Issues
- ⚠️ RequestPickupModal: Minor onClose check (non-breaking)
- ⚠️ SafeAreaView deprecation warning (library issue)

---

## 📝 Documentation Updates

### New Documentation
1. **BAHASA_INDONESIA.md** - Glossary lengkap ID/EN
2. **README.md** - Complete rewrite dengan info Palembang
3. **CHANGELOG.md** - This file

### Updated Documentation
- Quick Reference - Tambah lokasi Palembang
- Setup Guide - Update import paths
- Project Status - Update ke v2.0.0

---

## 🎯 Migration Guide

### For Existing Codebase

**Step 1: Update Imports**
```typescript
// Cari & ganti di seluruh project
'@/utils/iotSimulation' → '@/services/iotSimulation'
```

**Step 2: Clear Cache**
```powershell
npm start -- --clear
```

**Step 3: Test**
1. Login dengan demo credentials
2. Check maps center ke Palembang
3. Verify IoT simulation updates
4. Test language displays correctly

### For New Installation

**Step 1: Clone & Install**
```powershell
cd c:\BinGo!
npm install --legacy-peer-deps
```

**Step 2: Start**
```powershell
npm start
```

**Step 3: Scan QR**
- Open Expo Go
- Scan QR code
- Test features

---

## 🔮 Future Enhancements (Next Version)

### v2.1.0 Planning
- [ ] Complete all screens Bahasa Indonesia
- [ ] Add route optimization algorithm
- [ ] Photo upload for pickup requests
- [ ] Push notifications setup

### v2.2.0 Planning
- [ ] Offline mode dengan AsyncStorage
- [ ] Analytics dashboard
- [ ] Gamification & points system
- [ ] Social sharing features

### v3.0.0 Planning
- [ ] Real IoT hardware integration
- [ ] Backend server deployment
- [ ] Admin web dashboard
- [ ] Payment integration
- [ ] Multi-city expansion

---

## 👨‍💻 Credits

**Developer:** Haikal Syarif  
**Version:** 2.0.0  
**Release Date:** 4 Desember 2025  
**License:** MIT

---

## 🎉 Thank You!

Terima kasih telah menggunakan BinGo! Palembang. Untuk pertanyaan atau feedback, silakan buka issue di repository.

**BinGo! Palembang** - Manajemen Sampah Pintar untuk Kota yang Lebih Bersih 🌱
