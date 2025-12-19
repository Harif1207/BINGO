# BinGo! - Aplikasi Manajemen Sampah Pintar Palembang 🗑️

![Version](https://img.shields.io/badge/version-2.0.0-green.svg)
![Expo SDK](https://img.shields.io/badge/Expo%20SDK-54-blue.svg)
![React Native](https://img.shields.io/badge/React%20Native-0.81.5-61dafb.svg)

**Created by Haikal Syarif**

Aplikasi mobile untuk sistem manajemen sampah pintar berbasis IoT di Kota Palembang. Menghubungkan warga dengan petugas pengambilan sampah melalui 30 tempat sampah pintar yang dilengkapi sensor real-time di lokasi strategis.

## 📍 Lokasi Real di Palembang (30 Titik)

### Pusat Kota & Landmark
- Jembatan Ampera
- Benteng Kuto Besak
- Museum Sultan Mahmud Badaruddin II
- Masjid Agung Palembang

### Mall & Shopping
- Palembang Trade Center (PTC)
- Palembang Icon
- Palembang Indah Mall
- Palembang Square

### Jakabaring Sport City
- Stadion Gelora Sriwijaya
- Jakabaring Aquatic Center
- Jakabaring Tennis Complex

### Pendidikan
- Universitas Sriwijaya
- Politeknik Negeri Sriwijaya
- UIN Raden Fatah

### Pasar, Perumahan, Wisata & Lainnya
- Pasar 16 Ilir, Cinde, Kuto
- Komplek Perumahan
- Pulau Kemaro, Kampung Kapitan
- Bandara SMB II, Terminal
- Kantor Pemerintahan

**Koordinat Pusat:** -2.9761, 104.7754

## ✨ Fitur Utama

### 👥 Dua Jenis Pengguna

#### Warga (Citizens)
- 🗺️ Peta interaktif tempat sampah pintar terdekat
- 📍 Monitoring status real-time
- 📞 Request penjemputan sampah
- 📊 Dashboard dampak lingkungan
- 🔔 Notifikasi

#### Petugas (Collectors)
- 📋 Dashboard tugas harian
- 🗺️ Rute optimal
- ✅ Update status tempat sampah
- 📈 Statistik pekerjaan
- 🎯 Prioritas otomatis

### 🤖 IoT Simulation
- Sensor fill level 0-100%
- Suhu 28-36°C (iklim Palembang)
- Battery monitoring
- Auto-alert > 90% penuh
- Update setiap 10 detik

### 🌐 API Service Proper
- RESTful API structure
- Error handling lengkap
- Authentication & authorization
- Endpoint bins, tasks, notifications

## 🛠️ Tech Stack

- **Expo SDK 54** + React Native 0.81.5 + React 19.1.0
- **Expo Router 6.0.15** - File-based routing
- **TypeScript 5.1.3** - Type safety
- **NativeWind 4.0.1** - TailwindCSS
- **Zustand 4.5.0** - State management
- **react-native-maps 1.20.1** - Google Maps

## 📱 Quick Start

```powershell
# Install dependencies
npm install --legacy-peer-deps

# Start development server
npm start

# Scan QR code dengan Expo Go
```

### Demo Credentials
```
Email: demo@bingo.com
Password: demo123
Role: Warga / Petugas
```

## 📂 Struktur Utama

```
c:\BinGo!\
├── app/                          # Screens
│   ├── (auth)/                   # Login, Register (ID)
│   ├── (tabs-user)/              # User module
│   ├── (tabs-collector)/         # Collector module
│   └── _layout.tsx               # IoT start
├── components/                   # UI components
│   ├── Button, Card, Input
│   └── MapViewWrapper (Palembang default)
├── services/
│   ├── api.ts                    # API proper
│   └── iotSimulation.ts          # IoT sensor
├── stores/                       # Zustand
│   ├── authStore, binStore, taskStore
├── constants/
│   └── palembangLocations.ts     # 30 lokasi
├── docs/
│   └── BAHASA_INDONESIA.md       # Glossary
└── package.json
```

## 🌡️ IoT Sensor Data

```typescript
{
  fillLevel: 0-100%,
  status: 'empty' | 'low' | 'medium' | 'high' | 'critical',
  temperature: 28-36°C,
  batteryLevel: 0-100%,
  capacity: 120L
}
```

Status:
- Empty (0-20%) → Hijau
- Low (20-40%) → Hijau muda
- Medium (40-70%) → Kuning
- High (70-90%) → Orange  
- Critical (90-100%) → Merah + Alert

## 🎨 Bahasa Indonesia

Seluruh UI menggunakan Bahasa Indonesia:
- Login → **Masuk**
- Register → **Daftar**
- Citizen → **Warga**
- Collector → **Petugas**
- Request Pickup → **Minta Penjemputan**

Lihat: `docs/BAHASA_INDONESIA.md`

## 🔄 API Endpoints

```typescript
// Auth
POST /api/auth/login
POST /api/auth/register

// Bins
GET    /api/bins
GET    /api/bins/:id
PUT    /api/bins/:id/status

// Tasks
GET    /api/tasks
POST   /api/tasks
PUT    /api/tasks/:id/status

// Notifications
GET    /api/notifications
```

## 🐛 Troubleshooting

```powershell
# Clear cache
npm start -- --clear

# Install missing deps
npm install expo-linking expo-constants --legacy-peer-deps

# Reset Metro
npx react-native start --reset-cache
```

## 📚 Documentation

- [BAHASA_INDONESIA.md](docs/BAHASA_INDONESIA.md) - Glossary lengkap
- [SETUP.md](docs/SETUP.md) - Setup guide
- [QUICK_REFERENCE.md](docs/QUICK_REFERENCE.md) - Quick reference

## 🎯 Roadmap

### ✅ Phase 1 (Current - v2.0.0)
- [x] 30 lokasi real Palembang
- [x] Bahasa Indonesia UI
- [x] API Service proper
- [x] IoT Simulation
- [x] Maps default Palembang

### 🔜 Phase 2
- [ ] Push notifications
- [ ] Offline mode
- [ ] Route optimization
- [ ] Photo upload
- [ ] Gamification

### 🚀 Phase 3
- [ ] Real IoT hardware integration
- [ ] Backend deployment
- [ ] Admin dashboard
- [ ] Multi-city support

## 📄 License

MIT License

## 👨‍💻 Developer

**Created by Haikal Syarif**

---

**BinGo! Palembang** - Manajemen Sampah Pintar untuk Kota yang Lebih Bersih 🌱
