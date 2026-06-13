import React, { useState, useEffect } from 'react';
import { View, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { MapViewWrapper, Marker, BinMarkerCard } from '@/components';
import { useBinStore } from '@/stores/binStore';
import { SmartBin } from '@/types';
import { PALEMBANG_CENTER } from '@/constants/palembangLocations';
import { getBinMarkerColor } from '@/utils/binHelpers';

export default function UserMapScreen() {
  const bins = useBinStore((state) => state.bins);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [selectedBin, setSelectedBin] = useState<SmartBin | null>(null);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin Ditolak', 'Izin lokasi diperlukan untuk menampilkan peta');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setLocation(location);
    } catch (error) {
      console.log('Error getting location');
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <View className="flex-1">
        {/* Header */}
        <View className="bg-white px-6 py-4 border-b border-secondary-200">
          <Text className="text-secondary-900 text-2xl font-bold">
            Peta Tempat Sampah Pintar
          </Text>
          <Text className="text-secondary-600 text-sm mt-1">
            {bins.length} tempat sampah di Palembang
          </Text>
        </View>

        {/* Map */}
        <MapViewWrapper
          initialRegion={{
            latitude: location?.coords.latitude || PALEMBANG_CENTER.latitude,
            longitude: location?.coords.longitude || PALEMBANG_CENTER.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
        >
          {bins.map((bin) => (
            <Marker
              key={bin.id}
              coordinate={bin.location}
              pinColor={getBinMarkerColor(bin.fillLevel)}
              onPress={() => setSelectedBin(bin)}
              title={`${bin.location.address}`}
              description={`Isi: ${Math.round(bin.fillLevel)}% - ${bin.status === 'critical' ? 'CRITICAL' : bin.status === 'high' ? 'TINGGI' : bin.status === 'medium' ? 'SEDANG' : bin.status === 'low' ? 'RENDAH' : 'KOSONG'}`}
            />
          ))}
        </MapViewWrapper>

        {/* Selected Bin Card */}
        {selectedBin && (
          <View className="absolute bottom-6 left-6 right-6">
            <BinMarkerCard
              bin={selectedBin}
              onPress={() => setSelectedBin(null)}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
