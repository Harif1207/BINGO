import React, { useMemo } from 'react';
import { Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { WebView } from 'react-native-webview';
import { PALEMBANG_CENTER } from '@/constants/palembangLocations';

export type OsmMapMarker = {
  id: string;
  latitude: number;
  longitude: number;
  title?: string;
  color?: string;
};

type OsmMapProps = {
  markers?: OsmMapMarker[];
  userLocation?: { latitude: number; longitude: number } | null;
  center?: { latitude: number; longitude: number };
  zoom?: number;
  style?: ViewStyle;
  height?: number | string | null;
};

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHtml(
  markers: OsmMapMarker[],
  center: { latitude: number; longitude: number },
  zoom: number,
  userLocation?: { latitude: number; longitude: number } | null
) {
  const markerJs = markers
    .map((m) => {
      const color = m.color || '#10B981';
      const title = escapeHtml(m.title || m.id);
      return `L.circleMarker([${m.latitude},${m.longitude}],{radius:9,color:'#fff',weight:2,fillColor:'${color}',fillOpacity:0.95}).addTo(map).bindPopup(${JSON.stringify(title)});`;
    })
    .join('\n');

  const userJs = userLocation
    ? `L.circleMarker([${userLocation.latitude},${userLocation.longitude}],{radius:8,color:'#2563EB',weight:2,fillColor:'#3B82F6',fillOpacity:1}).addTo(map).bindPopup('Lokasi Anda');`
    : '';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin:0; padding:0; height:100%; width:100%; background:#e8eef2; }
    .leaflet-control-attribution { font-size:10px; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: true }).setView([${center.latitude}, ${center.longitude}], ${zoom});
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);
    ${userJs}
    ${markerJs}
    var group = [];
    map.eachLayer(function(l){ if (l.getLatLng) group.push(l); });
    if (group.length > 1) {
      try { map.fitBounds(L.featureGroup(group).getBounds().pad(0.25)); } catch(e) {}
    }
  </script>
</body>
</html>`;
}

/**
 * Free interactive map (OpenStreetMap + Leaflet) — no Google Maps API key.
 * Works on web + native via WebView.
 */
export function OsmMap({
  markers = [],
  userLocation,
  center,
  zoom = 13,
  style,
  height = 280,
}: OsmMapProps) {
  const mapCenter = center || {
    latitude: PALEMBANG_CENTER.latitude,
    longitude: PALEMBANG_CENTER.longitude,
  };

  const html = useMemo(
    () => buildHtml(markers, mapCenter, zoom, userLocation),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      markers,
      mapCenter.latitude,
      mapCenter.longitude,
      zoom,
      userLocation?.latitude,
      userLocation?.longitude,
    ]
  );

  const wrapStyle = [
    styles.wrap,
    height != null ? { height: height as number } : { flex: 1 },
    style,
  ];

  if (Platform.OS === 'web') {
    return (
      <View style={wrapStyle}>
        <iframe
          title="BinGo OSM Map"
          srcDoc={html}
          style={{ border: 'none', width: '100%', height: '100%' }}
          sandbox="allow-scripts allow-same-origin"
        />
      </View>
    );
  }

  return (
    <View style={wrapStyle}>
      <WebView
        originWhitelist={['*']}
        source={{ html }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        setSupportMultipleWindows={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 16,
    backgroundColor: '#e8eef2',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
