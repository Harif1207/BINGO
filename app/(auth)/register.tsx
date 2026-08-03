import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  TextInput,
  type TextInputProps,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, Lock, User as UserIcon, Leaf } from 'lucide-react-native';
import { Button, GlassCard, StatusBadge, NoticeBanner } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { useRequireOnboardingDone } from '@/lib/onboarding';

/** Stable outside the screen — defining inside remounts TextInput on every keystroke. */
function AuthField({
  label,
  error,
  icon,
  ...inputProps
}: {
  label: string;
  error?: string;
  icon: React.ReactNode;
} & TextInputProps) {
  return (
    <View className="mb-3">
      <Text className="text-secondary-300 text-sm font-medium mb-2">{label}</Text>
      <View
        className={`flex-row items-center rounded-xl px-4 py-3 border bg-forest-surface ${
          error ? 'border-danger' : 'border-forest-border'
        }`}
      >
        {icon}
        <TextInput
          className="flex-1 ml-3 text-white text-base"
          placeholderTextColor="#6B7280"
          {...inputProps}
        />
      </View>
      {!!error && <Text className="text-danger text-xs mt-1 ml-1">{error}</Text>}
    </View>
  );
}

/** Public signup always creates warga. Petugas/admin are provisioned separately. */
export default function RegisterScreen() {
  const onboardingReady = useRequireOnboardingDone();
  const router = useRouter();
  const register = useAuthStore((state) => state.register);
  const logout = useAuthStore((state) => state.logout);
  const authError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    password: '',
  });

  if (!onboardingReady) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#001a0e' }} />
    );
  }

  const validateForm = () => {
    let valid = true;
    const next = { name: '', email: '', password: '' };

    if (!name.trim()) {
      next.name = 'Nama lengkap harus diisi';
      valid = false;
    }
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

  const handleRegister = async () => {
    clearError();
    setNotice(null);
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      await logout();
      router.replace('/(auth)/login');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Registrasi gagal';
      setNotice(message);
      if (message.toLowerCase().includes('konfirmasi')) {
        clearError();
        router.replace('/(auth)/login');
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
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, backgroundColor: '#001a0e' }}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, backgroundColor: '#001a0e' }}
          keyboardShouldPersistTaps="handled"
          style={{ backgroundColor: '#001a0e' }}
          className="px-5"
        >
          <View className="items-center pt-10 pb-6">
            <View className="w-16 h-16 rounded-full items-center justify-center mb-4 bg-mint-subtle border border-mint/30">
              <Leaf size={28} color="#34D399" />
            </View>
            <Text className="text-white text-3xl font-bold">Buat Akun</Text>
            <Text className="text-secondary-400 text-sm mt-2 text-center">
              Daftar sebagai warga · role petugas/admin dari admin
            </Text>
          </View>

          <GlassCard padding="lg" className="mb-8">
            <NoticeBanner
              visible={!!notice}
              message={notice || ''}
              variant="error"
              onDismiss={() => setNotice(null)}
            />

            <AuthField
              label="Nama Lengkap"
              error={errors.name}
              icon={<UserIcon size={18} color="#9CA3AF" />}
              placeholder="Nama Anda"
              value={name}
              onChangeText={(t) => {
                setName(t);
                if (errors.name) setErrors((p) => ({ ...p, name: '' }));
              }}
            />

            <AuthField
              label="Email"
              error={errors.email}
              icon={<Mail size={18} color="#9CA3AF" />}
              placeholder="nama@email.com"
              value={email}
              autoCapitalize="none"
              keyboardType="email-address"
              onChangeText={(t) => {
                setEmail(t);
                if (errors.email) setErrors((p) => ({ ...p, email: '' }));
              }}
            />

            <AuthField
              label="Password"
              error={errors.password}
              icon={<Lock size={18} color="#9CA3AF" />}
              placeholder="Minimal 6 karakter"
              value={password}
              secureTextEntry
              onChangeText={(t) => {
                setPassword(t);
                if (errors.password) setErrors((p) => ({ ...p, password: '' }));
              }}
            />

            {!!authError && (
              <View className="mb-4">
                <StatusBadge label="Error" variant="critical" className="mb-2" />
                <Text className="text-red-300 text-sm">{authError}</Text>
              </View>
            )}

            <Button
              title="Daftar"
              onPress={handleRegister}
              isLoading={isLoading}
              className="mb-4 bg-mint"
            />

            <View className="flex-row justify-center items-center">
              <Text className="text-secondary-400 text-sm">Sudah punya akun? </Text>
              <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
                <Text className="text-mint-bright font-semibold text-sm">Masuk</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
