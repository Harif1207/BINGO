import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Radio } from 'lucide-react-native';
import { MapViewWrapper, Marker, BinMarkerCard, GlassCard } from '@/components';
import { useBinStore } from '@/stores/binStore';
import { SmartBin } from '@/types';
import { PALEMBANG_CENTER } from '@/constants/palembangLocations';
import { getBinMarkerColor } from '@/utils/binHelpers';

export default function UserMapScreen() {
  const bins = useBinStore((state) => state.bins);
  const isLoading = useBinStore((state) => state.isLoading);
  const error = useBinStore((state) => state.error);
  const isSubscribed = useBinStore((state) => state.isSubscribed);
  const fetchBins = useBinStore((state) => state.fetchBins);
  const subscribeToBins = useBinStore((state) => state.subscribeToBins);

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [selectedBin, setSelectedBin] = useState<SmartBin | null>(null);

  useEffect(() => {
    fetchBins();
    subscribeToBins();
    getLocation();
    // Keep Realtime channel alive across tab switches
  }, [fetchBins, subscribeToBins]);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin Ditolak', 'Izin lokasi diperlukan untuk menampilkan peta');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    } catch {
      console.log('[Map] Location unavailable');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-forest-bg" edges={['top']}>
      <View className="flex-1">
        {/* Header */}
        <View className="px-5 py-4 border-b border-forest-border bg-forest-surface">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-white text-xl font-bold">
                Peta Tong Pintar
              </Text>
              <Text className="text-secondary-400 text-sm mt-0.5">
                {bins.length} titik IoT · Palembang
              </Text>
            </View>
            <View
              className={`flex-row items-center px-2.5 py-1 rounded-full border ${
                isSubscribed
                  ? 'bg-mint-subtle border-mint/40'
                  : 'bg-white/5 border-white/10'
              }`}
            >
              <Radio size={12} color={isSubscribed ? '#34D399' : '#6B7280'} />
              <Text
                className={`ml-1 text-[10px] font-semibold uppercase ${
                  isSubscribed ? 'text-mint-bright' : 'text-secondary-500'
                }`}
              >
                {isSubscribed ? 'Live' : 'Sync'}
              </Text>
            </View>
          </View>

          {/* Legend */}
          <View className="flex-row gap-4 mt-3">
            <LegendDot color="#10B981" label="<70%" />
            <LegendDot color="#F59E0B" label="70–89%" />
            <LegendDot color="#EF4444" label="≥90%" />
          </View>
        </View>

        {error ? (
          <View className="px-5 py-3 bg-red-500/10 border-b border-red-500/20">
            <Text className="text-red-300 text-xs">{error}</Text>
            <TouchableOpacity onPress={fetchBins} className="mt-1">
              <Text className="text-mint text-xs font-semibold">Muat ulang</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <View className="flex-1 relative">
          {isLoading && bins.length === 0 ? (
            <View className="absolute inset-0 z-10 items-center justify-center bg-forest-bg/80">
              <ActivityIndicator color="#10B981" size="large" />
              <Text className="text-secondary-400 text-sm mt-3">
                Memuat peta IoT...
              </Text>
            </View>
          ) : null}

          <MapViewWrapper
            initialRegion={{
              latitude: location?.coords.latitude || PALEMBANG_CENTER.latitude,
              longitude: location?.coords.longitude || PALEMBANG_CENTER.longitude,
              latitudeDelta: 0.08,
              longitudeDelta: 0.08,
            }}
          >
            {bins.map((bin) => (
              <Marker
                key={bin.id}
                coordinate={{
                  latitude: bin.location.latitude,
                  longitude: bin.location.longitude,
                }}
                pinColor={getBinMarkerColor(bin.fillLevel)}
                onPress={() => setSelectedBin(bin)}
                title={bin.name || bin.id}
                description={`Isi: ${Math.round(bin.fillLevel)}%`}
              />
            ))}
          </MapViewWrapper>

          {selectedBin && (
            <View className="absolute bottom-6 left-5 right-5">
              <BinMarkerCard
                bin={selectedBin}
                onPress={() => setSelectedBin(null)}
              />
            </View>
          )}

          {!isLoading && bins.length === 0 && !error ? (
            <View className="absolute top-4 left-5 right-5">
              <GlassCard padding="md">
                <Text className="text-secondary-300 text-sm text-center">
                  Tidak ada tong di database. Jalankan seed.sql di Supabase.
                </Text>
              </GlassCard>
            </View>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View className="flex-row items-center">
      <View
        className="w-2.5 h-2.5 rounded-full mr-1.5"
        style={{ backgroundColor: color }}
      />
      <Text className="text-secondary-400 text-xs">{label}</Text>
    </View>
  );
}
