import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '@/stores/authStore';
import { iotService } from '@/services/iotSimulation';
import '../global.css';

export default function RootLayout() {
  const loadUser = useAuthStore((state) => state.loadUser);

  useEffect(() => {
    // Load user on app start
    loadUser();

    // Start IoT simulation service
    console.log('[App] Memulai BinGo! Palembang...');
    iotService.start();

    // Cleanup on unmount
    return () => {
      iotService.stop();
    };
  }, []);

  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs-user)" />
        <Stack.Screen name="(tabs-collector)" />
      </Stack>
    </>
  );
}
