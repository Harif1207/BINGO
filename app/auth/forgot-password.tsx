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
import { Mail, ArrowLeft } from 'lucide-react-native';
import { Button, Input, Card } from '@/components';
import { useAuthStore } from '@/stores/authStore';

/**
 * Reset password via Supabase Auth email link (enterprise-standard, no SMS OTP cost).
 */
export default function ForgotPasswordScreen() {
  const router = useRouter();
  const forgotPassword = useAuthStore((state) => state.forgotPassword);

  const [email, setEmail] = useState('');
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
      // authStore → supabase.auth.resetPasswordForEmail(email)
      const result = await forgotPassword(email.trim());
      if (result.success) {
        Alert.alert(
          'Cek Email',
          result.message ||
            'Tautan reset password telah dikirim ke email Anda. Buka tautan tersebut untuk membuat password baru.',
          [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
        );
      } else {
        Alert.alert('Error', result.message || 'Terjadi kesalahan');
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Terjadi kesalahan';
      Alert.alert('Error', message);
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
          className="flex-1 px-6"
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            className="absolute top-2 left-0 z-10 p-2"
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color="#fff" />
          </TouchableOpacity>

          <View className="items-center mb-8 mt-12">
            <View className="w-16 h-16 rounded-full bg-white/15 items-center justify-center mb-4">
              <Mail size={28} color="#6bfe9c" />
            </View>
            <Text className="text-white text-2xl font-bold">Lupa Password</Text>
            <Text className="text-white/70 text-center mt-2 px-4">
              Kami kirim tautan reset ke email terdaftar. Tidak memakai OTP SMS.
            </Text>
          </View>

          <Card className="p-5 bg-white">
            <Text className="text-secondary-700 mb-2 font-medium">Email</Text>
            <Input
              value={email}
              onChangeText={setEmail}
              placeholder="nama@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Button
              className="mt-5"
              onPress={handleRequestReset}
              isLoading={isLoading}
              title="Kirim Tautan Reset ke Email"
            />
            <TouchableOpacity
              className="mt-4 items-center"
              onPress={() => router.replace('/(auth)/login')}
            >
              <Text className="text-primary font-semibold">Kembali ke Login</Text>
            </TouchableOpacity>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
