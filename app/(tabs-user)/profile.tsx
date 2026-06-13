import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  triggerLightImpact,
  triggerSuccessNotification,
  triggerWarningNotification,
} from '@/utils/hapticsSafe';
import { Card, Button, UserSwitcher } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { useLanguageStore } from '@/stores/languageStore';
import { LANGUAGE_STRINGS } from '@/constants/languageStrings';
import { User, Mail, LogOut, Settings, Award, TrendingUp, Fingerprint, Shield, Users } from 'lucide-react-native';
import Constants from 'expo-constants';

// Conditional import for LocalAuthentication - avoid crashes in Expo Go
let LocalAuthentication: any = null;
const isExpoGo = Constants.appOwnership === 'expo';

if (!isExpoGo) {
  try {
    LocalAuthentication = require('expo-local-authentication');
  } catch (error) {
    console.log('LocalAuthentication not available:', error);
  }
}

export default function UserProfileScreen() {
  const router = useRouter();
  const { user, logout, isBiometricEnabled, setBiometricEnabled, activeSessions, getAllActiveSessions } = useAuthStore();
  const { language } = useLanguageStore();
  const t = LANGUAGE_STRINGS[language];
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);

  const activeUserCount = getAllActiveSessions().length;

  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async () => {
    if (isExpoGo || !LocalAuthentication) {
      setBiometricAvailable(false);
      return;
    }
    
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      setBiometricAvailable(hasHardware && isEnrolled);
    } catch (error) {
      console.log('Biometric check failed:', error);
      setBiometricAvailable(false);
    }
  };

  const handleBiometricToggle = async (value: boolean) => {
    await triggerLightImpact();

    if (isExpoGo || !LocalAuthentication) {
      Alert.alert('Not Available', 'Biometric authentication is not available in Expo Go. Please use a development build to test this feature.');
      return;
    }

    if (value) {
      // Enabling biometric - verify first
      try {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: t.biometricPrompt,
          fallbackLabel: 'Use Password',
        });

        if (result.success) {
          await setBiometricEnabled(true);
          await triggerSuccessNotification();
          Alert.alert(t.success, t.biometricSuccess);
        } else {
          Alert.alert('Gagal', t.biometricFailed);
        }
      } catch (error) {
        console.log('Biometric auth failed:', error);
        Alert.alert('Error', 'Biometric authentication failed');
      }
    } else {
      // Disabling biometric
      Alert.alert(
        t.biometricDisableTitle,
        t.biometricDisableMessage,
        [
          { text: t.cancel, style: 'cancel' },
          {
            text: t.disable,
            style: 'destructive',
            onPress: async () => {
              await setBiometricEnabled(false);
              await triggerWarningNotification();
            },
          },
        ]
      );
    }
  };

  const handleLogout = () => {
    Alert.alert(t.logout, t.logoutConfirm, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.logout,
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-secondary-50">
      <ScrollView className="flex-1">
        {/* Header */}
        <View className="bg-primary px-6 py-8 rounded-b-3xl mb-6">
          <View className="items-center">
            <View className="bg-white rounded-full p-6 mb-4">
              <User size={48} color="#10B981" />
            </View>
            <Text className="text-white text-2xl font-bold mb-1">
              {user?.name}
            </Text>
            <Text className="text-white/80 text-sm">{user?.email}</Text>
          </View>
        </View>

        <View className="px-6">
          {/* Stats */}
          <Card variant="elevated" className="mb-6">
            <Text className="text-secondary-900 text-lg font-bold mb-4">
              {LANGUAGE_STRINGS[useLanguageStore((s) => s.language)].stats}
            </Text>
            <View className="flex-row justify-between mb-3">
              <View className="flex-row items-center">
                <TrendingUp size={20} color="#10B981" />
                <Text className="ml-2 text-secondary-600">{LANGUAGE_STRINGS[useLanguageStore((s) => s.language)].totalRequests}</Text>
              </View>
              <Text className="text-secondary-900 font-semibold">0</Text>
            </View>
            <View className="flex-row justify-between mb-3">
              <View className="flex-row items-center">
                <Award size={20} color="#10B981" />
                <Text className="ml-2 text-secondary-600">{LANGUAGE_STRINGS[useLanguageStore((s) => s.language)].wasteCollected}</Text>
              </View>
              <Text className="text-secondary-900 font-semibold">0 kg</Text>
            </View>
          </Card>

          {/* Account Settings */}
          <Text className="text-secondary-900 text-lg font-bold mb-3">
            {LANGUAGE_STRINGS[useLanguageStore((s) => s.language)].accountSettings}
          </Text>

          {/* Biometric Toggle */}
          {biometricAvailable ? (
            <Card variant="elevated" className="mb-3">
              <View className="flex-row items-center py-3">
                <Fingerprint size={20} color="#10B981" />
                <View className="flex-1 ml-3">
                  <Text className="text-secondary-900 font-semibold">
                    {t.biometricLogin}
                  </Text>
                  <Text className="text-secondary-500 text-xs mt-0.5">
                    {t.fastLoginWith}
                  </Text>
                </View>
                <Switch
                  value={isBiometricEnabled}
                  onValueChange={handleBiometricToggle}
                  trackColor={{ false: '#D1D5DB', true: '#10B981' }}
                  thumbColor="white"
                />
              </View>
            </Card>
          ) : null}

          {/* User Switcher - Only show if multiple users are active */}
          {activeUserCount > 1 && (
            <Card variant="elevated" className="mb-3">
              <TouchableOpacity 
                className="flex-row items-center py-3"
                onPress={() => setShowUserSwitcher(true)}
              >
                <Users size={20} color="#10B981" />
                <View className="flex-1 ml-3">
                  <Text className="text-secondary-900 font-semibold">
                    Ganti User
                  </Text>
                  <Text className="text-secondary-500 text-xs mt-0.5">
                    {activeUserCount} user aktif saat ini
                  </Text>
                </View>
                <Text className="text-secondary-400">&rsaquo;</Text>
              </TouchableOpacity>
            </Card>
          )}

          <Card variant="elevated" className="mb-3">
            <TouchableOpacity 
              className="flex-row items-center py-3"
              onPress={() => router.push('/edit-profile')}
            >
              <User size={20} color="#6B7280" />
              <Text className="ml-3 text-secondary-900 flex-1">
                {LANGUAGE_STRINGS[useLanguageStore((s) => s.language)].editProfile}
              </Text>
              <Text className="text-secondary-400">&rsaquo;</Text>
            </TouchableOpacity>
          </Card>

          <Card variant="elevated" className="mb-3">
            <TouchableOpacity 
              className="flex-row items-center py-3"
              onPress={() => router.push('/settings')}
            >
              <Settings size={20} color="#6B7280" />
              <Text className="ml-3 text-secondary-900 flex-1">
                {LANGUAGE_STRINGS[useLanguageStore((s) => s.language)].settings}
              </Text>
              <Text className="text-secondary-400">&rsaquo;</Text>
            </TouchableOpacity>
          </Card>

          {/* Logout */}
          <Button
            title={LANGUAGE_STRINGS[useLanguageStore((s) => s.language)].logout}
            variant="danger"
            onPress={handleLogout}
            className="mt-6"
            icon={<LogOut size={20} color="white" />}
          />
        </View>
      </ScrollView>

      {/* User Switcher Modal */}
      <UserSwitcher
        visible={showUserSwitcher}
        onClose={() => setShowUserSwitcher(false)}
      />
    </SafeAreaView>
  );
}
