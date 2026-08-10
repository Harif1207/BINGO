import { create } from 'zustand';
import { RealtimeChannel } from '@supabase/supabase-js';
import { SmartBin, Location } from '@/types';
import { Database } from '@/types/database';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { THESIS_BIN_ID } from '@/constants/palembangLocations';

type SmartBinRow = Database['public']['Tables']['smart_bins']['Row'];
type NotificationCallback = (bin: SmartBin) => void;

/** Thesis scope: hanya 1 tong UIGM. */
export function isIgmCampusBin(
  row: Pick<SmartBinRow, 'id' | 'name' | 'address'> | SmartBin
): boolean {
  if ('id' in row && row.id === THESIS_BIN_ID) return true;
  const haystack = `${row.name ?? ''} ${'address' in row ? row.address ?? '' : ''} ${
    'location' in row && row.location?.address ? row.location.address : ''
  }`.toUpperCase();
  return haystack.includes('UIGM') || haystack.includes('INDO GLOBAL');
}

interface BinState {
  bins: SmartBin[];
  selectedBin: SmartBin | null;
  isLoading: boolean;
  error: string | null;
  isSubscribed: boolean;
  notificationCallbacks: NotificationCallback[];
  _channel: RealtimeChannel | null;

  fetchBins: () => Promise<void>;
  subscribeToBins: () => void;
  unsubscribeFromBins: () => void;
  setBins: (bins: SmartBin[]) => void;
  updateBin: (binId: string, updates: Partial<SmartBin>) => void;
  selectBin: (binId: string | null) => void;
  getNearbyBins: (location: Location, radiusKm?: number) => SmartBin[];
  getCriticalBins: () => SmartBin[];
  getTopCriticalOrNearby: (location?: Location | null, limit?: number) => SmartBin[];
  registerNotificationCallback: (callback: NotificationCallback) => void;
  unregisterNotificationCallback: (callback: NotificationCallback) => void;
  emptyBin: (binId: string) => void;
  clearError: () => void;
}

function mapRowToSmartBin(row: SmartBinRow): SmartBin {
  const fillLevel = row.fill_level ?? 0;
  let status: SmartBin['status'] = row.status;
  if (fillLevel >= 90) status = 'critical';
  else if (row.status === 'full') status = 'full';
  else if (fillLevel >= 70) status = 'high';
  else if (fillLevel >= 40) status = 'medium';
  else if (fillLevel > 0) status = 'low';
  else status = 'empty';

  return {
    id: row.id,
    name: row.name,
    address: row.address,
    location: {
      latitude: row.latitude,
      longitude: row.longitude,
      address: row.address,
    },
    fillLevel,
    capacity: row.capacity,
    batteryLevel: row.battery_level ?? undefined,
    temperature: row.temperature != null ? Number(row.temperature) : undefined,
    wasteTypes: row.waste_types ?? undefined,
    status,
    type: row.type === 'residential' ? 'residential' : 'public',
    lastUpdated: row.last_updated,
    lastEmptied: row.last_emptied ? new Date(row.last_emptied) : undefined,
  };
}

export function calculateDistance(loc1: Location, loc2: Location): number {
  const R = 6371;
  const dLat = toRad(loc2.latitude - loc1.latitude);
  const dLon = toRad(loc2.longitude - loc1.longitude);
  const lat1 = toRad(loc1.latitude);
  const lat2 = toRad(loc2.latitude);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export const useBinStore = create<BinState>((set, get) => ({
  bins: [],
  selectedBin: null,
  isLoading: false,
  error: null,
  isSubscribed: false,
  notificationCallbacks: [],
  _channel: null,

  clearError: () => set({ error: null }),

  fetchBins: async () => {
    if (!isSupabaseConfigured) {
      set({
        error: 'Supabase belum dikonfigurasi',
        isLoading: false,
        bins: [],
      });
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const { data, error } = await supabase
        .from('smart_bins')
        .select('*')
        .eq('id', THESIS_BIN_ID)
        .order('fill_level', { ascending: false });

      if (error) throw error;

      // Fallback: kalau migrasi 010 belum dijalankan, cari 1 tong UIGM
      let rows = data ?? [];
      if (rows.length === 0) {
        const { data: fallback } = await supabase
          .from('smart_bins')
          .select('*')
          .or('name.ilike.%UIGM%,address.ilike.%UIGM%,address.ilike.%Indo Global%')
          .order('fill_level', { ascending: false })
          .limit(1);
        rows = fallback ?? [];
      }

      const bins = rows.filter(isIgmCampusBin).map(mapRowToSmartBin).slice(0, 1);
      set({ bins, isLoading: false, error: null });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal memuat data tempat sampah';
      console.error('[BinStore] fetchBins:', message);
      set({ error: message, isLoading: false });
    }
  },

  subscribeToBins: () => {
    if (!isSupabaseConfigured) return;

    const existing = get()._channel;
    if (existing) {
      return;
    }

    const channel = supabase
      .channel('smart-bins-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'smart_bins',
        },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as Partial<SmartBinRow>;
            if (oldRow.id) {
              set((state) => ({
                bins: state.bins.filter((b) => b.id !== oldRow.id),
                selectedBin:
                  state.selectedBin?.id === oldRow.id ? null : state.selectedBin,
              }));
            }
            return;
          }

          const row = payload.new as SmartBinRow;
          if (!row?.id) return;
          // Abaikan update tong selain titik UIGM thesis
          if (row.id !== THESIS_BIN_ID && !isIgmCampusBin(row)) return;
          // Hanya simpan 1 tong di state
          if (row.id !== THESIS_BIN_ID && get().bins.every((b) => b.id !== row.id)) {
            // Abaikan tong baru selain thesis id jika sudah ada tong thesis
            if (get().bins.some((b) => b.id === THESIS_BIN_ID)) return;
          }

          const mapped = mapRowToSmartBin(row);
          const oldBin = get().bins.find((b) => b.id === mapped.id);

          set((state) => {
            const exists = state.bins.some((b) => b.id === mapped.id);
            const bins = exists
              ? state.bins.map((b) => (b.id === mapped.id ? mapped : b))
              : [mapped, ...state.bins];

            return {
              bins,
              selectedBin:
                state.selectedBin?.id === mapped.id ? mapped : state.selectedBin,
            };
          });

          // Notify when crossing critical threshold
          if (
            mapped.fillLevel >= 90 &&
            oldBin &&
            oldBin.fillLevel < 90
          ) {
            get().notificationCallbacks.forEach((cb) => {
              try {
                cb(mapped);
              } catch (e) {
                console.error('[BinStore] notification callback:', e);
              }
            });
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          set({ isSubscribed: true });
          console.log('[BinStore] Realtime subscribed');
        }
        if (status === 'CHANNEL_ERROR') {
          set({
            isSubscribed: false,
            error: 'Koneksi realtime gagal. Data mungkin tidak live.',
          });
        }
      });

    set({ _channel: channel });
  },

  unsubscribeFromBins: () => {
    const channel = get()._channel;
    if (channel) {
      supabase.removeChannel(channel);
    }
    set({ _channel: null, isSubscribed: false });
  },

  setBins: (bins) => set({ bins }),

  updateBin: (binId, updates) => {
    set((state) => {
      const updatedBins = state.bins.map((bin) =>
        bin.id === binId ? { ...bin, ...updates } : bin
      );

      const updatedBin = updatedBins.find((b) => b.id === binId);
      if (updatedBin && updatedBin.fillLevel >= 90 && updates.fillLevel !== undefined) {
        const oldBin = state.bins.find((b) => b.id === binId);
        if (oldBin && oldBin.fillLevel < 90) {
          state.notificationCallbacks.forEach((callback) => {
            try {
              callback(updatedBin);
            } catch (error) {
              console.error('Notification callback error:', error);
            }
          });
        }
      }

      return { bins: updatedBins };
    });
  },

  emptyBin: (binId) => {
    set((state) => ({
      bins: state.bins.map((bin) =>
        bin.id === binId
          ? { ...bin, fillLevel: 0, status: 'active', lastEmptied: new Date() }
          : bin
      ),
    }));
  },

  selectBin: (binId) =>
    set((state) => ({
      selectedBin: binId
        ? state.bins.find((bin) => bin.id === binId) || null
        : null,
    })),

  getNearbyBins: (location, radiusKm = 5) => {
    return get().bins.filter((bin) => {
      const distance = calculateDistance(location, bin.location);
      return distance <= radiusKm;
    });
  },

  getCriticalBins: () => get().bins.filter((bin) => bin.fillLevel >= 90),

  getTopCriticalOrNearby: (location, limit = 3) => {
    const bins = [...get().bins];
    bins.sort((a, b) => {
      // Critical first, then by fill level, then by distance if location known
      if (a.fillLevel >= 90 && b.fillLevel < 90) return -1;
      if (b.fillLevel >= 90 && a.fillLevel < 90) return 1;
      if (b.fillLevel !== a.fillLevel) return b.fillLevel - a.fillLevel;
      if (location) {
        return (
          calculateDistance(location, a.location) -
          calculateDistance(location, b.location)
        );
      }
      return 0;
    });
    return bins.slice(0, limit);
  },

  registerNotificationCallback: (callback) =>
    set((state) => ({
      notificationCallbacks: [...state.notificationCallbacks, callback],
    })),

  unregisterNotificationCallback: (callback) =>
    set((state) => ({
      notificationCallbacks: state.notificationCallbacks.filter(
        (cb) => cb !== callback
      ),
    })),
}));
