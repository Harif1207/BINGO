import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, Lock, User as UserIcon, Truck, Leaf } from 'lucide-react-native';
import { Button, GlassCard, StatusBadge } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { UserRole } from '@/types';

/**
 * Login — Supabase Auth via useAuthStore.login.
 * Post-auth navigation is handled by root _layout RBAC.
 */
export default function LoginScreen() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const authError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });

  const validateForm = () => {
    let valid = true;
    const next = { email: '', password: '' };

    if (!email.trim()) {
      next.email = 'Email harus diisi';
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      next.email = 'Format email tidak valid';
      valid = false;
    }

    if (!password.trim()) {
      next.password = 'Password harus diisi';
      valid = false;
    } else if (password.length < 6) {
      next.password = 'Password minimal 6 karakter';
      valid = false;
    }

    setErrors(next);
    return valid;
  };

  const handleLogin = async () => {
    clearError();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      // Uses existing authStore (signInWithPassword under the hood).
      // Role routing is automatic via app/_layout.tsx.
      await login(email.trim(), password, selectedRole);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Login gagal. Coba lagi.';
      if (message.toLowerCase().includes('konfirmasi')) {
        Alert.alert('Konfirmasi Email', message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: '#001a0e' }}
      className="flex-1 bg-forest-bg"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1, backgroundColor: '#001a0e' }}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, backgroundColor: '#001a0e' }}
          keyboardShouldPersistTaps="handled"
          style={{ backgroundColor: '#001a0e' }}
          className="px-5"
        >
          <View className="items-center pt-14 pb-10">
            <View className="w-20 h-20 rounded-full items-center justify-center mb-5 bg-mint-subtle border border-mint/30">
              <Leaf size={36} color="#34D399" />
            </View>
            <Text className="text-white text-4xl font-bold tracking-tight">BinGo!</Text>
            <Text className="text-secondary-400 text-sm mt-2">
              Eco-Smart Waste · Palembang
            </Text>
          </View>

          <GlassCard padding="lg" className="mb-8">
            <Text className="text-white text-2xl font-semibold mb-1">Masuk</Text>
            <Text className="text-secondary-400 text-sm mb-6">
              Gunakan akun Supabase Anda
            </Text>

            <Text className="text-secondary-300 text-xs font-semibold uppercase tracking-widest mb-3">
              Masuk sebagai
            </Text>
            <View className="flex-row gap-3 mb-6">
              <TouchableOpacity
                className={`flex-1 py-4 rounded-xl border items-center ${
                  selectedRole === 'user'
                    ? 'bg-mint-subtle border-mint'
                    : 'bg-forest-surface/60 border-forest-border'
                }`}
                onPress={() => setSelectedRole('user')}
                activeOpacity={0.85}
              >
                <UserIcon
                  size={22}
                  color={selectedRole === 'user' ? '#34D399' : '#9CA3AF'}
                />
                <Text
                  className={`mt-2 font-semibold text-sm ${
                    selectedRole === 'user' ? 'text-mint-bright' : 'text-secondary-400'
                  }`}
                >
                  Warga
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className={`flex-1 py-4 rounded-xl border items-center ${
                  selectedRole === 'collector'
                    ? 'bg-mint-subtle border-mint'
                    : 'bg-forest-surface/60 border-forest-border'
                }`}
                onPress={() => setSelectedRole('collector')}
                activeOpacity={0.85}
              >
                <Truck
                  size={22}
                  color={selectedRole === 'collector' ? '#34D399' : '#9CA3AF'}
                />
                <Text
                  className={`mt-2 font-semibold text-sm ${
                    selectedRole === 'collector'
                      ? 'text-mint-bright'
                      : 'text-secondary-400'
                  }`}
                >
                  Petugas
                </Text>
              </TouchableOpacity>
            </View>

            <Text className="text-secondary-300 text-sm font-medium mb-2">Email</Text>
            <View
              className={`flex-row items-center rounded-xl px-4 py-3 mb-1 border bg-forest-surface ${
                errors.email ? 'border-danger' : 'border-forest-border'
              }`}
            >
              <Mail size={18} color="#9CA3AF" />
              <TextInput
                className="flex-1 ml-3 text-white text-base"
                placeholder="nama@email.com"
                placeholderTextColor="#6B7280"
                value={email}
                autoCapitalize="none"
                keyboardType="email-address"
                onChangeText={(t) => {
                  setEmail(t);
                  setErrors((p) => ({ ...p, email: '' }));
                  clearError();
                }}
              />
            </View>
            {!!errors.email && (
              <Text className="text-danger text-xs mb-3 ml-1">{errors.email}</Text>
            )}
            {!errors.email && <View className="mb-3" />}

            <Text className="text-secondary-300 text-sm font-medium mb-2">Password</Text>
            <View
              className={`flex-row items-center rounded-xl px-4 py-3 mb-1 border bg-forest-surface ${
                errors.password ? 'border-danger' : 'border-forest-border'
              }`}
            >
              <Lock size={18} color="#9CA3AF" />
              <TextInput
                className="flex-1 ml-3 text-white text-base"
                placeholder="Minimal 6 karakter"
                placeholderTextColor="#6B7280"
                value={password}
                secureTextEntry
                onChangeText={(t) => {
                  setPassword(t);
                  setErrors((p) => ({ ...p, password: '' }));
                  clearError();
                }}
              />
            </View>
            {!!errors.password && (
              <Text className="text-danger text-xs mb-3 ml-1">{errors.password}</Text>
            )}
            {!errors.password && <View className="mb-3" />}

            {!!authError && (
              <View className="mb-4">
                <StatusBadge label="Auth Error" variant="critical" className="mb-2" />
                <Text className="text-red-300 text-sm">{authError}</Text>
              </View>
            )}

            <Button
              title="Masuk"
              onPress={handleLogin}
              isLoading={isLoading}
              className="mb-4 bg-mint"
            />

            <View className="flex-row justify-center items-center">
              <Text className="text-secondary-400 text-sm">Belum punya akun? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                <Text className="text-mint-bright font-semibold text-sm">Daftar</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>

          <Text className="text-center text-secondary-500 text-xs pb-8">
            Supabase Auth · Eco-Professional
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
