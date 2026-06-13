import { create } from 'zustand';
import { SmartBin, Location } from '@/types';

type NotificationCallback = (bin: SmartBin) => void;

interface BinState {
  bins: SmartBin[];
  selectedBin: SmartBin | null;
  isLoading: boolean;
  notificationCallbacks: NotificationCallback[];
  setBins: (bins: SmartBin[]) => void;
  updateBin: (binId: string, updates: Partial<SmartBin>) => void;
  selectBin: (binId: string | null) => void;
  getNearbyBins: (location: Location, radiusKm?: number) => SmartBin[];
  getCriticalBins: () => SmartBin[];
  registerNotificationCallback: (callback: NotificationCallback) => void;
  unregisterNotificationCallback: (callback: NotificationCallback) => void;
  emptyBin: (binId: string) => void;
}

export const useBinStore = create<BinState>((set, get) => ({
  bins: [],
  selectedBin: null,
  isLoading: false,
  notificationCallbacks: [],

  setBins: (bins) => set({ bins }),

  updateBin: (binId, updates) => {
    set((state) => {
      const updatedBins = state.bins.map((bin) =>
        bin.id === binId ? { ...bin, ...updates } : bin
      );
      
      // Check if bin reached critical level (≥90%) and trigger notifications
      const updatedBin = updatedBins.find((b) => b.id === binId);
      if (updatedBin && updatedBin.fillLevel >= 90 && updates.fillLevel !== undefined) {
        const oldBin = state.bins.find((b) => b.id === binId);
        // Only notify if it just crossed the 90% threshold
        if (oldBin && oldBin.fillLevel < 90) {
          // Trigger all registered notification callbacks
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
    const bins = get().bins;
    return bins.filter((bin) => {
      const distance = calculateDistance(location, bin.location);
      return distance <= radiusKm;
    });
  },

  getCriticalBins: () => {
    return get().bins.filter((bin) => bin.fillLevel >= 90);
  },

  registerNotificationCallback: (callback) =>
    set((state) => ({
      notificationCallbacks: [...state.notificationCallbacks, callback],
    })),

  unregisterNotificationCallback: (callback) =>
    set((state) => ({
      notificationCallbacks: state.notificationCallbacks.filter((cb) => cb !== callback),
    })),
}));

// Helper function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(loc1: Location, loc2: Location): number {
  const R = 6371; // Earth's radius in km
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
