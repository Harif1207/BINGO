import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { MapViewWrapper, Marker, Card, Button } from '@/components';
import { useTaskStore } from '@/stores/taskStore';
import { useBinStore } from '@/stores/binStore';
import { useAuthStore } from '@/stores/authStore';
import { Navigation, MapPin, Clock, CheckCircle, User, Package } from 'lucide-react-native';
import { PALEMBANG_CENTER } from '@/constants/palembangLocations';
import { getBinMarkerColor } from '@/utils/binHelpers';

export default function CollectorRouteScreen() {
  const router = useRouter();
  const tasks = useTaskStore((state) => state.tasks);
  const pickupRequests = useTaskStore((state) => state.pickupRequests);
  const completePickupRequest = useTaskStore((state) => state.completePickupRequest);
  const user = useAuthStore((state) => state.user);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin Ditolak', 'Izin lokasi diperlukan untuk navigasi');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setLocation(location);
    } catch (error) {
      console.log('Error getting location');
    }
  };

  // Get pickup requests assigned to this collector
  const myAssignedPickups = pickupRequests.filter(
    (req) => req.collectorId === user?.id && req.status === 'assigned'
  );
  
  const inProgressTasks = tasks.filter((task) => task.status === 'in-progress');
  const nextTask = inProgressTasks[0];

  // Handle pickup completion
  const handleCompletePickup = (pickupId: string) => {
    Alert.alert(
      '✅ Konfirmasi Selesai Pickup',
      'Apakah Anda yakin pickup sudah selesai diambil?',
      [
        { text: 'Belum', style: 'cancel' },
        {
          text: 'Ya, Selesai',
          style: 'default',
          onPress: () => {
            completePickupRequest(pickupId);
            Alert.alert(
              '🎉 Pickup Selesai!',
              'Pickup berhasil diselesaikan. Poin BinGo telah ditambahkan.',
              [{ text: 'OK' }]
            );
          }
        }
      ]
    );
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const distance = location && nextTask
    ? calculateDistance(
        location.coords.latitude,
        location.coords.longitude,
        nextTask.location.latitude,
        nextTask.location.longitude
      )
    : 0;

  const estimatedTime = Math.round((distance / 30) * 60); // Assuming 30 km/h avg speed

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <View className="flex-1">
        {/* Header dengan Style GoJek */}
        <View className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-4">
          <Text className="text-white text-2xl font-bold">🚛 Rute Pickup Aktif</Text>
          <Text className="text-white/80 text-sm mt-1">
            {myAssignedPickups.length} pickup menunggu dijemput
          </Text>
        </View>

        {myAssignedPickups.length > 0 ? (
          <>
            {/* Map */}
            <View className="flex-1">
              <MapViewWrapper
                initialRegion={{
                  latitude: location?.coords.latitude || PALEMBANG_CENTER.latitude,
                  longitude: location?.coords.longitude || PALEMBANG_CENTER.longitude,
                  latitudeDelta: 0.05,
                  longitudeDelta: 0.05,
                }}
              >
                {/* Current location marker */}
                {location && (
                  <Marker
                    coordinate={{
                      latitude: location.coords.latitude,
                      longitude: location.coords.longitude,
                    }}
                    pinColor="#3B82F6"
                    title="Lokasi Anda"
                    description="Posisi saat ini"
                  />
                )}
                
                {/* Pickup location markers */}
                {myAssignedPickups.map((pickup, index) => (
                  pickup.location && (
                    <Marker
                      key={pickup.id}
                      coordinate={pickup.location}
                      pinColor={index === 0 ? '#10B981' : '#F59E0B'}
                      title={`🗑️ PICKUP #${index + 1} - ${pickup.userName}`}
                      description={`${pickup.wasteType} (${pickup.estimatedWeight}kg) | ${pickup.address}`}
                    />
                  )
                ))}
              </MapViewWrapper>

              {/* Active Pickup Card - Style seperti GoJek */}
              {myAssignedPickups[0] && (
                <View className="absolute bottom-6 left-4 right-4">
                  <Card className="p-0 overflow-hidden shadow-lg">
                    {/* Header with GoJek-style gradient */}
                    <View className="bg-gradient-to-r from-green-500 to-emerald-600 p-4">
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1">
                          <Text className="text-white font-bold text-lg">
                            📍 Pickup Aktif #{1}
                          </Text>
                          <Text className="text-white/80 text-sm">
                            Menuju {myAssignedPickups[0].userName}
                          </Text>
                        </View>
                        <View className="bg-white/20 px-3 py-1 rounded-full">
                          <Text className="text-white font-bold text-xs">
                            {myAssignedPickups[0].priority === 'high' ? 'PRIORITAS' : 'NORMAL'}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Content */}
                    <View className="p-4">
                      {/* Customer Info */}
                      <View className="flex-row items-center mb-3">
                        <View className="bg-green-100 p-2 rounded-lg mr-3">
                          <User size={16} color="#059669" />
                        </View>
                        <View className="flex-1">
                          <Text className="text-secondary-800 font-bold">
                            {myAssignedPickups[0].userName}
                          </Text>
                          <Text className="text-secondary-600 text-sm">
                            Pelanggan Pickup
                          </Text>
                        </View>
                      </View>

                      {/* Address */}
                      <View className="flex-row items-start mb-3">
                        <MapPin size={16} color="#6B7280" className="mt-1" />
                        <Text className="ml-3 text-secondary-700 flex-1">
                          {myAssignedPickups[0].address}
                        </Text>
                      </View>

                      {/* Waste Info */}
                      <View className="flex-row items-center mb-4">
                        <View className="bg-orange-100 p-2 rounded-lg mr-3">
                          <Package size={16} color="#EA580C" />
                        </View>
                        <View className="flex-1">
                          <Text className="text-secondary-700 font-semibold">
                            {myAssignedPickups[0].wasteType} - {myAssignedPickups[0].estimatedWeight} kg
                          </Text>
                          <Text className="text-secondary-500 text-xs">
                            Jenis & Perkiraan Berat Sampah
                          </Text>
                        </View>
                      </View>

                      {/* Action Buttons */}
                      <View className="flex-row space-x-3">
                        <TouchableOpacity
                          className="flex-1 bg-green-500 py-3 rounded-xl"
                          onPress={() => handleCompletePickup(myAssignedPickups[0].id)}
                        >
                          <View className="flex-row items-center justify-center">
                            <CheckCircle size={18} color="#fff" />
                            <Text className="text-white font-bold ml-2">✅ Selesai</Text>
                          </View>
                        </TouchableOpacity>
                        
                        <TouchableOpacity
                          className="flex-1 bg-blue-500 py-3 rounded-xl"
                          onPress={() => {
                            // Open navigation app (Google Maps, Waze, etc.)
                            const pickup = myAssignedPickups[0];
                            if (pickup.location) {
                              Alert.alert(
                                '🗺️ Navigasi',
                                'Buka aplikasi peta untuk navigasi ke lokasi pickup?',
                                [
                                  { text: 'Batal', style: 'cancel' },
                                  { text: 'Buka Maps', onPress: () => {
                                    // In real app, would open external navigation
                                    Alert.alert('Info', 'Akan membuka Google Maps/Waze untuk navigasi');
                                  }}
                                ]
                              );
                            }
                          }}
                        >
                          <View className="flex-row items-center justify-center">
                            <Navigation size={18} color="#fff" />
                            <Text className="text-white font-bold ml-2">🧭 Navigasi</Text>
                          </View>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </Card>
                </View>
              )}
            </View>
          </>
        ) : (
          <View className="flex-1 justify-center items-center px-6">
            <View className="items-center">
              <Text className="text-6xl mb-4">🚛</Text>
              <Text className="text-secondary-800 text-xl font-bold text-center mb-2">
                Tidak Ada Pickup Aktif
              </Text>
              <Text className="text-secondary-600 text-center mb-6">
                Silakan ambil pickup request dari warga di tab Pickup untuk memulai rute.
              </Text>
              <Button
                variant="primary"
                onPress={() => router.push('/(tabs-collector)/pickup')}
                className="px-8 py-3"
              >
                <Text className="text-white font-bold">📋 Lihat Pickup Request</Text>
              </Button>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
