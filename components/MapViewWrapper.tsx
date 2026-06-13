import React from 'react';
import MapView, { MapViewProps, Marker, PROVIDER_GOOGLE, Callout } from 'react-native-maps';
import { StyleSheet, View, Text } from 'react-native';
import { PALEMBANG_CENTER } from '@/constants/palembangLocations';

interface MapViewWrapperProps extends MapViewProps {
  // Additional custom props can be added here
}

// Custom map style for a minimalist look
const customMapStyle = [
  {
    featureType: 'poi',
    elementType: 'labels',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'transit',
    elementType: 'labels',
    stylers: [{ visibility: 'off' }],
  },
];

// Default region untuk Palembang
const DEFAULT_REGION = {
  latitude: PALEMBANG_CENTER.latitude,
  longitude: PALEMBANG_CENTER.longitude,
  latitudeDelta: PALEMBANG_CENTER.latitudeDelta,
  longitudeDelta: PALEMBANG_CENTER.longitudeDelta,
};

export const MapViewWrapper: React.FC<MapViewWrapperProps> = ({
  children,
  style,
  initialRegion,
  ...props
}) => {
  return (
    <MapView
      provider={PROVIDER_GOOGLE}
      style={[styles.map, style]}
      customMapStyle={customMapStyle}
      showsUserLocation
      showsMyLocationButton
      initialRegion={initialRegion || DEFAULT_REGION}
      {...props}
    >
      {children}
    </MapView>
  );
};

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
  calloutContainer: {
    padding: 10,
    minWidth: 150,
  },
  calloutTitle: {
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 4,
  },
  calloutDescription: {
    fontSize: 12,
    color: '#666',
  },
});

export { Marker };
