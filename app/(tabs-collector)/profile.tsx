import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Card, Button, UserSwitcher } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { useTaskStore } from '@/stores/taskStore';
import { useMultiUser } from '@/utils/useMultiUser';
import { User, Mail, LogOut, Settings, TrendingUp, Package, Users } from 'lucide-react-native';

export default function CollectorProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const tasks = useTaskStore((state) => state.tasks);
  const { showUserSwitcher, activeUserCount, hasMultipleUsers, openUserSwitcher, closeUserSwitcher } = useMultiUser();

  const completedTasks = tasks.filter((task) => task.status === 'completed');
  const totalWeight = completedTasks.reduce((sum, task) => {
    return sum + (task.pickupRequest?.estimatedWeight || 0);
  }, 0);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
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
            <View className="bg-white/20 px-4 py-2 rounded-full mt-3">
              <Text className="text-white font-semibold">Collector</Text>
            </View>
          </View>
        </View>

        <View className="px-6">
          {/* Performance Stats */}
          <Card variant="elevated" className="mb-6">
            <Text className="text-secondary-900 text-lg font-bold mb-4">
              Performance Stats
            </Text>
            <View className="flex-row justify-between mb-3">
              <View className="flex-row items-center">
                <Package size={20} color="#10B981" />
                <Text className="ml-2 text-secondary-600">Completed Tasks</Text>
              </View>
              <Text className="text-secondary-900 font-semibold">
                {completedTasks.length}
              </Text>
            </View>
            <View className="flex-row justify-between mb-3">
              <View className="flex-row items-center">
                <TrendingUp size={20} color="#10B981" />
                <Text className="ml-2 text-secondary-600">Total Waste</Text>
              </View>
              <Text className="text-secondary-900 font-semibold">
                {totalWeight.toFixed(1)} kg
              </Text>
            </View>
          </Card>

          {/* Account Settings */}
          <Text className="text-secondary-900 text-lg font-bold mb-3">
            Account Settings
          </Text>

          {/* User Switcher - Only show if multiple users are active */}
          {hasMultipleUsers && (
            <Card variant="elevated" className="mb-3">
              <TouchableOpacity 
                className="flex-row items-center py-3"
                onPress={openUserSwitcher}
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
            <TouchableOpacity className="flex-row items-center py-3">
              <User size={20} color="#6B7280" />
              <Text className="ml-3 text-secondary-900 flex-1">
                Edit Profile
              </Text>
              <Text className="text-secondary-400">›</Text>
            </TouchableOpacity>
          </Card>

          <Card variant="elevated" className="mb-3">
            <TouchableOpacity className="flex-row items-center py-3">
              <Settings size={20} color="#6B7280" />
              <Text className="ml-3 text-secondary-900 flex-1">
                Settings
              </Text>
              <Text className="text-secondary-400">›</Text>
            </TouchableOpacity>
          </Card>

          {/* Logout */}
          <Button
            title="Logout"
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
        onClose={closeUserSwitcher}
      />
    </SafeAreaView>
  );
}
