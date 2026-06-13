import { create } from 'zustand';

type Language = 'en' | 'id' | 'zh';

interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  language: 'id',
  setLanguage: (lang) => set({ language: lang }),
}));
