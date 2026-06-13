// Service IoT Simulation untuk BinGo! Palembang
// Simulasi sensor data real-time dari tempat sampah pintar

import { Bin } from '../types';
import { PALEMBANG_LOCATIONS } from '../constants/palembangLocations';
import { useBinStore } from '../stores/binStore';

class IoTSimulationService {
  private updateInterval: NodeJS.Timeout | null = null;
  private isRunning = false;

  /**
   * Mulai simulasi IoT
   */
  start() {
    if (this.isRunning) {
      console.log('[IoT] Simulasi sudah berjalan');
      return;
    }

    console.log('[IoT] Memulai simulasi sensor tempat sampah Palembang...');
    this.isRunning = true;

    // Generate initial bins data
    this.generateBinsData();

    // Update setiap 10 detik
    this.updateInterval = setInterval(() => {
      this.updateBinsData();
    }, 10000);
  }

  /**
   * Stop simulasi IoT
   */
  stop() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.isRunning = false;
    console.log('[IoT] Simulasi dihentikan');
  }

  /**
   * Generate data awal untuk semua tempat sampah
   */
  private generateBinsData() {
    const bins: Bin[] = PALEMBANG_LOCATIONS.map((loc) => {
      return this.createBinData(loc.id, loc.latitude, loc.longitude, loc.address, loc.type);
    });

    // Update store
    useBinStore.getState().setBins(bins);
    console.log(`[IoT] Data ${bins.length} tempat sampah di Palembang berhasil dimuat`);
  }

  /**
   * Update data sensor secara periodik
   */
  private updateBinsData() {
    const currentBins = useBinStore.getState().bins;
    
    const updatedBins = currentBins.map((bin) => {
      // Simulasi perubahan fill level (naik sedikit setiap update)
      let newFillLevel = bin.fillLevel + this.getRandomIncrement();
      
      // Batasi maksimal 100%
      newFillLevel = Math.min(100, newFillLevel);
      
      // Update status berdasarkan fill level
      const newStatus: Bin['status'] =
        newFillLevel >= 90 ? 'critical' :
        newFillLevel >= 70 ? 'high' :
        newFillLevel >= 40 ? 'medium' :
        newFillLevel >= 20 ? 'low' : 'empty';

      // Simulasi perubahan battery level (turun sedikit)
      const newBatteryLevel = Math.max(20, bin.batteryLevel - Math.random() * 0.5);

      // Simulasi perubahan suhu (variasi kecil sesuai iklim Palembang)
      const baseTemp = 30; // Suhu dasar Palembang
      const newTemperature = baseTemp + Math.floor(Math.random() * 8) - 2; // 28-36°C

      return {
        ...bin,
        fillLevel: Math.floor(newFillLevel),
        status: newStatus,
        lastUpdated: new Date().toISOString(),
        batteryLevel: Math.floor(newBatteryLevel),
        temperature: newTemperature,
      };
    });

    // Update store
    useBinStore.getState().setBins(updatedBins);

    // Log critical bins
    const criticalBins = updatedBins.filter(b => b.status === 'critical');
    if (criticalBins.length > 0) {
      console.log(`[IoT] ⚠️ ${criticalBins.length} tempat sampah memerlukan perhatian segera!`);
      criticalBins.forEach(bin => {
        console.log(`  - ${bin.id}: ${bin.fillLevel}% penuh di ${bin.location.address}`);
      });
    }
  }

  /**
   * Create bin data object
   */
  private createBinData(
    id: string,
    latitude: number,
    longitude: number,
    address: string,
    type: 'residential' | 'public'
  ): Bin {
    // Generate random tapi realistis fill level
    // Public bins cenderung lebih cepat penuh
    const baseFillLevel = type === 'public' ? 40 : 20;
    const fillLevel = Math.min(100, baseFillLevel + Math.floor(Math.random() * 50));
    
    const status: Bin['status'] =
      fillLevel >= 90 ? 'critical' :
      fillLevel >= 70 ? 'high' :
      fillLevel >= 40 ? 'medium' :
      fillLevel >= 20 ? 'low' : 'empty';

    return {
      id,
      location: {
        latitude,
        longitude,
        address,
      },
      address, // backward compatibility
      fillLevel,
      status,
      lastUpdated: new Date().toISOString(),
      type,
      capacity: 120, // Kapasitas standar 120 liter
      batteryLevel: 70 + Math.floor(Math.random() * 30), // 70-100%
      temperature: 28 + Math.floor(Math.random() * 8), // 28-36°C (iklim Palembang)
      wasteTypes: ['organic', 'recyclable', 'general'] as any,
      lastEmptied: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Random dalam 7 hari terakhir
    };
  }

  /**
   * Get random increment untuk simulasi pengisian sampah
   */
  private getRandomIncrement(): number {
    // Simulasi rate pengisian yang realistis
    // Biasanya 1-3% per 10 detik (untuk demo)
    // Real world: jauh lebih lambat
    return Math.random() * 3;
  }

  /**
   * Simulasi pengosongan bin oleh collector
   */
  emptyBin(binId: string) {
    const currentBins = useBinStore.getState().bins;
    const updatedBins = currentBins.map((bin) => {
      if (bin.id === binId) {
        return {
          ...bin,
          fillLevel: 0,
          status: 'empty' as const,
          lastUpdated: new Date().toISOString(),
        };
      }
      return bin;
    });

    useBinStore.getState().setBins(updatedBins);
    console.log(`[IoT] Tempat sampah ${binId} telah dikosongkan`);
  }

  /**
   * Get bin by ID
   */
  getBin(binId: string): Bin | undefined {
    const bins = useBinStore.getState().bins;
    return bins.find(b => b.id === binId);
  }

  /**
   * Get bins by status
   */
  getBinsByStatus(status: Bin['status']): Bin[] {
    const bins = useBinStore.getState().bins;
    return bins.filter(b => b.status === status);
  }

  /**
   * Get bins by type
   */
  getBinsByType(type: 'residential' | 'public'): Bin[] {
    const bins = useBinStore.getState().bins;
    return bins.filter(b => b.type === type);
  }

  /**
   * Get bins in radius (in meters) from location
   */
  getBinsNearby(latitude: number, longitude: number, radiusMeters: number): Bin[] {
    const bins = useBinStore.getState().bins;
    
    return bins.filter(bin => {
      const distance = this.calculateDistance(
        latitude,
        longitude,
        bin.location.latitude,
        bin.location.longitude
      );
      return distance <= radiusMeters;
    });
  }

  /**
   * Calculate distance between two coordinates (in meters)
   * Using Haversine formula
   */
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371000; // Radius bumi dalam meter
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return distance;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Get status info
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      totalBins: useBinStore.getState().bins.length,
      criticalBins: this.getBinsByStatus('critical').length,
      highBins: this.getBinsByStatus('high').length,
    };
  }
}

// Export singleton instance
export const iotService = new IoTSimulationService();
export default iotService;
