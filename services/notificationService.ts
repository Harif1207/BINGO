import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import * as Device from 'expo-device';

// CRITICAL: Check if we're in Expo Go (SDK 53+ removed remote notifications)
const isExpoGo = Constants.appOwnership === 'expo';
const isRealDevice = Device.isDevice;

// Configure how notifications are handled when app is in foreground
// IMPORTANT: Skip ALL notification setup in Expo Go to prevent SDK 53 errors
if (!isExpoGo) {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    console.log('✅ [Notifications] Handler configured (Development Build)');
  } catch (error) {
    console.log('⚠️  [Notifications] Handler setup failed:', error instanceof Error ? error.message : String(error));
  }
} else {
  console.log('⚠️  [Notifications] Module loaded in Expo Go - remote notifications disabled (SDK 53)');
}

export class NotificationService {
  private static instance: NotificationService;
  private notificationListener: any;
  private responseListener: any;
  private isEnabled: boolean = false;
  private lastCriticalAlertAt = new Map<string, number>();

  private constructor() {}

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async initialize() {
    // CRITICAL SAFETY CHECK: Skip ALL notification operations in Expo Go (SDK 53+)
    // Even calling permission APIs can trigger warnings in Expo Go
    if (isExpoGo) {
      console.log('⚠️  [Notifications] Running in Expo Go - notifications disabled (SDK 53 limitation)');
      console.log('💡 [Notifications] To test notifications, create a Development Build');
      console.log('📖 More info: https://docs.expo.dev/develop/development-builds/introduction/');
      this.isEnabled = false;
      return false;
    }

    // Only proceed if on real device and NOT Expo Go
    if (!isRealDevice) {
      console.log('[Notifications] Skipping on simulator/emulator');
      this.isEnabled = false;
      return false;
    }

    try {
      // Request permissions with safety wrapper
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.warn('[Notifications] Permission not granted');
        this.isEnabled = false;
        return false;
      }

      // Get push token (only for real builds, not Expo Go)
      await this.registerForPushNotifications();

      // Configure notification channel for Android
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#059669',
        });

        // Create critical alerts channel
        await Notifications.setNotificationChannelAsync('critical', {
          name: 'Critical Alerts',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 500, 250, 500],
          lightColor: '#EF4444',
        });
      }

      // Set up notification categories with actions
      await this.setupNotificationCategories();

      // Listen for notifications
      this.setupListeners();

      this.isEnabled = true;
      console.log('✅ [Notifications] Initialized successfully');
      return true;
    } catch (error) {
      console.error('❌ [Notifications] Initialization error:', error);
      console.log('💡 [Notifications] App will continue without notifications');
      this.isEnabled = false;
      return false;
    }
  }

  /**
   * Register for push notifications (SAFE for Expo Go SDK 53+)
   * This will NOT crash if running in Expo Go
   */
  private async registerForPushNotifications(): Promise<string | null> {
    // CRITICAL: Skip push token registration in Expo Go (SDK 53+ limitation)
    if (isExpoGo) {
      console.log('⚠️  [Push Token] Skipping in Expo Go (SDK 53 removed this feature)');
      console.log('💡 [Push Token] Create a Development Build to test push notifications');
      return null;
    }

    // Only proceed on real device
    if (!isRealDevice) {
      console.log('[Push Token] Skipping on simulator/emulator');
      return null;
    }

    try {
      // Safely attempt to get Expo push token with comprehensive error handling
      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas?.projectId || 'bingo-palembang-2026',
      });
      
      const token = tokenData?.data;
      if (token) {
        console.log('✅ [Push Token] Registered successfully');
        // TODO: Send this token to your backend server
        // await sendTokenToBackend(token);
        return token;
      } else {
        console.log('⚠️  [Push Token] No token returned');
        return null;
      }
    } catch (error: any) {
      // Gracefully handle any errors without crashing the app
      console.warn('⚠️  [Push Token] Registration failed (non-critical):', error?.message || error);
      console.log('💡 [Push Token] App will continue without remote notifications');
      // NEVER throw error - return null to prevent app crash
      return null;
    }
  }

  private async setupNotificationCategories() {
    // Category for critical bin alerts (for collectors)
    await Notifications.setNotificationCategoryAsync('critical-bin', [
      {
        identifier: 'take-now',
        buttonTitle: 'Ambil Sekarang',
        options: {
          opensAppToForeground: true,
        },
      },
      {
        identifier: 'view-route',
        buttonTitle: 'Lihat Rute',
        options: {
          opensAppToForeground: true,
        },
      },
    ]);

    // Category for pickup requests (for collectors)
    await Notifications.setNotificationCategoryAsync('pickup-request', [
      {
        identifier: 'accept-pickup',
        buttonTitle: 'Terima',
        options: {
          opensAppToForeground: true,
        },
      },
      {
        identifier: 'view-details',
        buttonTitle: 'Lihat Detail',
        options: {
          opensAppToForeground: true,
        },
      },
    ]);

    // Category for users
    await Notifications.setNotificationCategoryAsync('pickup-status', [
      {
        identifier: 'track-status',
        buttonTitle: 'Lacak Status',
        options: {
          opensAppToForeground: true,
        },
      },
    ]);
  }

  private setupListeners() {
    // Listen for incoming notifications
    this.notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log('[Notification] Received:', notification);
      }
    );

    // Listen for user interactions with notifications
    this.responseListener = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const { notification, actionIdentifier } = response;
        const data = notification.request.content.data;

        console.log('[Notification] Response:', actionIdentifier, data);

        // Handle different actions
        const taskIdParam =
          typeof data.taskId === 'string' || typeof data.taskId === 'number'
            ? String(data.taskId)
            : undefined;

        switch (actionIdentifier) {
          case 'take-now':
          case 'accept-pickup':
            // Navigate to pickup screen with task ID
            if (taskIdParam) {
              router.push({
                pathname: '/(tabs-collector)/pickup',
                params: { taskId: taskIdParam },
              });
            }
            break;

          case 'view-route':
            router.push('/(tabs-collector)/route');
            break;

          case 'view-details':
            if (taskIdParam) {
              router.push({
                pathname: '/(tabs-collector)/dashboard',
                params: { selectedTask: taskIdParam },
              });
            }
            break;

          case 'track-status':
            router.push('/(tabs-user)/history');
            break;

          default:
            // Default tap action (no button pressed)
            if (data.screen) {
              router.push(data.screen as any);
            }
            break;
        }
      }
    );
  }

  /** Generic local notification (safe in Expo Go — silently skips). */
  async notifyLocal(title: string, body: string, data?: Record<string, unknown>) {
    if (!this.isEnabled || isExpoGo) {
      console.log('[Notifications] notifyLocal skipped (Expo Go / disabled)');
      return;
    }
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: data ?? {},
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.MAX,
        },
        trigger: null,
      });
    } catch (error) {
      console.error('[Notifications] notifyLocal error:', error);
    }
  }

  /** SLA breach reminder for collectors (fires at 60m, 90m, 120m, …). */
  async sendSlaBreachAlert(taskAddress: string, overdueMinutes: number) {
    await this.notifyLocal(
      '⏰ Peringatan SLA',
      `Tugas melebihi batas waktu (~${overdueMinutes} menit)! Segera selesaikan.\n${taskAddress}`,
      { type: 'sla-breach', screen: '/(tabs-collector)/dashboard' }
    );
  }

  async sendCriticalBinAlert(binId: string, address: string, fillLevel: number) {
    const now = Date.now();
    const last = this.lastCriticalAlertAt.get(binId) ?? 0;
    // Hindari spam tiap realtime tick — max 1x / 3 menit per tong
    if (now - last < 3 * 60 * 1000) {
      console.log('[Notifications] Critical alert cooldown', binId);
      return;
    }
    this.lastCriticalAlertAt.set(binId, now);

    const body = `${address}\nLevel: ${fillLevel}% — segera ambil!`;

    // Selalu tampilkan di dalam app (APK / Expo) supaya sidang tetap terlihat
    Alert.alert('Tong Penuh!', body, [{ text: 'OK' }]);

    if (isExpoGo || !this.isEnabled) {
      console.log(
        '[Notifications] Tray skip —',
        isExpoGo ? 'Expo Go' : 'permission/init off',
        '(Alert in-app sudah ditampilkan)'
      );
      return;
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Darurat! Tong Sampah Penuh',
          body,
          data: {
            type: 'critical-bin',
            binId,
            taskId: `task-${binId}-${Date.now()}`,
            screen: '/(tabs-collector)/route',
          },
          categoryIdentifier: 'critical-bin',
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.MAX,
          ...(Platform.OS === 'android' ? { channelId: 'critical' } : {}),
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('[Notifications] Error sending critical bin alert:', error);
    }
  }

  async sendPickupRequest(requestId: string, address: string, wasteType: string) {
    if (!this.isEnabled || isExpoGo) {
      console.log('[Notifications] Skipping pickup request (Expo Go)');
      return;
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '📦 Permintaan Pickup Baru',
          body: `${address}\nJenis: ${wasteType}`,
          data: {
            type: 'pickup-request',
            requestId,
            taskId: `task-${requestId}`,
            screen: '/(tabs-collector)/dashboard',
          },
          categoryIdentifier: 'pickup-request',
          sound: 'default',
        },
        trigger: null,
      });
    } catch (error) {
      console.error('[Notifications] Error sending pickup request:', error);
    }
  }

  async sendPickupStatusUpdate(
    userId: string,
    status: string,
    collectorName?: string
  ) {
    if (!this.isEnabled || isExpoGo) {
      console.log('[Notifications] Skipping status update (Expo Go)');
      return;
    }

    try {
      let title = '📦 Update Status Pickup';
      let body = '';

      switch (status) {
        case 'assigned':
          body = `Sopir ${collectorName} ditugaskan untuk pickup Anda!`;
          break;
        case 'in-progress':
          body = `Sopir ${collectorName} sedang menuju lokasi Anda`;
          break;
        case 'completed':
          body = 'Pickup selesai! Terima kasih telah berkontribusi 🌱';
          break;
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: {
            type: 'pickup-status',
            userId,
            screen: '/(tabs-user)/history',
          },
          categoryIdentifier: 'pickup-status',
          sound: 'default',
        },
        trigger: null,
      });
    } catch (error) {
      console.error('[Notifications] Error sending pickup status update:', error);
    }
  }

  async sendOfflineSyncComplete(itemsCount: number) {
    if (!this.isEnabled || isExpoGo) {
      console.log('[Notifications] Skipping sync complete notification (Expo Go)');
      return;
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '✅ Sinkronisasi Selesai',
          body: `${itemsCount} permintaan berhasil disinkronkan`,
          data: { type: 'sync-complete' },
        },
        trigger: null,
      });
    } catch (error) {
      console.error('[Notifications] Error sending sync notification:', error);
    }
  }

  async sendBingoPointsEarned(points: number, reason: string) {
    if (!this.isEnabled || isExpoGo) {
      console.log('[Notifications] Skipping points notification (Expo Go)');
      return;
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🎉 BinGo Points Diterima!',
          body: `+${points} poin dari ${reason}`,
          data: {
            type: 'points-earned',
            screen: '/(tabs-user)/profile',
          },
        },
        trigger: null,
      });
    } catch (error) {
      console.error('[Notifications] Error sending points notification:', error);
    }
  }

  cleanup() {
    // Only cleanup if listeners exist
    if (this.notificationListener) {
      try {
        this.notificationListener.remove();
      } catch (error) {
        console.log('[Notifications] Cleanup listener error (safe to ignore)');
      }
    }
    if (this.responseListener) {
      try {
        this.responseListener.remove();
      } catch (error) {
        console.log('[Notifications] Cleanup response listener error (safe to ignore)');
      }
    }
    console.log('[Notifications] Cleanup complete');
  }
}

export const notificationService = NotificationService.getInstance();
