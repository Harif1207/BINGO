import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { triggerLightImpact } from '@/utils/hapticsSafe';
import {
  Plus,
  TrendingUp,
  Award,
  Bell,
  Bot,
} from 'lucide-react-native';
import { Card, MultiUserFAB, UserSwitcher } from '@/components';
import AIChatModal from '@/components/AIChatModal';
import { useAuthStore } from '@/stores/authStore';
import { useTaskStore } from '@/stores/taskStore';
import { useMultiUser } from '@/utils/useMultiUser';
import RequestPickupModal from './RequestPickupModal';

import { useLanguageStore } from '@/stores/languageStore';
import { LANGUAGE_STRINGS } from '@/constants/languageStrings';

export default function UserHomeScreen() {
  const lang = useLanguageStore((s) => s.language) || 'en';
  const STR = LANGUAGE_STRINGS[lang] || LANGUAGE_STRINGS['en'];
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const pickupRequests = useTaskStore((state) => state.pickupRequests);
  const { showUserSwitcher, openUserSwitcher, closeUserSwitcher } = useMultiUser();

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [showPickupModal, setShowPickupModal] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        // Silent fail - location not critical for home screen
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(location);
    } catch (error) {
      // Silent fail - location is optional for home screen
      // Error logged but doesn't affect user experience
    }
  };

  const pendingRequests = pickupRequests.filter(
    (req) => req.status === 'pending' || req.status === 'assigned'
  );

  const completedRequests = pickupRequests.filter(
    (req) => req.status === 'completed'
  );

  const totalWasteCollected = completedRequests.reduce(
    (sum, req) => sum + req.estimatedWeight,
    0
  );

  return (
    <SafeAreaView className="flex-1 bg-secondary-50">
      <ScrollView className="flex-1">
        {/* Header */}
        <View className="bg-primary px-6 py-8 rounded-b-3xl">
          <View className="flex-row items-center justify-between mb-4">
            <View>
              <Text className="text-white/80 text-sm">Selamat datang kembali,</Text>
              <Text className="text-white text-2xl font-bold">
                {user?.name || 'Warga'}
              </Text>
            </View>
            <TouchableOpacity
              className="bg-white/20 p-3 rounded-full"
              onPress={() => {
                Alert.alert(
                  STR.success,
                  lang === 'id'
                    ? 'Belum ada notifikasi.'
                    : lang === 'ja'
                    ? '通知はまだありません。'
                    : 'No notifications yet.'
                );
              }}
            >
              <Bell size={24} color="white" />
            </TouchableOpacity>
          </View>

          {/* Quick Stats */}
          <View className="flex-row gap-3">
            <Card variant="elevated" className="flex-1 bg-white/10 border-white/20">
              <Text className="text-white/80 text-xs mb-1">Permintaan Aktif</Text>
              <Text className="text-white text-2xl font-bold">
                {pendingRequests.length}
              </Text>
            </Card>
            <Card variant="elevated" className="flex-1 bg-white/10 border-white/20">
              <Text className="text-white/80 text-xs mb-1">Sampah Terkumpul</Text>
              <Text className="text-white text-2xl font-bold">
                {totalWasteCollected}kg
              </Text>
            </Card>
          </View>

          {/* BingoPoints */}
          <View className="mt-4">
            <Card variant="elevated" className="bg-yellow-400 border-yellow-500">
              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className="text-yellow-900 text-xs mb-1 font-semibold">
                    🎮 BingoPoints
                  </Text>
                  <Text className="text-yellow-900 text-3xl font-bold">
                    {user?.bingoPoints || 0}
                  </Text>
                </View>
                <View className="bg-yellow-500 p-3 rounded-full">
                  <Award size={32} color="#78350F" />
                </View>
              </View>
              <Text className="text-yellow-800 text-xs mt-2">
                Dapatkan poin setiap kali request pickup selesai!
              </Text>
            </Card>
          </View>
        </View>

        {/* Main Content */}
        <View className="px-6 py-6">
          {/* Request Pickup Button */}
          <TouchableOpacity
            onPress={() => setShowPickupModal(true)}
            className="mb-6"
          >
            <Card variant="elevated" className="bg-primary">
              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className="text-white text-lg font-bold mb-1">
                    {STR.requestPickup}
                  </Text>
                  <Text className="text-white/80 text-sm">
                    {STR.schedulePickup}
                  </Text>
                </View>
                <View className="bg-white/20 p-4 rounded-full">
                  <Plus size={24} color="white" />
                </View>
              </View>
            </Card>
          </TouchableOpacity>

          {/* Environmental Impact */}
          <Card variant="elevated" className="bg-gradient-to-br from-green-50 to-emerald-50">
            <View className="flex-row items-center mb-3">
              <View className="bg-primary p-2 rounded-full">
                <Award size={20} color="white" />
              </View>
              <Text className="ml-3 text-secondary-900 text-lg font-bold">
                Dampak Anda
              </Text>
            </View>
            <Text className="text-secondary-600 text-sm mb-4">
              Anda telah membantu mengumpulkan {totalWasteCollected}kg sampah dan mencegah pencemaran lingkungan!
            </Text>
            <View className="flex-row items-center">
              <TrendingUp size={16} color="#10B981" />
              <Text className="ml-2 text-primary font-semibold text-sm">
                +15% bulan ini
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>

      {/* Request Pickup Modal */}
      <RequestPickupModal
        visible={showPickupModal}
        onClose={() => setShowPickupModal(false)}
        userLocation={location}
      />

      {/* AI Chat Modal */}
      <AIChatModal
        visible={showAIChat}
        onClose={() => setShowAIChat(false)}
      />

      {/* AI Assistant FAB */}
      <TouchableOpacity
        onPress={() => {
          triggerLightImpact();
          setShowAIChat(true);
        }}
        className="absolute bottom-6 right-6 bg-emerald-600 rounded-full p-4 shadow-2xl"
        style={{
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
        }}
        activeOpacity={0.8}
      >
        <Bot size={28} color="white" />
      </TouchableOpacity>

      {/* Multi User FAB */}
      <MultiUserFAB 
        onPress={openUserSwitcher} 
        className="bottom-20" 
      />

      {/* User Switcher Modal */}
      <UserSwitcher
        visible={showUserSwitcher}
        onClose={closeUserSwitcher}
      />
    </SafeAreaView>
  );
}
