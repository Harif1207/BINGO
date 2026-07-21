import React from 'react';
import MapView, {
  MapViewProps,
  Marker,
  PROVIDER_GOOGLE,
  Callout,
} from 'react-native-maps';
import { StyleSheet } from 'react-native';
import { PALEMBANG_CENTER } from '@/constants/palembangLocations';

interface MapViewWrapperProps extends MapViewProps {}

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
  map: { flex: 1 },
});

export { Marker, Callout };
