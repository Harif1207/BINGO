import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AppTheme = 'dark' | 'light';

interface ThemeState {
  theme: AppTheme;
  toggleTheme: () => void;
  setTheme: (theme: AppTheme) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      toggleTheme: () =>
        set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'bingo-theme',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

/** Semantic colors for StyleSheet / non-NativeWind surfaces */
export function getThemeColors(theme: AppTheme) {
  if (theme === 'light') {
    return {
      bg: '#f8f9fa',
      surface: '#ffffff',
      card: '#f3f4f5',
      border: '#c1c8c1',
      text: '#191c1d',
      textMuted: '#414943',
      mint: '#2ECC71',
      mintSoft: 'rgba(46, 204, 113, 0.12)',
      danger: '#ba1a1a',
      desk: '#121417',
    };
  }
  return {
    bg: '#001f11',
    surface: '#0a3622',
    card: '#0a3622',
    border: '#185235',
    text: '#FFFFFF',
    textMuted: '#75a085',
    mint: '#2ECC71',
    mintSoft: 'rgba(46, 204, 113, 0.15)',
    danger: '#ba1a1a',
    desk: '#121417',
  };
}
