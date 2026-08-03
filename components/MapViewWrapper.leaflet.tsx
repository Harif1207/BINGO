import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { PALEMBANG_CENTER } from '@/constants/palembangLocations';

/** Bin / marker input for Leaflet map (no Google Maps) */
export type MapBinInput = {
  id: string;
  name?: string;
  fillLevel?: number;
  status?: string;
  latitude?: number;
  longitude?: number;
  location?: { latitude: number; longitude: number };
  title?: string;
  color?: string;
};

type Region = {
  latitude: number;
  longitude: number;
  latitudeDelta?: number;
  longitudeDelta?: number;
};

export type MapViewWrapperProps = {
  bins?: MapBinInput[];
  markers?: MapBinInput[];
  initialRegion?: Region;
  userLocation?: { latitude: number; longitude: number } | null;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  showsUserLocation?: boolean;
};

function colorForFill(fillLevel?: number, status?: string, explicit?: string) {
  if (explicit) return explicit;
  if (status === 'critical' || status === 'full') return '#ba1a1a';
  const n = fillLevel ?? 0;
  if (n >= 90) return '#ba1a1a';
  if (n >= 70) return '#F59E0B';
  return '#2ECC71';
}

function normalizeMarkers(list: MapBinInput[]) {
  return list
    .map((b) => {
      const lat = b.latitude ?? b.location?.latitude;
      const lng = b.longitude ?? b.location?.longitude;
      if (
        lat == null ||
        lng == null ||
        !Number.isFinite(lat) ||
        !Number.isFinite(lng)
      ) {
        return null;
      }
      const title =
        b.title ||
        (b.name
          ? `${b.name}${b.fillLevel != null ? ` · ${Math.round(b.fillLevel)}%` : ''}`
          : b.id);
      return {
        id: b.id,
        lat,
        lng,
        title,
        color: colorForFill(b.fillLevel, b.status, b.color),
      };
    })
    .filter(Boolean) as {
    id: string;
    lat: number;
    lng: number;
    title: string;
    color: string;
  }[];
}

function buildLeafletHtml(
  markers: {
    id: string;
    lat: number;
    lng: number;
    title: string;
    color: string;
  }[],
  center: { latitude: number; longitude: number },
  zoom: number,
  userLocation?: { latitude: number; longitude: number } | null
) {
  const markersJson = JSON.stringify(markers);
  const userJson = userLocation
    ? JSON.stringify({
        lat: userLocation.latitude,
        lng: userLocation.longitude,
      })
    : 'null';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
  <style>
    html, body, #map { margin:0; padding:0; height:100%; width:100%; background:#e8eef2; }
    .bingo-pin {
      width: 18px; height: 18px; border-radius: 50%;
      border: 2px solid #fff; box-shadow: 0 1px 4px rgba(0,0,0,.35);
    }
    .leaflet-control-attribution { font-size: 10px !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: true, attributionControl: true })
      .setView([${center.latitude}, ${center.longitude}], ${zoom});
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    var markerLayer = L.layerGroup().addTo(map);

    function pinIcon(color) {
      return L.divIcon({
        className: '',
        html: '<div class="bingo-pin" style="background:' + color + '"></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
        popupAnchor: [0, -10]
      });
    }

    function renderMarkers(list) {
      markerLayer.clearLayers();
      var bounds = [];
      (list || []).forEach(function (m) {
        var marker = L.marker([m.lat, m.lng], { icon: pinIcon(m.color || '#2ECC71') })
          .bindPopup(m.title || m.id);
        markerLayer.addLayer(marker);
        bounds.push([m.lat, m.lng]);
      });
      var user = ${userJson};
      if (user) {
        var u = L.circleMarker([user.lat, user.lng], {
          radius: 8, color: '#1D4ED8', weight: 2, fillColor: '#3B82F6', fillOpacity: 1
        }).bindPopup('Lokasi Anda');
        markerLayer.addLayer(u);
        bounds.push([user.lat, user.lng]);
      }
      if (bounds.length > 1) {
        try { map.fitBounds(bounds, { padding: [36, 36] }); } catch (e) {}
      } else if (bounds.length === 1) {
        map.setView(bounds[0], Math.max(map.getZoom(), 14));
      }
    }

    renderMarkers(${markersJson});

    window.__BINGO_SET_MARKERS__ = function (payload) {
      try {
        var data = typeof payload === 'string' ? JSON.parse(payload) : payload;
        renderMarkers(data);
      } catch (e) {}
    };

    document.addEventListener('message', function (e) {
      window.__BINGO_SET_MARKERS__(e.data);
    });
    window.addEventListener('message', function (e) {
      window.__BINGO_SET_MARKERS__(e.data);
    });
  </script>
</body>
</html>`;
}

/**
 * OpenStreetMap + Leaflet via WebView.
 * ZERO Google Maps / react-native-maps. No API key / billing.
 */
export function MapViewWrapper({
  bins,
  markers,
  initialRegion,
  userLocation,
  style,
}: MapViewWrapperProps) {
  const [loaded, setLoaded] = useState(false);

  const resolved = useMemo(() => {
    const fromBins = normalizeMarkers(bins || []);
    const fromMarkers = normalizeMarkers(markers || []);
    return fromBins.length > 0 ? fromBins : fromMarkers;
  }, [bins, markers]);

  const center = {
    latitude: initialRegion?.latitude ?? PALEMBANG_CENTER.latitude,
    longitude: initialRegion?.longitude ?? PALEMBANG_CENTER.longitude,
  };

  const zoom = initialRegion?.latitudeDelta
    ? Math.max(
        11,
        Math.min(16, Math.round(Math.log2(360 / initialRegion.latitudeDelta)))
      )
    : 13;

  const html = useMemo(
    () => buildLeafletHtml(resolved, center, zoom, userLocation),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      JSON.stringify(resolved),
      center.latitude,
      center.longitude,
      zoom,
      userLocation?.latitude,
      userLocation?.longitude,
    ]
  );

  const injectedJavaScript = useMemo(() => {
    const payload = JSON.stringify(resolved);
    return `
      (function(){
        if (window.__BINGO_SET_MARKERS__) {
          window.__BINGO_SET_MARKERS__(${JSON.stringify(payload)});
        }
        true;
      })();
    `;
  }, [resolved]);

  return (
    <View style={[styles.root, style]}>
      {!loaded ? (
        <View style={styles.loading}>
          <ActivityIndicator color="#2ECC71" size="large" />
        </View>
      ) : null}
      <WebView
        originWhitelist={['*']}
        source={{ html }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        setSupportMultipleWindows={false}
        onLoadEnd={() => setLoaded(true)}
        injectedJavaScript={injectedJavaScript}
        allowsInlineMediaPlayback
        mixedContentMode="always"
        androidLayerType={Platform.OS === 'android' ? 'hardware' : undefined}
      />
    </View>
  );
}

/** Compatibility stubs for legacy Marker/Callout imports */
export const Marker: React.FC<{
  coordinate?: { latitude: number; longitude: number };
  title?: string;
  description?: string;
  pinColor?: string;
  onPress?: () => void;
  children?: React.ReactNode;
}> = () => null;

export const Callout: React.FC<{ children?: React.ReactNode }> = ({
  children,
}) => <>{children}</>;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    minHeight: 200,
    backgroundColor: '#e8eef2',
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    backgroundColor: 'rgba(232,238,242,0.85)',
  },
});
