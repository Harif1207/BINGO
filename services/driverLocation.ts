import * as Location from 'expo-location';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

/**
 * Thesis-safe driver ping: grab GPS once and write profiles.lat/lng.
 * Never throws to caller — fire-and-forget so UI stays responsive.
 */
export function publishDriverLocation(userId: string | undefined | null): void {
  if (!userId || !isSupabaseConfigured) return;

  void (async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;

      const { error } = await supabase
        .from('profiles')
        .update({ lat, lng, updated_at: new Date().toISOString() } as never)
        .eq('id', userId);

      if (error) {
        console.warn('[DriverLocation]', error.message);
      }
    } catch (e) {
      console.warn('[DriverLocation]', e);
    }
  })();
}
