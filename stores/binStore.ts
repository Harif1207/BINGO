import { create } from 'zustand';
import { SmartBin, Location } from '@/types';

interface BinState {
  bins: SmartBin[];
  selectedBin: SmartBin | null;
  isLoading: boolean;
  setBins: (bins: SmartBin[]) => void;
  updateBin: (binId: string, updates: Partial<SmartBin>) => void;
  selectBin: (binId: string | null) => void;
  getNearbyBins: (location: Location, radiusKm?: number) => SmartBin[];
  getCriticalBins: () => SmartBin[];
}

export const useBinStore = create<BinState>((set, get) => ({
  bins: [],
  selectedBin: null,
  isLoading: false,

  setBins: (bins) => set({ bins }),

  updateBin: (binId, updates) =>
    set((state) => ({
      bins: state.bins.map((bin) =>
        bin.id === binId ? { ...bin, ...updates } : bin
      ),
    })),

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
