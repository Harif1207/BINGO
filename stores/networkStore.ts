import { create } from 'zustand';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PickupRequest } from '@/types';

interface PendingQueueItem {
  id: string;
  type: 'pickup-request' | 'complaint' | 'profile-update';
  data: any;
  timestamp: Date;
  retryCount: number;
}

interface NetworkState {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  pendingQueue: PendingQueueItem[];
  isSyncing: boolean;
  
  // Methods
  initialize: () => void;
  setConnectionStatus: (connected: boolean, reachable: boolean | null) => void;
  addToQueue: (item: Omit<PendingQueueItem, 'id' | 'timestamp' | 'retryCount'>) => Promise<void>;
  syncQueue: () => Promise<void>;
  removeFromQueue: (id: string) => void;
  loadQueue: () => Promise<void>;
  saveQueue: () => Promise<void>;
}

const QUEUE_STORAGE_KEY = 'offline_queue';

export const useNetworkStore = create<NetworkState>((set, get) => ({
  isConnected: true,
  isInternetReachable: true,
  pendingQueue: [],
  isSyncing: false,

  initialize: () => {
    try {
      console.log('[Network] 🌐 Initializing network monitoring...');
      
      // Load persisted queue
      get().loadQueue().catch(err => {
        console.log('[Network] ⚠️  Queue load error:', err instanceof Error ? err.message : String(err));
      });

      // Listen to network changes
      const unsubscribe = NetInfo.addEventListener((state) => {
        try {
          const wasOffline = !get().isConnected;
          const isNowOnline = state.isConnected ?? false;

          get().setConnectionStatus(
            state.isConnected ?? false,
            state.isInternetReachable ?? null
          );

          // Auto-sync when coming back online
          if (wasOffline && isNowOnline && get().pendingQueue.length > 0) {
            console.log('[Network] 📡 Back online! Starting auto-sync...');
            setTimeout(() => {
              get().syncQueue().catch(err => {
                console.log('[Network] ⚠️  Sync error:', err instanceof Error ? err.message : String(err));
              });
            }, 1000);
          }
        } catch (error) {
          console.log('[Network] ⚠️  Event handler error:', error instanceof Error ? error.message : String(error));
        }
      });

      console.log('[Network] ✅ Network monitoring initialized');
      return unsubscribe;
    } catch (error) {
      console.log('[Network] 🚨 Initialization error:', error instanceof Error ? error.message : String(error));
      // Return no-op function to prevent crashes
      return () => {};
    }
  },

  setConnectionStatus: (connected, reachable) => {
    set({ isConnected: connected, isInternetReachable: reachable });
  },

  addToQueue: async (item) => {
    const queueItem: PendingQueueItem = {
      ...item,
      id: `queue-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      retryCount: 0,
    };

    set((state) => ({
      pendingQueue: [...state.pendingQueue, queueItem],
    }));

    await get().saveQueue();
    console.log('[Queue] Added item:', queueItem.type);
  },

  syncQueue: async () => {
    const { pendingQueue, isConnected, isSyncing } = get();

    if (!isConnected || isSyncing || pendingQueue.length === 0) {
      return;
    }

    set({ isSyncing: true });
    console.log(`[Queue] Syncing ${pendingQueue.length} items...`);

    const failedItems: PendingQueueItem[] = [];

    for (const item of pendingQueue) {
      try {
        // Process based on type
        switch (item.type) {
          case 'pickup-request':
            // In production, this would call the actual API
            // await api.createPickupRequest(item.data);
            console.log('[Queue] Synced pickup request:', item.id);
            break;

          case 'complaint':
            // await api.createComplaint(item.data);
            console.log('[Queue] Synced complaint:', item.id);
            break;

          case 'profile-update':
            // await api.updateProfile(item.data);
            console.log('[Queue] Synced profile update:', item.id);
            break;
        }

        // Remove from queue on success
        get().removeFromQueue(item.id);
      } catch (error) {
        console.error('[Queue] Failed to sync item:', item.id, error);
        
        // Retry logic
        if (item.retryCount < 3) {
          failedItems.push({ ...item, retryCount: item.retryCount + 1 });
        } else {
          console.log('[Queue] Max retries reached for item:', item.id);
          // Keep in queue but mark as failed
          failedItems.push(item);
        }
      }
    }

    set({ 
      pendingQueue: failedItems,
      isSyncing: false 
    });

    await get().saveQueue();
    console.log('[Queue] Sync complete. Remaining items:', failedItems.length);
  },

  removeFromQueue: (id) => {
    set((state) => ({
      pendingQueue: state.pendingQueue.filter((item) => item.id !== id),
    }));
  },

  loadQueue: async () => {
    try {
      const stored = await AsyncStorage.getItem(QUEUE_STORAGE_KEY);
      if (stored) {
        const queue = JSON.parse(stored);
        // Convert date strings back to Date objects
        const parsedQueue = queue.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp),
        }));
        set({ pendingQueue: parsedQueue });
        console.log('[Queue] Loaded', parsedQueue.length, 'items from storage');
      }
    } catch (error) {
      console.error('[Queue] Failed to load queue:', error);
    }
  },

  saveQueue: async () => {
    try {
      const { pendingQueue } = get();
      await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(pendingQueue));
    } catch (error) {
      console.error('[Queue] Failed to save queue:', error);
    }
  },
}));
