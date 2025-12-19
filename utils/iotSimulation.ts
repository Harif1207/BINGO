import { SmartBin, Task, PickupRequest, Location } from '@/types';
import { useBinStore } from '@/stores/binStore';
import { useTaskStore } from '@/stores/taskStore';

// Mock data for smart bins in a city (example: San Francisco area)
const MOCK_BINS: SmartBin[] = [
  {
    id: 'bin-001',
    location: { latitude: 37.7749, longitude: -122.4194 },
    address: '123 Market St, San Francisco, CA',
    fillLevel: 45,
    capacity: 100,
    wasteTypes: ['organic', 'recyclable'],
    lastEmptied: new Date(Date.now() - 86400000 * 2),
    status: 'active',
  },
  {
    id: 'bin-002',
    location: { latitude: 37.7849, longitude: -122.4094 },
    address: '456 Mission St, San Francisco, CA',
    fillLevel: 75,
    capacity: 100,
    wasteTypes: ['recyclable', 'general'],
    lastEmptied: new Date(Date.now() - 86400000 * 3),
    status: 'active',
  },
  {
    id: 'bin-003',
    location: { latitude: 37.7649, longitude: -122.4294 },
    address: '789 Folsom St, San Francisco, CA',
    fillLevel: 92,
    capacity: 100,
    wasteTypes: ['general'],
    lastEmptied: new Date(Date.now() - 86400000 * 5),
    status: 'active',
  },
  {
    id: 'bin-004',
    location: { latitude: 37.7949, longitude: -122.3994 },
    address: '321 Howard St, San Francisco, CA',
    fillLevel: 30,
    capacity: 100,
    wasteTypes: ['organic', 'recyclable', 'general'],
    lastEmptied: new Date(Date.now() - 86400000),
    status: 'active',
  },
  {
    id: 'bin-005',
    location: { latitude: 37.7549, longitude: -122.4394 },
    address: '654 Valencia St, San Francisco, CA',
    fillLevel: 88,
    capacity: 100,
    wasteTypes: ['recyclable'],
    lastEmptied: new Date(Date.now() - 86400000 * 4),
    status: 'active',
  },
];

class IoTSimulationService {
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning = false;

  start() {
    if (this.isRunning) return;

    // Initialize bins
    useBinStore.getState().setBins(MOCK_BINS);
    this.isRunning = true;

    // Simulate bin fill levels changing every 10 seconds
    this.intervalId = setInterval(() => {
      this.updateBinLevels();
    }, 10000);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      this.isRunning = false;
    }
  }

  private updateBinLevels() {
    const bins = useBinStore.getState().bins;
    const updateBin = useBinStore.getState().updateBin;
    const addTask = useTaskStore.getState().addTask;
    const tasks = useTaskStore.getState().tasks;

    bins.forEach((bin) => {
      // Randomly increase fill level (0-5% per update)
      const increase = Math.random() * 5;
      const newFillLevel = Math.min(100, bin.fillLevel + increase);

      // Check if bin crossed the critical threshold (90%)
      const wasCritical = bin.fillLevel >= 90;
      const isCritical = newFillLevel >= 90;

      updateBin(bin.id, { fillLevel: newFillLevel });

      // Create a priority alert task if bin just became critical
      if (!wasCritical && isCritical) {
        // Check if task already exists for this bin
        const existingTask = tasks.find(
          (task) =>
            task.type === 'smart-bin-alert' &&
            task.smartBin?.id === bin.id &&
            task.status !== 'completed'
        );

        if (!existingTask) {
          const criticalTask: Task = {
            id: `task-${Date.now()}-${bin.id}`,
            type: 'smart-bin-alert',
            location: bin.location,
            address: bin.address,
            description: `Smart Bin Alert: Bin is ${Math.round(newFillLevel)}% full and requires immediate attention`,
            priority: 'high',
            status: 'new',
            createdAt: new Date(),
            smartBin: { ...bin, fillLevel: newFillLevel },
          };

          addTask(criticalTask);
          console.log(`🚨 CRITICAL ALERT: Bin ${bin.id} is now ${Math.round(newFillLevel)}% full!`);
        }
      }
    });
  }

  // Method to manually trigger a bin to become critical (for demo purposes)
  makeBinCritical(binId: string) {
    useBinStore.getState().updateBin(binId, { fillLevel: 95 });
    this.updateBinLevels(); // Trigger alert check
  }

  // Method to reset a bin after collection
  emptyBin(binId: string) {
    useBinStore.getState().updateBin(binId, {
      fillLevel: 0,
      lastEmptied: new Date(),
    });
  }
}

export const iotService = new IoTSimulationService();
