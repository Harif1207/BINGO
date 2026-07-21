import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import {
  Plus,
  Bell,
  MapPin,
  AlertTriangle,
  Trash2,
  Radio,
} from 'lucide-react-native';
import { GlassCard, StatusBadge, Button } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { useBinStore, calculateDistance } from '@/stores/binStore';
import {
  formatFillLevel,
  getBinMarkerColor,
  getBinStatusLabel,
} from '@/utils/binHelpers';
import RequestPickupModal from './RequestPickupModal';

export default function UserHomeScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);

  const bins = useBinStore((s) => s.bins);
  const isLoading = useBinStore((s) => s.isLoading);
  const error = useBinStore((s) => s.error);
  const isSubscribed = useBinStore((s) => s.isSubscribed);
  const fetchBins = useBinStore((s) => s.fetchBins);
  const subscribeToBins = useBinStore((s) => s.subscribeToBins);
  const getTopCriticalOrNearby = useBinStore((s) => s.getTopCriticalOrNearby);
  const getCriticalBins = useBinStore((s) => s.getCriticalBins);

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [showPickupModal, setShowPickupModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchBins();
    subscribeToBins();
    requestLocation();
    // Keep Realtime channel alive across tab switches (unsubscribe only on app exit)
  }, [fetchBins, subscribeToBins]);

  const requestLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(loc);
    } catch {
      // Location optional for home metrics
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchBins();
    setRefreshing(false);
  };

  const userLoc = location
    ? {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      }
    : null;

  const criticalCount = getCriticalBins().length;
  const topBins = useMemo(
    () => getTopCriticalOrNearby(userLoc, 3),
    [bins, userLoc, getTopCriticalOrNearby]
  );

  return (
    <SafeAreaView className="flex-1 bg-forest-bg">
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#10B981"
          />
        }
      >
        {/* Header */}
        <View className="px-5 pt-4 pb-6">
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-1 pr-3">
              <Text className="text-secondary-400 text-sm">Selamat datang,</Text>
              <Text className="text-white text-2xl font-bold" numberOfLines={1}>
                {user?.name || 'Warga'}
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              <View
                className={`flex-row items-center px-2.5 py-1 rounded-full border ${
                  isSubscribed
                    ? 'bg-mint-subtle border-mint/40'
                    : 'bg-white/5 border-white/10'
                }`}
              >
                <Radio
                  size={12}
                  color={isSubscribed ? '#34D399' : '#6B7280'}
                />
                <Text
                  className={`ml-1 text-[10px] font-semibold uppercase ${
                    isSubscribed ? 'text-mint-bright' : 'text-secondary-500'
                  }`}
                >
                  {isSubscribed ? 'Live' : 'Offline'}
                </Text>
              </View>
              <TouchableOpacity className="bg-forest-card p-3 rounded-full border border-forest-border">
                <Bell size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Metrics */}
          <View className="flex-row gap-3">
            <GlassCard className="flex-1" padding="md">
              <Text className="text-secondary-400 text-xs mb-1">Total Tong</Text>
              <Text className="text-white text-3xl font-bold">{bins.length}</Text>
            </GlassCard>
            <GlassCard
              className="flex-1"
              padding="md"
              highlighted={criticalCount > 0}
            >
              <Text className="text-secondary-400 text-xs mb-1">Kritis (≥90%)</Text>
              <Text
                className={`text-3xl font-bold ${
                  criticalCount > 0 ? 'text-red-400' : 'text-mint-bright'
                }`}
              >
                {criticalCount}
              </Text>
            </GlassCard>
          </View>
        </View>

        <View className="px-5 pb-10">
          {error ? (
            <GlassCard className="mb-4 border-red-500/40" padding="md">
              <Text className="text-red-300 text-sm mb-3">{error}</Text>
              <Button title="Coba lagi" onPress={fetchBins} size="sm" />
            </GlassCard>
          ) : null}

          {/* CTA Pickup */}
          <TouchableOpacity
            onPress={() => setShowPickupModal(true)}
            activeOpacity={0.85}
            className="mb-6"
          >
            <GlassCard highlighted padding="md">
              <View className="flex-row items-center justify-between">
                <View className="flex-1 pr-3">
                  <Text className="text-mint-bright text-lg font-bold mb-1">
                    Request Pickup
                  </Text>
                  <Text className="text-secondary-400 text-sm">
                    Jadwalkan penjemputan sampah di lokasi Anda
                  </Text>
                </View>
                <View className="bg-mint/20 p-3 rounded-full">
                  <Plus size={22} color="#34D399" />
                </View>
              </View>
            </GlassCard>
          </TouchableOpacity>

          {/* Live bin list */}
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-white text-lg font-semibold">
              Tong prioritas
            </Text>
            <TouchableOpacity onPress={() => router.push('/(tabs-user)/map')}>
              <Text className="text-mint text-sm font-medium">Lihat peta →</Text>
            </TouchableOpacity>
          </View>

          {isLoading && bins.length === 0 ? (
            <GlassCard padding="lg" className="items-center">
              <ActivityIndicator color="#10B981" />
              <Text className="text-secondary-400 text-sm mt-3">
                Memuat data IoT...
              </Text>
            </GlassCard>
          ) : topBins.length === 0 ? (
            <GlassCard padding="md">
              <Text className="text-secondary-400 text-sm text-center">
                Belum ada data tong. Pastikan seed SQL sudah dijalankan di Supabase.
              </Text>
            </GlassCard>
          ) : (
            topBins.map((bin) => {
              const dist =
                userLoc != null
                  ? calculateDistance(userLoc, bin.location)
                  : null;
              const color = getBinMarkerColor(bin.fillLevel);

              return (
                <GlassCard key={bin.id} className="mb-3" padding="md">
                  <View className="flex-row items-start justify-between mb-2">
                    <View className="flex-row items-center flex-1 pr-2">
                      <View
                        className="w-10 h-10 rounded-full items-center justify-center mr-3"
                        style={{ backgroundColor: `${color}22` }}
                      >
                        <Trash2 size={18} color={color} />
                      </View>
                      <View className="flex-1">
                        <Text className="text-white font-semibold" numberOfLines={1}>
                          {bin.name || bin.address || bin.id}
                        </Text>
                        <View className="flex-row items-center mt-0.5">
                          <MapPin size={12} color="#6B7280" />
                          <Text
                            className="text-secondary-500 text-xs ml-1 flex-1"
                            numberOfLines={1}
                          >
                            {bin.address || bin.location.address}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <StatusBadge
                      label={getBinStatusLabel(bin.fillLevel)}
                      variant={
                        bin.fillLevel >= 90
                          ? 'critical'
                          : bin.fillLevel >= 70
                            ? 'warning'
                            : 'success'
                      }
                    />
                  </View>

                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-secondary-400 text-xs">
                      Isi {formatFillLevel(bin.fillLevel)}
                    </Text>
                    {dist != null && (
                      <Text className="text-secondary-500 text-xs">
                        {dist < 1
                          ? `${Math.round(dist * 1000)} m`
                          : `${dist.toFixed(1)} km`}
                      </Text>
                    )}
                  </View>

                  <View className="h-2 rounded-full bg-forest-surface overflow-hidden">
                    <View
                      className="h-2 rounded-full"
                      style={{
                        width: `${Math.min(100, bin.fillLevel)}%`,
                        backgroundColor: color,
                      }}
                    />
                  </View>

                  {bin.fillLevel >= 90 && (
                    <View className="flex-row items-center mt-3">
                      <AlertTriangle size={14} color="#F87171" />
                      <Text className="text-red-400 text-xs ml-1.5">
                        Perlu pengangkutan segera
                      </Text>
                    </View>
                  )}
                </GlassCard>
              );
            })
          )}
        </View>
      </ScrollView>

      <RequestPickupModal
        visible={showPickupModal}
        onClose={() => setShowPickupModal(false)}
        userLocation={location}
      />
    </SafeAreaView>
  );
}
