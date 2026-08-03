/**
 * Open street navigation in an external maps app (free / no Google Maps SDK key).
 * Tries Google Maps → Apple Maps → geo: → OpenStreetMap web.
 */
import { Linking, Platform } from 'react-native';

export async function openNavigation(
  latitude: number,
  longitude: number,
  label = 'Tujuan BinGo'
): Promise<boolean> {
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;

  const encoded = encodeURIComponent(label);
  const candidates =
    Platform.OS === 'ios'
      ? [
          `comgooglemaps://?daddr=${lat},${lng}&directionsmode=driving`,
          `maps://?daddr=${lat},${lng}&q=${encoded}`,
          `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${lat}%2C${lng}`,
        ]
      : Platform.OS === 'android'
        ? [
            `google.navigation:q=${lat},${lng}`,
            `geo:${lat},${lng}?q=${lat},${lng}(${encoded})`,
            `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${lat}%2C${lng}`,
          ]
        : [
            `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
            `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${lat}%2C${lng}`,
          ];

  for (const url of candidates) {
    try {
      const can = await Linking.canOpenURL(url);
      if (can || url.startsWith('https://')) {
        await Linking.openURL(url);
        return true;
      }
    } catch {
      // try next
    }
  }
  return false;
}
