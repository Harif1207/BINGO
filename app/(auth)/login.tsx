import React, { useState } from 'react';
import { useLanguageStore } from '@/stores/languageStore';
import { LANGUAGE_STRINGS } from '@/constants/languageStrings';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, Lock, User as UserIcon, Trash2 } from 'lucide-react-native';
import { Button, Input } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { UserRole } from '@/types';

export default function LoginScreen() {
  const lang = useLanguageStore((s) => s.language) || 'en';
  const STR = LANGUAGE_STRINGS[lang] || LANGUAGE_STRINGS['en'];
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
      newErrors.email = STR.email + ' ' + (lang === 'id' ? 'harus diisi' : lang === 'ja' ? 'は必須です' : 'is required');
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = lang === 'id' ? 'Format email tidak valid' : lang === 'ja' ? 'メール形式が正しくありません' : 'Invalid email format';
      valid = false;
    }

    if (!password.trim()) {
      newErrors.password = STR.password + ' ' + (lang === 'id' ? 'harus diisi' : lang === 'ja' ? 'は必須です' : 'is required');
      valid = false;
    } else if (password.length < 6) {
      newErrors.password = lang === 'id' ? 'Password minimal 6 karakter' : lang === 'ja' ? 'パスワードは6文字以上です' : 'Password must be at least 6 characters';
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
      if (selectedRole === 'admin') {
        router.replace('/admin/dashboard');
      } else if (selectedRole === 'collector') {
        router.replace('/(tabs-collector)/dashboard');
      } else {
        router.replace('/(tabs-user)/home');
      }
    } catch (error: any) {
      let message = STR.error + ': ' + (error?.message || 'Login gagal');
      Alert.alert(STR.error, message);
      setErrors((prev) => ({ ...prev, password: message }));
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
              Smart Waste Management
            </Text>
            <Text className="text-white/60 text-xs mt-2">
              Created by Haikal Syarif
            </Text>
          </View>

          {/* Form Section */}
          <View className="flex-1 bg-white rounded-t-3xl px-6 pt-8">
            <Text className="text-secondary-900 text-2xl font-bold mb-2">
              {STR.login}
            </Text>
            <Text className="text-secondary-600 text-base mb-8">
              {lang === 'id' ? 'Masuk untuk melanjutkan' : lang === 'ja' ? '続行するにはログインしてください' : 'Login to continue'}
            </Text>


                    <TouchableOpacity
                      className={`flex-1 py-4 px-4 rounded-xl border-2 ${
                        selectedRole === 'admin'
                          ? 'bg-primary-50 border-primary'
                          : 'bg-white border-secondary-200'
                      }`}
                      onPress={() => setSelectedRole('admin')}
                    >
                      <View className="items-center">
                        <UserIcon
                          size={24}
                          color={selectedRole === 'admin' ? '#10B981' : '#6B7280'}
                        />
                        <Text
                          className={`mt-2 font-semibold ${
                            selectedRole === 'admin'
                              ? 'text-primary'
                              : 'text-secondary-600'
                          }`}
                        >
                          {lang === 'id' ? 'Admin' : lang === 'ja' ? '管理者' : 'Admin'}
                        </Text>
                      </View>
                    </TouchableOpacity>
            {/* Role Selection */}
            <View className="mb-6">
              <Text className="text-secondary-700 font-medium mb-3 text-sm">
                {lang === 'id' ? 'Saya adalah' : lang === 'ja' ? '私は' : 'I am'}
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
                      {lang === 'id' ? 'Warga' : lang === 'ja' ? '市民' : 'User'}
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
                      {lang === 'id' ? 'Petugas' : lang === 'ja' ? '収集員' : 'Collector'}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            {/* Email Input */}
            <Input
              label={STR.email}
              placeholder={lang === 'id' ? 'Masukkan email Anda' : lang === 'ja' ? 'メールアドレスを入力' : 'Enter your email'}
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
              label={STR.password}
              placeholder={lang === 'id' ? 'Masukkan password Anda' : lang === 'ja' ? 'パスワードを入力' : 'Enter your password'}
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
              title={STR.login}
              onPress={handleLogin}
              isLoading={isLoading}
              className="mb-4"
            />

            {/* Forgot Password Link */}
            <View className="flex-row justify-center items-center mb-2">
              <TouchableOpacity onPress={() => router.push('/auth/forgot-password')}>
                <Text className="text-primary font-semibold text-sm">
                  {lang === 'id' ? 'Lupa Password?' : lang === 'ja' ? 'パスワードを忘れましたか？' : 'Forgot Password?'}
                </Text>
              </TouchableOpacity>
            </View>
            {/* Register Link */}
            <View className="flex-row justify-center items-center">
              <Text className="text-secondary-600 text-sm">
                {lang === 'id' ? 'Belum punya akun?' : lang === 'ja' ? 'アカウントをお持ちでないですか？' : "Don't have an account?"} 
              </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                <Text className="text-primary font-semibold text-sm">
                  {STR.register}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Demo Credentials */}
            <View className="mt-8 p-4 bg-secondary-50 rounded-xl">
              <Text className="text-secondary-700 text-xs font-medium mb-2">
                Demo Accounts Default
              </Text>
              <Text className="text-secondary-600 text-xs mb-1">
                🟢 warga@bingo.com / warga123 (Warga)
              </Text>
              <Text className="text-secondary-600 text-xs mb-1">
                🚛 sopir@bingo.com / sopir123 (Petugas)
              </Text>
              <Text className="text-secondary-600 text-xs">
                👨‍💼 admin@bingo.com / admin123 (Admin)
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
