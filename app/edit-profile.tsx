import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';
import { Input, Button, Card } from '@/components';
import { Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react-native';
import { triggerSuccessNotification, triggerWarningNotification } from '@/utils/hapticsSafe';

export default function EditProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const updatePassword = useAuthStore((state) => state.updatePassword);
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChangePassword = async () => {
    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Semua field harus diisi');
      await triggerWarningNotification();
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'Password baru minimal 6 karakter');
      await triggerWarningNotification();
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Password baru dan konfirmasi tidak cocok');
      await triggerWarningNotification();
      return;
    }

    setIsLoading(true);

    // Simulate API call (2 seconds delay)
    setTimeout(async () => {
      // Save new password to store
      await updatePassword(newPassword);
      
      setIsLoading(false);
      await triggerSuccessNotification();
      
      Alert.alert(
        'Berhasil!',
        `Password berhasil diubah! Gunakan password baru untuk login berikutnya.\n\nEmail: ${user?.email}\nPassword Baru: ${newPassword}`,
        [
          {
            text: 'OK',
            onPress: () => {
              setCurrentPassword('');
              setNewPassword('');
              setConfirmPassword('');
              router.back();
            }
          }
        ]
      );
    }, 2000);
  };

  return (
    <SafeAreaView className="flex-1 bg-secondary-50">
      <ScrollView className="flex-1">
        {/* Header */}
        <View className="bg-primary px-6 py-6 flex-row items-center">
          <TouchableOpacity
            onPress={() => router.back()}
            className="mr-3"
          >
            <ArrowLeft size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-bold">Edit Profile</Text>
        </View>

        <View className="px-6 py-6">
          {/* User Info */}
          <Card variant="elevated" className="mb-6">
            <Text className="text-secondary-900 text-lg font-bold mb-2">
              Informasi Akun
            </Text>
            <View className="mb-3">
              <Text className="text-secondary-600 text-sm mb-1">Nama</Text>
              <Text className="text-secondary-900 font-semibold">{user?.name}</Text>
            </View>
            <View>
              <Text className="text-secondary-600 text-sm mb-1">Email</Text>
              <Text className="text-secondary-900 font-semibold">{user?.email}</Text>
            </View>
          </Card>

          {/* Change Password */}
          <Card variant="elevated">
            <View className="flex-row items-center mb-4">
              <Lock size={20} color="#10B981" />
              <Text className="ml-2 text-secondary-900 text-lg font-bold">
                Ganti Password
              </Text>
            </View>

            <Input
              label="Password Saat Ini"
              placeholder="Masukkan password saat ini"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              secureTextEntry={!showCurrentPassword}
              leftIcon={<Lock size={20} color="#6B7280" />}
              rightIcon={
                <TouchableOpacity onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                  {showCurrentPassword ? (
                    <EyeOff size={20} color="#6B7280" />
                  ) : (
                    <Eye size={20} color="#6B7280" />
                  )}
                </TouchableOpacity>
              }
            />

            <Input
              label="Password Baru"
              placeholder="Minimal 6 karakter"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry={!showNewPassword}
              leftIcon={<Lock size={20} color="#6B7280" />}
              rightIcon={
                <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                  {showNewPassword ? (
                    <EyeOff size={20} color="#6B7280" />
                  ) : (
                    <Eye size={20} color="#6B7280" />
                  )}
                </TouchableOpacity>
              }
            />

            <Input
              label="Konfirmasi Password Baru"
              placeholder="Ketik ulang password baru"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              leftIcon={<Lock size={20} color="#6B7280" />}
              rightIcon={
                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                  {showConfirmPassword ? (
                    <EyeOff size={20} color="#6B7280" />
                  ) : (
                    <Eye size={20} color="#6B7280" />
                  )}
                </TouchableOpacity>
              }
            />

            <Button
              title="Simpan Password Baru"
              onPress={handleChangePassword}
              isLoading={isLoading}
              className="mt-4"
            />
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
