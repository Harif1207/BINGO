# Panduan Setup Supabase untuk BinGo! Palembang

Panduan langkah demi langkah untuk menghubungkan aplikasi BinGo! ke Supabase sebagai database & autentikasi.

---

## Ringkasan Arsitektur

```
┌─────────────────┐         ┌──────────────────────────────┐
│  App BinGo!     │  HTTPS  │         Supabase             │
│  (Expo/RN)      │◄───────►│  ┌──────────┐ ┌───────────┐  │
│                 │         │  │   Auth   │ │ PostgreSQL│  │
│  lib/supabase   │         │  └──────────┘ └───────────┘  │
│  stores/        │         │  ┌──────────┐ ┌───────────┐  │
│  services/      │         │  │ Realtime │ │  Storage  │  │
└─────────────────┘         │  └──────────┘ └───────────┘  │
                            └──────────────────────────────┘
```

**Yang disimpan di Supabase:**
| Tabel | Fungsi |
|-------|--------|
| `profiles` | Data warga & petugas (terhubung ke Auth) |
| `smart_bins` | 30 tempat sampah pintar Palembang |
| `pickup_requests` | Permintaan jemput sampah dari warga |
| `tasks` | Tugas petugas (pickup + alert bin penuh) |

---

## Langkah 1 — Buat Project Supabase

1. Buka [https://supabase.com](https://supabase.com) dan login / daftar
2. Klik **New Project**
3. Isi:
   - **Name:** `bingo-palembang`
   - **Database Password:** buat password kuat (simpan!)
   - **Region:** pilih **Southeast Asia (Singapore)** — terdekat ke Indonesia
4. Klik **Create new project** (tunggu ~2 menit)

---

## Langkah 2 — Jalankan SQL Schema

1. Di Supabase Dashboard, buka **SQL Editor**
2. Klik **New query**
3. Copy seluruh isi file:

   `supabase/migrations/001_initial_schema.sql`

4. Klik **Run** (harus muncul "Success")
5. Buat query baru, copy isi:

   `supabase/seed.sql`

6. Klik **Run** lagi (30 bin Palembang terisi)

**Verifikasi:** buka **Table Editor** → harus ada tabel `profiles`, `smart_bins`, `pickup_requests`, `tasks`

---

## Langkah 3 — Ambil API Keys

1. Buka **Project Settings** (ikon gear) → **API**
2. Catat dua nilai ini:

| Key | Lokasi | Dipakai di |
|-----|--------|------------|
| **Project URL** | `https://xxxxx.supabase.co` | `EXPO_PUBLIC_SUPABASE_URL` |
| **anon public** | `eyJhbGci...` | `EXPO_PUBLIC_SUPABASE_ANON_KEY` |

> **Penting:** Hanya pakai key `anon public`. Jangan masukkan `service_role` ke aplikasi mobile.

---

## Langkah 4 — Konfigurasi di Project Lokal

Di folder project BinGo!, buat file `.env`:

```bash
cp .env.example .env
```

Edit `.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Restart Expo setelah mengubah `.env`:

```bash
npm start -- --clear
```

---

## Langkah 5 — Email confirmation (link verifikasi)

Supabase Auth mengirim **link konfirmasi email** (bukan OTP angka), kecuali Anda aktifkan Email OTP di Auth settings.

**Agar warga bisa daftar + terima link verifikasi:**
1. Dashboard → **Authentication** → **Providers** → **Email** → biarkan **Confirm email** ON
2. **Authentication** → **URL Configuration**:
   - Site URL: `http://localhost:8081` (dev) atau URL production
   - Redirect URLs: tambahkan `http://localhost:8081/**` dan deep link Expo jika ada
3. Cek folder spam; di plan free, email bisa delay beberapa menit
4. Setelah klik link di email → kembali ke app → **Masuk**

**Dev cepat (tanpa email):** matikan Confirm email — langsung bisa login setelah register.

---

## Akun petugas & admin (hanya via database)

Warga daftar dari app. **Petugas/admin TIDAK bisa self-register** — dibuat di DB:

1. Jalankan berurutan: `004a` → `004b` → `005` (lihat file di `supabase/migrations/`)
2. **Wajib** jalankan juga `006_fix_profiles_rls_recursion.sql`  
   (tanpa ini, SELECT `profiles` error *infinite recursion* → app fallback role warga)
3. Lalu seed staff:
   - SQL: `supabase/seed_staff.sql`, atau
   - CLI: `node scripts/seed-staff.mjs`

| Email | Password | Role |
|-------|----------|------|
| admin@bingo.palembang | BingoAdmin2026! | admin |
| petugas1@bingo.palembang | BingoPetugas2026! | collector |
| petugas2@bingo.palembang | BingoPetugas2026! | collector |

Setelah login admin/petugas: **logout penuh** lalu masuk lagi agar sesi JWT membaca role baru.

---

## Langkah 6 — Test Login & Register

1. Jalankan app: `npm start`
2. **Daftar** akun warga (hanya warga)
3. Konfirmasi email (jika Confirm email ON), lalu login
4. Login petugas/admin dengan akun seed di atas
   - **Table Editor** → `profiles` → profil otomatis terbuat

---

## Langkah 7 — Cek Data Bin di Database

Di **Table Editor** → `smart_bins`, Anda harus melihat 30 baris:

| id | name | fill_level |
|----|------|------------|
| bin-001 | Jembatan Ampera | 45 |
| bin-016 | Pasar Cinde | 92 |
| ... | ... | ... |

---

## File yang Sudah Disiapkan di Project

```
BINGO/
├── lib/
│   └── supabase.ts          ← Client Supabase
├── types/
│   └── database.ts          ← TypeScript types untuk tabel
├── stores/
│   └── authStore.ts         ← Login/register pakai Supabase Auth
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   └── seed.sql
├── .env.example
└── docs/
    └── SUPABASE_SETUP.md    ← File ini
```

---

## Diagram Relasi Database

```mermaid
erDiagram
    auth_users ||--|| profiles : "1:1"
    profiles ||--o{ pickup_requests : "warga membuat"
    profiles ||--o{ pickup_requests : "petugas ditugaskan"
    pickup_requests ||--o| tasks : "menjadi"
    smart_bins ||--o| tasks : "memicu alert"

    profiles {
        uuid id PK
        text name
        text email
        enum role
    }

    smart_bins {
        text id PK
        text name
        float latitude
        float longitude
        int fill_level
    }

    pickup_requests {
        uuid id PK
        uuid user_id FK
        enum waste_type
        enum status
    }

    tasks {
        uuid id PK
        enum type
        uuid pickup_request_id FK
        text smart_bin_id FK
        enum status
    }
```

---

## Langkah Berikutnya (Fase 2)

Setelah auth berjalan, integrasikan modul lain:

### A. Load bin dari Supabase (ganti IoT mock)

```typescript
// Contoh di binStore atau service baru
const { data } = await supabase.from('smart_bins').select('*');
```

### B. Realtime update fill level

```typescript
supabase
  .channel('bins')
  .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'smart_bins' }, (payload) => {
    // update binStore
  })
  .subscribe();
```

### C. Simpan pickup request ke database

```typescript
await supabase.from('pickup_requests').insert({
  user_id: user.id,
  user_name: user.name,
  latitude, longitude, address,
  waste_type: 'organic',
  estimated_weight: 5,
});
```

### D. Upload foto ke Supabase Storage

1. Dashboard → **Storage** → buat bucket `pickup-photos`
2. Set policy: user authenticated bisa upload
3. Upload file → dapat `photo_url` → simpan ke `pickup_requests`

---

## Troubleshooting

| Masalah | Solusi |
|---------|--------|
| `Supabase belum dikonfigurasi` | Pastikan `.env` ada & restart Expo dengan `--clear` |
| `Invalid login credentials` | Cek email/password, atau konfirmasi email dulu |
| `Profil pengguna tidak ditemukan` | Trigger `handle_new_user` belum jalan — ulangi migration |
| Login admin/petugas tapi UI warga | Jalankan `006_fix_profiles_rls_recursion.sql`, lalu logout & login ulang |
| `Akun ini bukan akun petugas` | Role saat daftar beda dengan role saat login |
| RLS error / permission denied | Pastikan user sudah login (`auth.uid()` tidak null) |
| Realtime tidak update | Cek tabel sudah ditambahkan ke publication (ada di migration) |

---

## Keamanan (Row Level Security)

RLS sudah aktif di migration:

- **Warga** hanya bisa lihat & buat pickup request milik sendiri
- **Petugas** bisa lihat semua request, task, dan update bin
- **Semua user login** bisa baca data `smart_bins`

Jangan disable RLS di production.

---

## Referensi

- [Supabase Docs](https://supabase.com/docs)
- [Supabase + React Native](https://supabase.com/docs/guides/getting-started/tutorials/with-expo-react-native)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)

---

**Selamat!** Setelah langkah 1–6 selesai, autentikasi BinGo! sudah terhubung ke Supabase. Lanjut ke Fase 2 untuk sinkronkan bins, tasks, dan pickup requests.
