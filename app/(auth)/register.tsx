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
import {
  Mail,
  Lock,
  User as UserIcon,
  Truck,
  Leaf,
} from 'lucide-react-native';
import { Button, GlassCard, StatusBadge } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { UserRole } from '@/types';

export default function RegisterScreen() {
  const router = useRouter();
  const register = useAuthStore((state) => state.register);
  const logout = useAuthStore((state) => state.logout);
  const authError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    password: '',
  });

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
    if (!validateForm()) return;
    if (selectedRole !== 'user' && selectedRole !== 'collector') {
      Alert.alert('Role', 'Pilih Warga atau Petugas');
      return;
    }

    setIsLoading(true);
    try {
      await register(name.trim(), email.trim(), password, selectedRole);
      // Spec: after signup, go to login (fresh session via login screen)
      await logout();
      Alert.alert(
        'Registrasi berhasil',
        'Akun dibuat. Silakan masuk dengan email dan password Anda.',
        [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
      );
      router.replace('/(auth)/login');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Registrasi gagal';
      if (message.toLowerCase().includes('konfirmasi')) {
        Alert.alert('Konfirmasi Email', message, [
          { text: 'OK', onPress: () => router.replace('/(auth)/login') },
        ]);
      }
      // Other errors shown via authError / StatusBadge
    } finally {
      setIsLoading(false);
    }
  };

  const Field = ({
    label,
    error,
    icon,
    ...inputProps
  }: {
    label: string;
    error?: string;
    icon: React.ReactNode;
  } & React.ComponentProps<typeof TextInput>) => (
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
          <View className="items-center pt-10 pb-6">
            <View className="w-16 h-16 rounded-full items-center justify-center mb-4 bg-mint-subtle border border-mint/30">
              <Leaf size={28} color="#34D399" />
            </View>
            <Text className="text-white text-3xl font-bold">Buat Akun</Text>
            <Text className="text-secondary-400 text-sm mt-2 text-center">
              Bergabung dengan ekosistem BinGo! Palembang
            </Text>
          </View>

          <GlassCard padding="lg" className="mb-8">
            <Text className="text-secondary-300 text-xs font-semibold uppercase tracking-widest mb-3">
              Daftar sebagai
            </Text>
            <View className="flex-row gap-3 mb-5">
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

            <Field
              label="Nama Lengkap"
              error={errors.name}
              icon={<UserIcon size={18} color="#9CA3AF" />}
              placeholder="Nama Anda"
              value={name}
              onChangeText={(t) => {
                setName(t);
                setErrors((p) => ({ ...p, name: '' }));
                clearError();
              }}
            />

            <Field
              label="Email"
              error={errors.email}
              icon={<Mail size={18} color="#9CA3AF" />}
              placeholder="nama@email.com"
              value={email}
              autoCapitalize="none"
              keyboardType="email-address"
              onChangeText={(t) => {
                setEmail(t);
                setErrors((p) => ({ ...p, email: '' }));
                clearError();
              }}
            />

            <Field
              label="Password"
              error={errors.password}
              icon={<Lock size={18} color="#9CA3AF" />}
              placeholder="Minimal 6 karakter"
              value={password}
              secureTextEntry
              onChangeText={(t) => {
                setPassword(t);
                setErrors((p) => ({ ...p, password: '' }));
                clearError();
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
