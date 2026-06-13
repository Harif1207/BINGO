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
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, Lock, User as UserIcon, Trash2 } from 'lucide-react-native';
import { Button, Input } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { UserRole } from '@/types';

export default function RegisterScreen() {
  const lang = useLanguageStore((s) => s.language) || 'en';
  const STR = LANGUAGE_STRINGS[lang] || LANGUAGE_STRINGS['en'];
  const router = useRouter();
  const register = useAuthStore((state) => state.register);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const validateForm = () => {
    let valid = true;
    const newErrors = { name: '', email: '', password: '', confirmPassword: '' };

    if (!name.trim()) {
      newErrors.name = 'Nama harus diisi';
      valid = false;
    }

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

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Password tidak cocok';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await register(name, email, password, selectedRole);
      
      // Navigate based on role
      if (selectedRole === 'collector') {
        router.replace('/(tabs-collector)/dashboard');
      } else {
        router.replace('/(tabs-user)/home');
      }
    } catch (error) {
      console.error('Registration error:', error);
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
              {STR.register}
            </Text>
            <Text className="text-secondary-600 text-base mb-6">
              {lang === 'id' ? 'Daftar untuk memulai' : lang === 'ja' ? '始めるには登録してください' : 'Register to get started'}
            </Text>

            {/* Role Selection */}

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

            {/* Name Input */}
            <Input
              label={lang === 'id' ? 'Nama Lengkap' : lang === 'ja' ? '氏名' : 'Full Name'}
              placeholder={lang === 'id' ? 'Masukkan nama Anda' : lang === 'ja' ? '氏名を入力' : 'Enter your name'}
              value={name}
              onChangeText={(text) => {
                setName(text);
                setErrors((prev) => ({ ...prev, name: '' }));
              }}
              error={errors.name}
              leftIcon={<UserIcon size={20} color="#6B7280" />}
            />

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

            {/* Confirm Password Input */}
            <Input
              label={lang === 'id' ? 'Konfirmasi Password' : lang === 'ja' ? 'パスワード確認' : 'Confirm Password'}
              placeholder={lang === 'id' ? 'Masukkan ulang password Anda' : lang === 'ja' ? 'もう一度パスワードを入力' : 'Re-enter your password'}
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                setErrors((prev) => ({ ...prev, confirmPassword: '' }));
              }}
              error={errors.confirmPassword}
              secureTextEntry
              leftIcon={<Lock size={20} color="#6B7280" />}
            />

            {/* Register Button */}
            <Button
              title={lang === 'id' ? 'Daftar Sekarang' : lang === 'ja' ? '今すぐ登録' : 'Register Now'}
              onPress={handleRegister}
              isLoading={isLoading}
              className="mb-4"
            />

            {/* Login Link */}
            <View className="flex-row justify-center items-center mb-8">
              <Text className="text-secondary-600 text-sm">
                {lang === 'id' ? 'Sudah punya akun?' : lang === 'ja' ? 'すでにアカウントをお持ちですか？' : 'Already have an account?'}{' '}
              </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                <Text className="text-primary font-semibold text-sm">
                  {STR.login}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
