import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useLanguageStore } from '@/stores/languageStore';
import { Card, Button } from '@/components';
import { ArrowLeft, Globe, Check } from 'lucide-react-native';
import { triggerLightImpact, triggerSuccessNotification } from '@/utils/hapticsSafe';

export default function SettingsScreen() {
  const router = useRouter();
  const { language, setLanguage } = useLanguageStore();

  const languages = [
    { code: 'id', name: 'Bahasa Indonesia', flag: '🇮🇩' },
    { code: 'en', name: 'English', flag: '🇬🇧' },
  ];

  const handleSelectLanguage = async (langCode: 'id' | 'en') => {
    await triggerLightImpact();
    setLanguage(langCode);
    await triggerSuccessNotification();
    
    Alert.alert(
      'Berhasil',
      langCode === 'id' 
        ? 'Bahasa telah diubah ke Bahasa Indonesia' 
        : 'Language changed to English',
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-secondary-50">
      <ScrollView className="flex-1">
        {/* Header */}
        <View className="bg-primary px-6 py-6 flex-row items-center">
          <TouchableOpacity
            onPress={() => router.back()}
            className="mr-3"
          >
            <ArrowLeft size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-bold">Pengaturan</Text>
        </View>

        <View className="px-6 py-6">
          {/* Language Settings */}
          <Card variant="elevated">
            <View className="flex-row items-center mb-4">
              <Globe size={20} color="#10B981" />
              <Text className="ml-2 text-secondary-900 text-lg font-bold">
                Pilih Bahasa
              </Text>
            </View>

            <Text className="text-secondary-600 text-sm mb-4">
              Pilih bahasa yang Anda inginkan untuk tampilan aplikasi
            </Text>

            {languages.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                onPress={() => handleSelectLanguage(lang.code as 'id' | 'en')}
                className={`flex-row items-center justify-between p-4 mb-3 rounded-xl border-2 ${
                  language === lang.code
                    ? 'bg-primary-50 border-primary'
                    : 'bg-secondary-50 border-secondary-200'
                }`}
              >
                <View className="flex-row items-center flex-1">
                  <Text className="text-2xl mr-3">{lang.flag}</Text>
                  <View>
                    <Text
                      className={`font-semibold ${
                        language === lang.code
                          ? 'text-primary'
                          : 'text-secondary-900'
                      }`}
                    >
                      {lang.name}
                    </Text>
                    {language === lang.code && (
                      <Text className="text-primary text-xs mt-1">
                        Bahasa aktif saat ini
                      </Text>
                    )}
                  </View>
                </View>
                {language === lang.code && (
                  <View className="bg-primary p-2 rounded-full">
                    <Check size={16} color="white" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </Card>

          {/* App Info */}
          <Card variant="outlined" className="mt-6">
            <Text className="text-secondary-600 text-sm text-center mb-2">
              BinGo! Palembang
            </Text>
            <Text className="text-secondary-500 text-xs text-center">
              Versi 2.0.0
            </Text>
            <Text className="text-secondary-500 text-xs text-center mt-1">
              © 2026 Haikal Syarif
            </Text>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
