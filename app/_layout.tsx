import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useNetworkStore } from '@/stores/networkStore';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { iotService } from '@/services/iotSimulation';
import Constants from 'expo-constants';
import NetworkBanner from '@/components/NetworkBanner';
import { View, Text } from 'react-native';
import '../global.css';

// Check if running in Expo Go
const isExpoGo = Constants.appOwnership === 'expo';

// Add global error handler for debugging
const originalConsoleError = console.error;
console.error = (...args) => {
  console.log('🚨 [ERROR CAUGHT]:', ...args);
  originalConsoleError.apply(console, args);
};

// Add uncaught exception handler
if (global.ErrorUtils) {
  const originalHandler = global.ErrorUtils.getGlobalHandler();
  global.ErrorUtils.setGlobalHandler((error, isFatal) => {
    console.log('🚨 [UNCAUGHT ERROR]:', error?.message || error, 'isFatal:', isFatal);
    console.log('🚨 [ERROR STACK]:', error?.stack);
    if (originalHandler) {
      originalHandler(error, isFatal);
    }
  });
}

export default function RootLayout() {
  const loadAllSessions = useAuthStore((state) => state.loadAllSessions);
  const user = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.role);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const initializeNetwork = useNetworkStore((state) => state.initialize);

  useEffect(() => {
    const initialize = async () => {
      try {
        console.log('[App] 🚀 Memulai BinGo! Palembang 2026...');
        
        // Load user sessions
        await loadAllSessions();
        
        // Initialize services with error handling
        iotService.start();
        
        const unsubscribeNetwork = initializeNetwork();
        
        // Initialize notifications ONLY if not in Expo Go (SDK 53 compatibility)
        if (!isExpoGo) {
          try {
            // Lazy load notification service to avoid SDK 53 errors in Expo Go
            const { notificationService } = await import('@/services/notificationService');
            await notificationService.initialize();
            console.log('✅ [App] Notification service initialized');
          } catch (error) {
            console.log('⚠️  [App] Notification init skipped:', error?.message || 'Unknown error');
          }
        } else {
          console.log('⚠️  [App] Running in Expo Go - notifications disabled (SDK 53 limitation)');
          console.log('💡 [App] To test notifications, create a Development Build');
        }

        return () => {
          try {
            iotService.stop();
            if (unsubscribeNetwork) unsubscribeNetwork();
            
            // Only cleanup notifications if not in Expo Go
            if (!isExpoGo) {
              import('@/services/notificationService')
                .then(({ notificationService }) => {
                  notificationService.cleanup();
                })
                .catch(() => {
                  // Silent fail on cleanup
                });
            }
          } catch (error) {
            console.log('⚠️  [App] Cleanup error:', error);
          }
        };
      } catch (error) {
        console.log('🚨 [App] Initialization failed:', error);
      }
    };

    initialize();
  }, []);

  // Show loading spinner while initializing
  if (isLoading) {
    return (
      <>
        <StatusBar style="auto" />
        <View className="flex-1 justify-center items-center bg-emerald-500">
          <Text className="text-white text-xl font-bold">🗂️ BinGo!</Text>
          <Text className="text-white mt-2">Loading...</Text>
        </View>
      </>
    );
  }

  // RBAC Navigation
  let initialRoute = '(auth)';
  if (isAuthenticated && user && role) {
    if (role === 'admin') {
      initialRoute = 'admin';
    } else if (role === 'user') {
      initialRoute = '(tabs-user)';
    } else if (role === 'collector') {
      initialRoute = '(tabs-collector)';
    } else {
      initialRoute = 'fallback';
    }
  }

  return (
    <>
      <StatusBar style="auto" />
      <NetworkBanner />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
        initialRouteName={initialRoute}
      >
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs-user)" />
        <Stack.Screen name="(tabs-collector)" />
        <Stack.Screen name="admin" />
      </Stack>
    </>
  );
}
