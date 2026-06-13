import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, Lock, ArrowLeft, ShieldCheck, Key } from 'lucide-react-native';
import { Button, Input, Card } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const forgotPassword = useAuthStore((state) => state.forgotPassword);
  const verifySecurityToken = useAuthStore((state) => state.verifySecurityToken);

  const [step, setStep] = useState<'request' | 'verify' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRequestReset = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Email harus diisi');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      Alert.alert('Error', 'Format email tidak valid');
      return;
    }

    setIsLoading(true);
    try {
      const result = await forgotPassword(email);
      if (result.success) {
        Alert.alert(
          'Request Berhasil!',
          'Permintaan reset password telah dikirim ke Admin. Admin akan memberikan PIN 6 digit untuk reset password Anda.',
          [
            {
              text: 'OK',
              onPress: () => setStep('verify'),
            },
          ]
        );
      } else {
        Alert.alert('Error', result.error?.message || 'Terjadi kesalahan');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Terjadi kesalahan');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyToken = async () => {
    if (!token.trim()) {
      Alert.alert('Error', 'PIN harus diisi');
      return;
    }

    if (token.length !== 6) {
      Alert.alert('Error', 'PIN harus 6 digit');
      return;
    }

    const isValid = await verifySecurityToken(email, token);
    if (isValid) {
      Alert.alert('Berhasil!', 'PIN valid! Silakan buat password baru.', [
        {
          text: 'OK',
          onPress: () => setStep('reset'),
        },
      ]);
    } else {
      Alert.alert('Error', 'PIN tidak valid atau sudah kadaluarsa');
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword.trim()) {
      Alert.alert('Error', 'Password baru harus diisi');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'Password minimal 6 karakter');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Konfirmasi password tidak cocok');
      return;
    }

    try {
      setIsLoading(true);
      
      // Save new password to AsyncStorage with email-specific key
      await AsyncStorage.setItem(`password_${email}`, newPassword);
      
      // Also get and update user data if exists
      const savedUserJson = await AsyncStorage.getItem(`user_${email}`);
      if (savedUserJson) {
        const savedUser = JSON.parse(savedUserJson);
        savedUser.password = newPassword;
        await AsyncStorage.setItem(`user_${email}`, JSON.stringify(savedUser));
      }
      
      setIsLoading(false);
      
      Alert.alert(
        'Berhasil!',
        `Password berhasil direset!\n\nEmail: ${email}\nPassword Baru: ${newPassword}\n\nSilakan login dengan password baru.`,
        [
          {
            text: 'Login Sekarang',
            onPress: () => router.replace('/(auth)/login'),
          },
        ]
      );
    } catch (error: any) {
      setIsLoading(false);
      Alert.alert('Error', 'Gagal menyimpan password: ' + error.message);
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
          {/* Header */}
          <View className="px-6 pt-4 pb-8">
            <TouchableOpacity
              onPress={() => router.back()}
              className="flex-row items-center mb-6"
            >
              <ArrowLeft size={24} color="#fff" />
              <Text className="text-white text-base ml-2 font-medium">Kembali</Text>
            </TouchableOpacity>

            <ShieldCheck size={48} color="#fff" />
            <Text className="text-white text-3xl font-bold mt-4">
              Lupa Password?
            </Text>
            <Text className="text-white/80 text-sm mt-2">
              {step === 'request' && 'Masukkan email untuk request PIN reset'}
              {step === 'verify' && 'Masukkan PIN dari Admin'}
              {step === 'reset' && 'Buat password baru Anda'}
            </Text>
          </View>

          {/* Form Section */}
          <View className="flex-1 bg-white rounded-t-3xl px-6 pt-8">
            {/* Step 1: Request Reset */}
            {step === 'request' && (
              <View>
                <Card className="p-4 mb-6 bg-blue-50 border border-blue-200">
                  <Text className="text-blue-900 font-semibold text-sm mb-2">
                    📌 Cara Reset Password:
                  </Text>
                  <Text className="text-blue-700 text-xs leading-5">
                    1. Masukkan email Anda{'\n'}
                    2. Request PIN akan dikirim ke Admin{'\n'}
                    3. Admin akan memberikan PIN 6 digit{'\n'}
                    4. Gunakan PIN untuk reset password
                  </Text>
                </Card>

                <Input
                  label="Email"
                  placeholder="Masukkan email Anda"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  leftIcon={<Mail size={20} color="#6B7280" />}
                />

                <Button
                  title="Request PIN Reset"
                  onPress={handleRequestReset}
                  isLoading={isLoading}
                  className="mt-6"
                />

                <TouchableOpacity
                  onPress={() => router.replace('/(auth)/login')}
                  className="mt-4"
                >
                  <Text className="text-center text-primary font-semibold">
                    Kembali ke Login
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Step 2: Verify PIN */}
            {step === 'verify' && (
              <View>
                <Card className="p-4 mb-6 bg-orange-50 border border-orange-200">
                  <Text className="text-orange-900 font-semibold text-sm mb-2">
                    ⏳ Menunggu PIN dari Admin
                  </Text>
                  <Text className="text-orange-700 text-xs leading-5">
                    Admin akan memberikan PIN 6 digit melalui WhatsApp/SMS/Email. Masukkan PIN tersebut di bawah.
                  </Text>
                </Card>

                <Text className="text-secondary-700 text-sm mb-4">
                  Email: <Text className="font-bold">{email}</Text>
                </Text>

                <Input
                  label="PIN Reset (6 Digit)"
                  placeholder="Masukkan PIN dari Admin"
                  value={token}
                  onChangeText={setToken}
                  keyboardType="number-pad"
                  maxLength={6}
                  leftIcon={<Key size={20} color="#6B7280" />}
                />

                <Button
                  title="Verifikasi PIN"
                  onPress={handleVerifyToken}
                  className="mt-6"
                />

                <TouchableOpacity
                  onPress={() => setStep('request')}
                  className="mt-4"
                >
                  <Text className="text-center text-secondary-600">
                    Belum terima PIN? Request Ulang
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Step 3: Reset Password */}
            {step === 'reset' && (
              <View>
                <Card className="p-4 mb-6 bg-green-50 border border-green-200">
                  <Text className="text-green-900 font-semibold text-sm mb-2">
                    ✅ PIN Valid!
                  </Text>
                  <Text className="text-green-700 text-xs">
                    Silakan buat password baru Anda (minimal 6 karakter)
                  </Text>
                </Card>

                <Input
                  label="Password Baru"
                  placeholder="Masukkan password baru"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                  leftIcon={<Lock size={20} color="#6B7280" />}
                />

                <Input
                  label="Konfirmasi Password"
                  placeholder="Masukkan ulang password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  leftIcon={<Lock size={20} color="#6B7280" />}
                />

                <Button
                  title="Reset Password"
                  onPress={handleResetPassword}
                  isLoading={isLoading}
                  className="mt-6"
                />
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
