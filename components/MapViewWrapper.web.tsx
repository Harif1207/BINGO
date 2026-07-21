import React from 'react';
import { View, Text, StyleSheet, ViewProps } from 'react-native';

/**
 * Web stub — react-native-maps is native-only and crashes the web bundle.
 */
type WebMapProps = ViewProps & {
  initialRegion?: {
    latitude: number;
    longitude: number;
    latitudeDelta?: number;
    longitudeDelta?: number;
  };
  children?: React.ReactNode;
};

export const MapViewWrapper: React.FC<WebMapProps> = ({
  style,
  children,
  ...props
}) => {
  return (
    <View style={[styles.map, style]} {...props}>
      <Text style={styles.title}>Peta (Web Preview)</Text>
      <Text style={styles.sub}>
        Maps penuh tersedia di Android / iOS. Gunakan Expo Go atau device untuk peta live.
      </Text>
      <View style={styles.list}>{children}</View>
    </View>
  );
};

/** Minimal Marker stub so screens keep compiling on web */
export const Marker: React.FC<{
  coordinate?: { latitude: number; longitude: number };
  title?: string;
  description?: string;
  pinColor?: string;
  onPress?: () => void;
  children?: React.ReactNode;
}> = ({ title, description, pinColor = '#10B981', onPress }) => (
  <View style={styles.markerRow}>
    <View style={[styles.dot, { backgroundColor: pinColor }]} />
    <Text style={styles.markerText} onPress={onPress}>
      {title || 'Marker'}
      {description ? ` · ${description}` : ''}
    </Text>
  </View>
);

export const Callout: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <View>{children}</View>
);

const styles = StyleSheet.create({
  map: {
    flex: 1,
    backgroundColor: '#072e1c',
    padding: 16,
    justifyContent: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  sub: {
    color: '#9CA3AF',
    fontSize: 12,
    marginBottom: 12,
    lineHeight: 18,
  },
  list: {
    maxHeight: 280,
  },
  markerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  markerText: {
    color: '#D1D5DB',
    fontSize: 12,
    flex: 1,
  },
});
