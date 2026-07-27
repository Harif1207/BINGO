import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AppLanguage = 'id' | 'en';

const translations = {
  id: {
    iotMonitoring: 'Pemantauan IoT Real-time',
    requestPickup: 'Minta Penjemputan',
    slaOneHour: 'SLA 1 Jam',
    signOut: 'Keluar',
    getStarted: 'Masuk ke Sistem',
    profile: 'Profil',
    settings: 'Pengaturan',
    language: 'Bahasa',
    theme: 'Tema',
    themeDark: 'Gelap',
    themeLight: 'Terang',
    editProfile: 'Edit Profil',
    complaint: 'Pengaduan',
    account: 'Akun',
    name: 'Nama',
    email: 'Email',
    ecoPoints: 'Eco-Points',
    citizen: 'Warga',
    collector: 'Petugas',
    home: 'Beranda',
    bins: 'Tong',
    metrics: 'Metrik',
    dutyConsole: 'Konsol Tugas',
    activeOrders: 'Order Aktif',
    co2Saved: 'CO₂ Tersimpan',
    mapOptimized: 'Peta dioptimalkan untuk perangkat mobile',
    mapOpenNative: 'Buka di Android/iOS untuk marker tong live.',
    welcome: 'Selamat datang',
    logoutConfirm: 'Yakin ingin keluar dari akun?',
    cancel: 'Batal',
  },
  en: {
    iotMonitoring: 'Real-time IoT Monitoring',
    requestPickup: 'Request Pickup',
    slaOneHour: '1-Hour SLA',
    signOut: 'Sign Out',
    getStarted: 'Get Started',
    profile: 'Profile',
    settings: 'Settings',
    language: 'Language',
    theme: 'Theme',
    themeDark: 'Dark',
    themeLight: 'Light',
    editProfile: 'Edit Profile',
    complaint: 'Complaint',
    account: 'Account',
    name: 'Name',
    email: 'Email',
    ecoPoints: 'Eco-Points',
    citizen: 'Citizen',
    collector: 'Collector',
    home: 'Home',
    bins: 'Bins',
    metrics: 'Metrics',
    dutyConsole: 'Duty Console',
    activeOrders: 'Active Orders',
    co2Saved: 'CO₂ Saved',
    mapOptimized: 'Map optimized for mobile devices',
    mapOpenNative: 'Open on Android/iOS for live bin markers.',
    welcome: 'Welcome',
    logoutConfirm: 'Are you sure you want to sign out?',
    cancel: 'Cancel',
  },
} as const;

export type TranslationKey = keyof typeof translations.id;

interface LanguageState {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  toggleLanguage: () => void;
  t: (key: TranslationKey) => string;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      language: 'id',
      setLanguage: (language) => set({ language }),
      toggleLanguage: () =>
        set({ language: get().language === 'id' ? 'en' : 'id' }),
      t: (key) => translations[get().language][key] ?? key,
    }),
    {
      name: 'bingo-language',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ language: s.language }),
    }
  )
);

export function getTranslations(lang: AppLanguage) {
  return translations[lang];
}
