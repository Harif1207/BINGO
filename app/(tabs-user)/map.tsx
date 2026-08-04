import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Radio, Plus, Trash2 } from 'lucide-react-native';
import { NoticeBanner, MapViewWrapper } from '@/components';
import { useBinStore } from '@/stores/binStore';
import { useThemeStore, getThemeColors } from '@/stores/themeStore';
import { useLanguageStore } from '@/stores/languageStore';
import { SmartBin } from '@/types';
import { PALEMBANG_CENTER } from '@/constants/palembangLocations';
import RequestPickupModal from './RequestPickupModal';

function markerColor(fillLevel: number) {
  if (fillLevel >= 90) return '#ba1a1a';
  if (fillLevel >= 70) return '#F59E0B';
  return '#2ECC71';
}

/**
 * Peta tong — OpenStreetMap via MapViewWrapper (WebView + Leaflet).
 * No Google Maps API key. Web shows APK-optimized placeholder.
 */
export default function UserMapScreen() {
  const bins = useBinStore((state) => state.bins);
  const isLoading = useBinStore((state) => state.isLoading);
  const error = useBinStore((state) => state.error);
  const isSubscribed = useBinStore((state) => state.isSubscribed);
  const fetchBins = useBinStore((state) => state.fetchBins);
  const subscribeToBins = useBinStore((state) => state.subscribeToBins);

  const theme = useThemeStore((s) => s.theme);
  const c = getThemeColors(theme);
  const t = useLanguageStore((s) => s.t);

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [selectedBin, setSelectedBin] = useState<SmartBin | null>(null);
  const [locNotice, setLocNotice] = useState<string | null>(null);
  const [showPickup, setShowPickup] = useState(false);

  useEffect(() => {
    fetchBins();
    subscribeToBins();
    void getLocation();
  }, [fetchBins, subscribeToBins]);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocNotice('Izin lokasi ditolak — peta memakai pusat Palembang.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    } catch {
      if (Platform.OS !== 'web') {
        setLocNotice('Lokasi tidak tersedia — memakai pusat Palembang.');
      }
    }
  };

  const headerBorder =
    theme === 'dark' ? 'rgba(117, 160, 133, 0.28)' : 'rgba(25, 28, 29, 0.1)';

  const mapBins = useMemo(
    () =>
      bins.map((b) => ({
        id: b.id,
        name: b.name,
        fillLevel: b.fillLevel,
        status: b.status,
        latitude: b.location.latitude,
        longitude: b.location.longitude,
        location: b.location,
      })),
    [bins]
  );

  const sortedBins = useMemo(
    () => [...bins].sort((a, b) => b.fillLevel - a.fillLevel),
    [bins]
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: c.bg }]} edges={['top']}>
      <View
        style={[
          styles.header,
          { backgroundColor: c.bg, borderBottomColor: headerBorder },
        ]}
      >
        <View style={styles.flex1}>
          <Text style={[styles.title, { color: c.text }]}>{t('bins')}</Text>
          <Text style={[styles.sub, { color: c.textMuted }]}>
            {bins.length} · Kampus IGM · OpenStreetMap
          </Text>
        </View>
        <View
          style={[styles.liveChip, isSubscribed ? styles.liveOn : styles.liveOff]}
        >
          <Radio size={12} color={isSubscribed ? '#2ECC71' : '#717972'} />
          <Text
            style={{
              marginLeft: 4,
              fontSize: 9,
              fontWeight: '700',
              letterSpacing: 0.8,
              color: isSubscribed ? '#2ECC71' : '#717972',
            }}
          >
            {isSubscribed ? 'LIVE' : 'SYNC'}
          </Text>
        </View>
      </View>

      <View style={styles.legendRow}>
        <Legend color="#2ECC71" label="<70%" muted={c.textMuted} />
        <Legend color="#F59E0B" label="70–89%" muted={c.textMuted} />
        <Legend color="#ba1a1a" label="≥90%" muted={c.textMuted} />
      </View>

      <NoticeBanner
        visible={!!locNotice}
        message={locNotice || ''}
        variant="info"
        onDismiss={() => setLocNotice(null)}
      />

      {error ? (
        <View style={styles.errorBar}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={fetchBins}>
            <Text style={styles.retry}>Muat ulang</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.mapWrap}>
        {isLoading && bins.length === 0 ? (
          <View style={styles.loader}>
            <ActivityIndicator color="#2ECC71" size="large" />
          </View>
        ) : (
          <MapViewWrapper
            style={styles.flex}
            bins={mapBins}
            userLocation={
              location
                ? {
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                  }
                : null
            }
            initialRegion={{
              latitude:
                selectedBin?.location.latitude ||
                location?.coords.latitude ||
                PALEMBANG_CENTER.latitude,
              longitude:
                selectedBin?.location.longitude ||
                location?.coords.longitude ||
                PALEMBANG_CENTER.longitude,
              latitudeDelta: 0.08,
              longitudeDelta: 0.08,
            }}
          />
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
        style={styles.chipBar}
      >
        {sortedBins.slice(0, 20).map((bin) => {
          const active = selectedBin?.id === bin.id;
          const color = markerColor(bin.fillLevel);
          return (
            <TouchableOpacity
              key={bin.id}
              style={[
                styles.chip,
                {
                  backgroundColor: theme === 'dark' ? c.surface : '#fff',
                  borderColor: active ? color : c.border,
                },
              ]}
              onPress={() => setSelectedBin(bin)}
              activeOpacity={0.85}
            >
              <Trash2 size={14} color={color} />
              <Text
                style={[styles.chipName, { color: c.text }]}
                numberOfLines={1}
              >
                {bin.name}
              </Text>
              <Text style={[styles.chipFill, { color }]}>
                {Math.round(bin.fillLevel)}%
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.9}
        onPress={() => setShowPickup(true)}
      >
        <Plus size={20} color="#fff" />
        <Text style={styles.fabText}>
          {selectedBin ? `Pickup · ${selectedBin.name}` : t('requestPickup')}
        </Text>
      </TouchableOpacity>

      <RequestPickupModal
        visible={showPickup}
        initialBinId={selectedBin?.id}
        onClose={() => setShowPickup(false)}
      />
    </SafeAreaView>
  );
}

function Legend({
  color,
  label,
  muted,
}: {
  color: string;
  label: string;
  muted: string;
}) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={[styles.legendLabel, { color: muted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  flex1: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: { fontSize: 20, fontWeight: '700', letterSpacing: -0.3 },
  sub: { marginTop: 4, fontSize: 13 },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  liveOn: { backgroundColor: 'rgba(46,204,113,0.15)' },
  liveOff: { backgroundColor: 'rgba(113,121,114,0.12)' },
  legendRow: {
    flexDirection: 'row',
    gap: 14,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { fontSize: 11 },
  errorBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FEE2E2',
  },
  errorText: { color: '#ba1a1a', flex: 1, fontSize: 12 },
  retry: { color: '#001f11', fontWeight: '700', fontSize: 12 },
  mapWrap: {
    flex: 1,
    marginHorizontal: 12,
    borderRadius: 16,
    overflow: 'hidden',
    minHeight: 280,
  },
  loader: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  chipBar: { maxHeight: 64, marginTop: 8 },
  chipRow: { paddingHorizontal: 12, gap: 8, alignItems: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    maxWidth: 200,
  },
  chipName: { fontSize: 12, fontWeight: '600', maxWidth: 110 },
  chipFill: { fontSize: 12, fontWeight: '800' },
  fab: {
    marginHorizontal: 16,
    marginVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#111111',
    minHeight: 56,
    borderRadius: 8,
  },
  fabText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
