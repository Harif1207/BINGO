import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import {
  Trash2,
  Plus,
  MapPin,
  TrendingUp,
  Award,
  Bell,
} from 'lucide-react-native';
import { Card, Button } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { useBinStore } from '@/stores/binStore';
import { useTaskStore } from '@/stores/taskStore';
import RequestPickupModal from './RequestPickupModal';

export default function UserHomeScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const bins = useBinStore((state) => state.bins);
  const pickupRequests = useTaskStore((state) => state.pickupRequests);

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [showPickupModal, setShowPickupModal] = useState(false);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin Ditolak', 'Izin lokasi diperlukan untuk menampilkan tempat sampah terdekat');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setLocation(location);
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const nearbyBins = location
    ? bins.filter((bin) => {
        // Calculate actual distance using Haversine formula (in km)
        const R = 6371; // Earth radius in km
        const dLat = (bin.location.latitude - location.coords.latitude) * Math.PI / 180;
        const dLon = (bin.location.longitude - location.coords.longitude) * Math.PI / 180;
        const a = 
          Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(location.coords.latitude * Math.PI / 180) * Math.cos(bin.location.latitude * Math.PI / 180) *
          Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;
        return distance < 5; // Within 5 km radius
      })
    : [];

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
            <TouchableOpacity className="bg-white/20 p-3 rounded-full">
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
                    Minta Penjemputan
                  </Text>
                  <Text className="text-white/80 text-sm">
                    Jadwalkan pengambilan sampah
                  </Text>
                </View>
                <View className="bg-white/20 p-4 rounded-full">
                  <Plus size={24} color="white" />
                </View>
              </View>
            </Card>
          </TouchableOpacity>

          {/* Nearby Smart Bins */}
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-secondary-900 text-lg font-bold">
                Tempat Sampah Terdekat
              </Text>
              <TouchableOpacity onPress={() => router.push('/(tabs-user)/map')}>
                <Text className="text-primary font-semibold">Lihat Peta</Text>
              </TouchableOpacity>
            </View>

            {nearbyBins.length > 0 ? (
              nearbyBins.slice(0, 3).map((bin) => (
                <Card key={bin.id} variant="elevated" className="mb-3">
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1">
                      <View className="flex-row items-center mb-2">
                        <MapPin size={16} color="#10B981" />
                        <Text className="ml-2 text-secondary-900 font-semibold">
                          Tempat Sampah Pintar
                        </Text>
                      </View>
                      <Text className="text-secondary-600 text-sm mb-2">
                        {bin.address}
                      </Text>
                      <View className="flex-row items-center">
                        <View className="flex-1 bg-secondary-200 rounded-full h-2 mr-2">
                          <View
                            className={`h-2 rounded-full ${
                              bin.fillLevel >= 90
                                ? 'bg-danger'
                                : bin.fillLevel >= 50
                                ? 'bg-warning'
                                : 'bg-success'
                            }`}
                            style={{ width: `${bin.fillLevel}%` }}
                          />
                        </View>
                        <Text className="text-secondary-600 text-xs">
                          {Math.round(bin.fillLevel)}%
                        </Text>
                      </View>
                    </View>
                  </View>
                </Card>
              ))
            ) : (
              <Card variant="outlined">
                <Text className="text-secondary-600 text-center">
                  Tidak ada tempat sampah terdekat
                </Text>
                <Text className="text-secondary-500 text-xs text-center mt-1">
                  Coba perluas radius pencarian
                </Text>
              </Card>
            )}
          </View>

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
    </SafeAreaView>
  );
}
