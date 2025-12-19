import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, Lock, User as UserIcon, Trash2 } from 'lucide-react-native';
import { Button, Input } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { UserRole } from '@/types';

export default function LoginScreen() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });

  const validateForm = () => {
    let valid = true;
    const newErrors = { email: '', password: '' };

    if (!email.trim()) {
      newErrors.email = 'Email harus diisi';
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Format email tidak valid';
      valid = false;
    }

    if (!password.trim()) {
      newErrors.password = 'Password harus diisi';
      valid = false;
    } else if (password.length < 6) {
      newErrors.password = 'Password minimal 6 karakter';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await login(email, password, selectedRole);
      
      // Navigate based on role
      if (selectedRole === 'collector') {
        router.replace('/(tabs-collector)/dashboard');
      } else {
        router.replace('/(tabs-user)/home');
      }
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-primary">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Section */}
          <View className="items-center pt-12 pb-8">
            <View className="bg-white rounded-full p-6 mb-4">
              <Trash2 size={48} color="#10B981" />
            </View>
            <Text className="text-white text-4xl font-bold mb-2">BinGo!</Text>
            <Text className="text-white/80 text-base">
              Manajemen Sampah Pintar Palembang
            </Text>
            <Text className="text-white/60 text-xs mt-2">
              Created by Haikal Syarif
            </Text>
          </View>

          {/* Form Section */}
          <View className="flex-1 bg-white rounded-t-3xl px-6 pt-8">
            <Text className="text-secondary-900 text-2xl font-bold mb-2">
              Selamat Datang Kembali
            </Text>
            <Text className="text-secondary-600 text-base mb-8">
              Masuk untuk melanjutkan
            </Text>

            {/* Role Selection */}
            <View className="mb-6">
              <Text className="text-secondary-700 font-medium mb-3 text-sm">
                Saya adalah
              </Text>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  className={`flex-1 py-4 px-4 rounded-xl border-2 ${
                    selectedRole === 'user'
                      ? 'bg-primary-50 border-primary'
                      : 'bg-white border-secondary-200'
                  }`}
                  onPress={() => setSelectedRole('user')}
                >
                  <View className="items-center">
                    <UserIcon
                      size={24}
                      color={selectedRole === 'user' ? '#10B981' : '#6B7280'}
                    />
                    <Text
                      className={`mt-2 font-semibold ${
                        selectedRole === 'user'
                          ? 'text-primary'
                          : 'text-secondary-600'
                      }`}
                    >
                      Warga
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  className={`flex-1 py-4 px-4 rounded-xl border-2 ${
                    selectedRole === 'collector'
                      ? 'bg-primary-50 border-primary'
                      : 'bg-white border-secondary-200'
                  }`}
                  onPress={() => setSelectedRole('collector')}
                >
                  <View className="items-center">
                    <Trash2
                      size={24}
                      color={selectedRole === 'collector' ? '#10B981' : '#6B7280'}
                    />
                    <Text
                      className={`mt-2 font-semibold ${
                        selectedRole === 'collector'
                          ? 'text-primary'
                          : 'text-secondary-600'
                      }`}
                    >
                      Petugas
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            {/* Email Input */}
            <Input
              label="Email"
              placeholder="Masukkan email Anda"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setErrors((prev) => ({ ...prev, email: '' }));
              }}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon={<Mail size={20} color="#6B7280" />}
            />

            {/* Password Input */}
            <Input
              label="Password"
              placeholder="Masukkan password Anda"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setErrors((prev) => ({ ...prev, password: '' }));
              }}
              error={errors.password}
              secureTextEntry
              leftIcon={<Lock size={20} color="#6B7280" />}
            />

            {/* Login Button */}
            <Button
              title="Masuk"
              onPress={handleLogin}
              isLoading={isLoading}
              className="mb-4"
            />

            {/* Register Link */}
            <View className="flex-row justify-center items-center">
              <Text className="text-secondary-600 text-sm">
                Belum punya akun?{' '}
              </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                <Text className="text-primary font-semibold text-sm">
                  Daftar
                </Text>
              </TouchableOpacity>
            </View>

            {/* Demo Credentials */}
            <View className="mt-8 p-4 bg-secondary-50 rounded-xl">
              <Text className="text-secondary-700 text-xs font-medium mb-2">
                Demo Cepat:
              </Text>
              <Text className="text-secondary-600 text-xs">
                Email: demo@bingo.com
              </Text>
              <Text className="text-secondary-600 text-xs">
                Password: demo123
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
