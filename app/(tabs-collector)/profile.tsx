import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Card, Button, UserSwitcher, ConfirmModal } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { useTaskStore } from '@/stores/taskStore';
import { useThemeStore, getThemeColors } from '@/stores/themeStore';
import { useMultiUser } from '@/utils/useMultiUser';
import {
  User,
  LogOut,
  Settings,
  TrendingUp,
  Package,
  Users,
  Moon,
  Sun,
  Languages,
} from 'lucide-react-native';
import { useLanguageStore } from '@/stores/languageStore';

export default function CollectorProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const tasks = useTaskStore((state) => state.tasks);
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const c = getThemeColors(theme);
  const language = useLanguageStore((s) => s.language);
  const toggleLanguage = useLanguageStore((s) => s.toggleLanguage);
  const t = useLanguageStore((s) => s.t);
  const {
    showUserSwitcher,
    activeUserCount,
    hasMultipleUsers,
    openUserSwitcher,
    closeUserSwitcher,
  } = useMultiUser();

  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const completedTasks = tasks.filter((task) => task.status === 'completed');
  const totalWeight = completedTasks.reduce((sum, task) => {
    return sum + (task.pickupRequest?.estimatedWeight || 0);
  }, 0);

  const doLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setLogoutOpen(false);
      router.replace('/(auth)/login');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} className="flex-1">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 32 }}>
        <View
          className="px-5 pt-8 pb-8 rounded-b-3xl mb-6"
          style={{ backgroundColor: c.mint }}
        >
          <View className="items-center">
            <View
              className="rounded-full p-6 mb-4"
              style={{ backgroundColor: '#fff' }}
            >
              <User size={48} color={c.mint} />
            </View>
            <Text className="text-white text-2xl font-bold mb-1">{user?.name}</Text>
            <Text className="text-white/80 text-sm">{user?.email}</Text>
            <View className="bg-white/20 px-4 py-2 rounded-full mt-3 min-h-[40px] justify-center">
              <Text className="text-white font-semibold">Petugas</Text>
            </View>
          </View>
        </View>

        <View className="px-5">
          <Card variant="elevated" className="mb-6">
            <Text style={{ color: c.text }} className="text-lg font-bold mb-4">
              Performa
            </Text>
            <View className="flex-row justify-between mb-3 min-h-[44px] items-center">
              <View className="flex-row items-center">
                <Package size={20} color={c.mint} />
                <Text style={{ color: c.textMuted }} className="ml-2">
                  Tugas selesai
                </Text>
              </View>
              <Text style={{ color: c.text }} className="font-semibold">
                {completedTasks.length}
              </Text>
            </View>
            <View className="flex-row justify-between min-h-[44px] items-center">
              <View className="flex-row items-center">
                <TrendingUp size={20} color={c.mint} />
                <Text style={{ color: c.textMuted }} className="ml-2">
                  Total sampah
                </Text>
              </View>
              <Text style={{ color: c.text }} className="font-semibold">
                {totalWeight.toFixed(1)} kg
              </Text>
            </View>
          </Card>

          <Text style={{ color: c.text }} className="text-lg font-bold mb-3">
            Pengaturan
          </Text>

          <TouchableOpacity
            className="mb-3 p-4 rounded-2xl border flex-row items-center min-h-[56px]"
            style={{ backgroundColor: c.surface, borderColor: c.border }}
            onPress={toggleTheme}
          >
            {theme === 'dark' ? (
              <Sun size={20} color={c.mint} />
            ) : (
              <Moon size={20} color={c.mint} />
            )}
            <Text style={{ color: c.text }} className="ml-3 flex-1 font-semibold">
              {t('theme')}: {theme === 'dark' ? t('themeLight') : t('themeDark')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="mb-3 p-4 rounded-2xl border flex-row items-center min-h-[56px]"
            style={{ backgroundColor: c.surface, borderColor: c.border }}
            onPress={toggleLanguage}
          >
            <Languages size={20} color={c.mint} />
            <Text style={{ color: c.text }} className="ml-3 flex-1 font-semibold">
              {t('language')}: {language === 'id' ? 'Bahasa Indonesia' : 'English'}
            </Text>
          </TouchableOpacity>

          {hasMultipleUsers && (
            <TouchableOpacity
              className="mb-3 p-4 rounded-2xl border flex-row items-center min-h-[56px]"
              style={{ backgroundColor: c.surface, borderColor: c.border }}
              onPress={openUserSwitcher}
            >
              <Users size={20} color={c.mint} />
              <View className="flex-1 ml-3">
                <Text style={{ color: c.text }} className="font-semibold">
                  Ganti User
                </Text>
                <Text style={{ color: c.textMuted }} className="text-xs mt-0.5">
                  {activeUserCount} user aktif
                </Text>
              </View>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            className="mb-3 p-4 rounded-2xl border flex-row items-center min-h-[56px]"
            style={{ backgroundColor: c.surface, borderColor: c.border }}
            onPress={() => router.push('/edit-profile')}
          >
            <User size={20} color={c.textMuted} />
            <Text style={{ color: c.text }} className="ml-3 flex-1 font-semibold">
              Edit Profile
            </Text>
            <Text style={{ color: c.textMuted }}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="mb-3 p-4 rounded-2xl border flex-row items-center min-h-[56px]"
            style={{ backgroundColor: c.surface, borderColor: c.border }}
            onPress={() => router.push('/settings')}
          >
            <Settings size={20} color={c.textMuted} />
            <Text style={{ color: c.text }} className="ml-3 flex-1 font-semibold">
              Settings
            </Text>
            <Text style={{ color: c.textMuted }}>›</Text>
          </TouchableOpacity>

          <Button
            title={t('signOut')}
            variant="danger"
            onPress={() => setLogoutOpen(true)}
            className="mt-6 min-h-[48px]"
            icon={<LogOut size={20} color="white" />}
          />
        </View>
      </ScrollView>

      <ConfirmModal
        visible={logoutOpen}
        title={t('signOut')}
        message={t('logoutConfirm')}
        confirmLabel={t('signOut')}
        cancelLabel={t('cancel')}
        destructive
        loading={loggingOut}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={doLogout}
      />

      <UserSwitcher visible={showUserSwitcher} onClose={closeUserSwitcher} />
    </SafeAreaView>
  );
}
