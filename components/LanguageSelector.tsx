import React, { useState } from 'react';
import { View, TouchableOpacity, Text, Alert } from 'react-native';
import { useLanguageStore } from '@/stores/languageStore';
import { LANGUAGE_STRINGS } from '@/constants/languageStrings';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'id', label: 'Indonesia' },
  { code: 'zh', label: 'China' },
];

export default function LanguageSelector() {
  const language = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);
  const [selected, setSelected] = useState(language);

  const handleConfirm = () => {
    setLanguage(selected);
    Alert.alert(LANGUAGE_STRINGS[selected].confirmLanguage, LANGUAGE_STRINGS[selected].selectLanguage + ' ' + LANGUAGES.find(l => l.code === selected)?.label);
  };

  return (
    <View style={{ alignItems: 'center', marginVertical: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 10 }}>
        {LANGUAGES.map((lang) => (
          <TouchableOpacity
            key={lang.code}
            onPress={() => setSelected(lang.code as any)}
            style={{
              padding: 8,
              marginHorizontal: 6,
              borderRadius: 8,
              backgroundColor: selected === lang.code ? '#10B981' : '#F3F4F6',
            }}
          >
            <Text style={{ color: selected === lang.code ? 'white' : '#374151', fontWeight: 'bold' }}>
              {lang.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity
        onPress={handleConfirm}
        style={{ backgroundColor: '#10B981', paddingHorizontal: 18, paddingVertical: 8, borderRadius: 8 }}
      >
        <Text style={{ color: 'white', fontWeight: 'bold' }}>{LANGUAGE_STRINGS[selected].confirmLanguage}</Text>
      </TouchableOpacity>
    </View>
  );
}
