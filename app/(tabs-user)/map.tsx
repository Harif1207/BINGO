import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Radio, Map as MapIcon, Plus } from 'lucide-react-native';
/**
 * Platform-safe maps: Metro resolves MapViewWrapper.native.tsx (real
 * react-native-maps) on iOS/Android and MapViewWrapper.web.tsx on web.
 * Never import react-native-maps directly in this file — it crashes Expo web.
 */
import { MapViewWrapper, Marker, BinMarkerCard, NoticeBanner } from '@/components';
import { useBinStore } from '@/stores/binStore';
import { useThemeStore, getThemeColors } from '@/stores/themeStore';
import { useLanguageStore } from '@/stores/languageStore';
import { SmartBin } from '@/types';
import { PALEMBANG_CENTER } from '@/constants/palembangLocations';
import { getBinMarkerColor } from '@/utils/binHelpers';
import RequestPickupModal from './RequestPickupModal';

function markerColor(fillLevel: number) {
  if (fillLevel >= 90) return '#ba1a1a';
  if (fillLevel >= 70) return '#F59E0B';
  return '#2ECC71';
}

/** Interactive Map — web fallback + native MapView with live bins */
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
    if (Platform.OS !== 'web') getLocation();
  }, [fetchBins, subscribeToBins]);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocNotice('Izin lokasi ditolak — memakai pusat Palembang.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    } catch {
      setLocNotice('Lokasi tidak tersedia — memakai pusat Palembang.');
    }
  };

  const headerBorder =
    theme === 'dark' ? 'rgba(117, 160, 133, 0.28)' : 'rgba(25, 28, 29, 0.1)';

  // —— WEB: elegant forest/light fallback (no react-native-maps) ——
  if (Platform.OS === 'web') {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: c.bg }]} edges={['top']}>
        <View
          style={[
            styles.webHeader,
            { backgroundColor: c.bg, borderBottomColor: headerBorder },
          ]}
        >
          <Text style={[styles.webTitle, { color: c.text }]}>{t('bins')}</Text>
          <Text style={[styles.webSub, { color: c.textMuted }]}>
            {bins.length} · Palembang
          </Text>
        </View>
        <View style={styles.webBody}>
          <View
            style={[
              styles.webCard,
              {
                backgroundColor: theme === 'dark' ? c.surface : '#ffffff',
                borderColor: c.border,
              },
            ]}
          >
            <View
              style={[
                styles.webIconWrap,
                {
                  backgroundColor: theme === 'dark' ? 'rgba(46,204,113,0.12)' : c.card,
                  borderColor: c.border,
                },
              ]}
            >
              <MapIcon size={36} color={theme === 'dark' ? '#6bfe9c' : '#001f11'} />
            </View>
            <Text style={[styles.webHeadline, { color: c.text }]}>
              {t('mapOptimized')}
            </Text>
            <Text style={[styles.webCopy, { color: c.textMuted }]}>
              {t('mapOpenNative')}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.fab}
            activeOpacity={0.9}
            onPress={() => setShowPickup(true)}
          >
            <Plus size={20} color="#fff" />
            <Text style={styles.fabText}>{t('requestPickup')}</Text>
          </TouchableOpacity>
        </View>

        <RequestPickupModal
          visible={showPickup}
          onClose={() => setShowPickup(false)}
        />
      </SafeAreaView>
    );
  }

  // —— NATIVE: MapView via platform wrapper + colored markers ——
  return (
    <SafeAreaView style={[styles.root, { backgroundColor: c.bg }]} edges={['top']}>
      <View style={styles.flex}>
        <View
          style={[
            styles.nativeHeader,
            { backgroundColor: c.bg, borderBottomColor: headerBorder },
          ]}
        >
          <View style={styles.flex1}>
            <Text style={[styles.webTitle, { color: c.text }]}>{t('bins')}</Text>
            <Text style={[styles.webSub, { color: c.textMuted }]}>
              {bins.length} · Palembang · {t('iotMonitoring')}
            </Text>
          </View>
          <View
            style={[
              styles.liveChip,
              isSubscribed ? styles.liveOn : styles.liveOff,
            ]}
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
            <View
              style={[
                styles.loader,
                {
                  backgroundColor:
                    theme === 'dark'
                      ? 'rgba(0, 31, 17, 0.7)'
                      : 'rgba(248, 249, 250, 0.85)',
                },
              ]}
            >
              <ActivityIndicator color="#2ECC71" size="large" />
            </View>
          ) : null}

          <MapViewWrapper
            style={styles.flex}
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
                pinColor={
                  markerColor(bin.fillLevel) || getBinMarkerColor(bin.fillLevel)
                }
                onPress={() => setSelectedBin(bin)}
                title={bin.name || bin.id}
                description={`Isi: ${Math.round(bin.fillLevel)}%`}
              />
            ))}
          </MapViewWrapper>

          {selectedBin ? (
            <View style={styles.selectedCard}>
              <BinMarkerCard
                bin={selectedBin}
                onPress={() => setSelectedBin(null)}
              />
            </View>
          ) : null}

          <TouchableOpacity
            style={styles.fabAbsolute}
            activeOpacity={0.9}
            onPress={() => setShowPickup(true)}
          >
            <Plus size={20} color="#fff" />
            <Text style={styles.fabText}>{t('requestPickup')}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <RequestPickupModal
        visible={showPickup}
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
  webHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  webTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  webSub: {
    marginTop: 4,
    fontSize: 13,
  },
  webBody: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
    justifyContent: 'center',
  },
  webCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 28,
    alignItems: 'center',
    marginBottom: 24,
  },
  webIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  webHeadline: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 10,
    lineHeight: 26,
  },
  webCopy: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#111111',
    minHeight: 56,
    borderRadius: 8,
  },
  fabAbsolute: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#111111',
    minHeight: 56,
    borderRadius: 8,
    zIndex: 20,
  },
  fabText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  nativeHeader: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  liveOn: {
    backgroundColor: 'rgba(46, 204, 113, 0.12)',
    borderColor: 'rgba(46, 204, 113, 0.35)',
  },
  liveOff: {
    backgroundColor: 'rgba(113, 121, 114, 0.12)',
    borderColor: 'rgba(113, 121, 114, 0.35)',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center' },
  legendDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  legendLabel: { fontSize: 11 },
  errorBar: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#ffdad6',
  },
  errorText: { color: '#93000a', fontSize: 12 },
  retry: { color: '#006d37', fontSize: 12, fontWeight: '700', marginTop: 4 },
  mapWrap: { flex: 1, position: 'relative' },
  loader: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCard: {
    position: 'absolute',
    bottom: 96,
    left: 20,
    right: 20,
    zIndex: 15,
  },
});
