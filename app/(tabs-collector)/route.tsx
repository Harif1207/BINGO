import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { MapViewWrapper, Marker, Card, Button } from '@/components';
import { useTaskStore } from '@/stores/taskStore';
import { Navigation, MapPin, Clock } from 'lucide-react-native';
import { PALEMBANG_CENTER } from '@/constants/palembangLocations';

export default function CollectorRouteScreen() {
  const tasks = useTaskStore((state) => state.tasks);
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
      console.error('Error getting location:', error);
    }
  };

  const inProgressTasks = tasks.filter((task) => task.status === 'in-progress');
  const nextTask = inProgressTasks[0];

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
        {/* Header */}
        <View className="bg-white px-6 py-4 border-b border-secondary-200">
          <Text className="text-secondary-900 text-2xl font-bold">Rute Pengambilan</Text>
          <Text className="text-secondary-600 text-sm mt-1">
            {inProgressTasks.length} tugas aktif
          </Text>
        </View>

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
            {inProgressTasks.map((task, index) => (
              <Marker
                key={task.id}
                coordinate={task.location}
                pinColor={index === 0 ? '#10B981' : '#F59E0B'}
                title={`Task ${index + 1}`}
                description={task.address}
              />
            ))}
          </MapViewWrapper>

          {/* Route Info Card */}
          {nextTask ? (
            <View className="absolute bottom-6 left-6 right-6">
              <Card variant="elevated">
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-1">
                    <Text className="text-secondary-900 text-lg font-bold mb-1">
                      Tujuan Berikutnya
                    </Text>
                    <View className="flex-row items-start mb-2">
                      <MapPin size={16} color="#6B7280" />
                      <Text className="ml-2 text-secondary-600 text-sm flex-1">
                        {nextTask.address}
                      </Text>
                    </View>
                  </View>
                  <View
                    className={`px-3 py-1 rounded-full ${
                      nextTask.priority === 'high'
                        ? 'bg-danger'
                        : nextTask.priority === 'medium'
                        ? 'bg-warning'
                        : 'bg-success'
                    }`}
                  >
                    <Text className="text-white text-xs font-bold uppercase">
                      {nextTask.priority === 'high' ? 'TINGGI' : nextTask.priority === 'medium' ? 'SEDANG' : 'RENDAH'}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center justify-between mb-4 pb-4 border-b border-secondary-200">
                  <View className="flex-row items-center">
                    <Navigation size={16} color="#10B981" />
                    <Text className="ml-2 text-secondary-700">
                      {distance.toFixed(1)} km
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Clock size={16} color="#10B981" />
                    <Text className="ml-2 text-secondary-700">
                      ~{estimatedTime} menit
                    </Text>
                  </View>
                </View>

                <Button
                  title="Mulai Navigasi"
                  onPress={() => {
                    Alert.alert(
                      'Navigasi',
                      'Fitur ini akan membuka Google Maps untuk navigasi ke lokasi.'
                    );
                  }}
                  icon={<Navigation size={20} color="white" />}
                />
              </Card>
            </View>
          ) : (
            <View className="absolute bottom-6 left-6 right-6">
              <Card variant="elevated" className="items-center py-6">
                <Text className="text-secondary-600 text-center">
                  Tidak ada tugas aktif
                </Text>
                <Text className="text-secondary-500 text-sm text-center mt-2">
                  Terima tugas dari Dashboard untuk melihat rute
                </Text>
              </Card>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
