import React from 'react';
import { View, Text, StyleSheet, ViewProps } from 'react-native';
import { Map as MapIcon } from 'lucide-react-native';

type WebMapProps = ViewProps & {
  bins?: unknown[];
  markers?: unknown[];
  initialRegion?: {
    latitude: number;
    longitude: number;
    latitudeDelta?: number;
    longitudeDelta?: number;
  };
  userLocation?: { latitude: number; longitude: number } | null;
  children?: React.ReactNode;
};

/**
 * Web placeholder — interactive OSM Leaflet is optimized for the Mobile APK.
 * (Expo web WebView/Leaflet CDN is less reliable in the phone-frame preview.)
 */
export const MapViewWrapper: React.FC<WebMapProps> = ({ style }) => {
  return (
    <View style={[styles.map, style]}>
      <View style={styles.card}>
        <MapIcon size={36} color="#001f11" />
        <Text style={styles.title}>Map is optimized for the Mobile APK</Text>
        <Text style={styles.sub}>
          Buka APK Android untuk peta OpenStreetMap interaktif (tanpa Google Maps
          API key). Di web, gunakan daftar tong / chip di layar Bins.
        </Text>
      </View>
    </View>
  );
};

export const Marker: React.FC<{
  coordinate?: { latitude: number; longitude: number };
  title?: string;
  description?: string;
  pinColor?: string;
  onPress?: () => void;
  children?: React.ReactNode;
}> = ({ title, description, onPress }) => (
  <Text style={styles.markerText} onPress={onPress}>
    {title || 'Marker'}
    {description ? ` · ${description}` : ''}
  </Text>
);

export const Callout: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <View>{children}</View>
);

const styles = StyleSheet.create({
  map: {
    flex: 1,
    backgroundColor: '#e8eef2',
    padding: 16,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(25,28,29,0.12)',
  },
  title: {
    marginTop: 14,
    fontSize: 16,
    fontWeight: '700',
    color: '#001f11',
    textAlign: 'center',
  },
  sub: {
    marginTop: 8,
    fontSize: 13,
    color: '#717972',
    textAlign: 'center',
    lineHeight: 19,
  },
  markerText: {
    color: '#414943',
    fontSize: 12,
    marginTop: 6,
  },
});
