import { useEffect } from 'react';
import {
  Platform,
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '@/stores/authStore';
import '../global.css';

function AppStack() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#001a0e' },
        animation: 'fade',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs-user)" />
      <Stack.Screen name="(tabs-collector)" />
      <Stack.Screen name="admin" />
    </Stack>
  );
}

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const checkSession = useAuthStore((s) => s.checkSession);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);

  // Fast boot: session only (skip notifications/network on web)
  useEffect(() => {
    checkSession();
  }, [checkSession]);

  // RBAC
  useEffect(() => {
    if (isLoading) return;

    const root = segments[0];
    const inAuth = root === '(auth)';
    const inUser = root === '(tabs-user)';
    const inCollector = root === '(tabs-collector)';
    const inAdmin = root === 'admin';

    if (!isAuthenticated || !user) {
      if (root && root !== '(auth)' && root !== 'index') {
        router.replace('/(auth)/login');
      }
      return;
    }

    if (user.role === 'collector' && !inCollector) {
      router.replace('/(tabs-collector)/dashboard');
    } else if (user.role === 'user' && !inUser) {
      router.replace('/(tabs-user)/home');
    } else if (user.role === 'admin' && !inAdmin) {
      router.replace('/admin/dashboard');
    } else if (inAuth || root === 'index' || !root) {
      if (user.role === 'collector') router.replace('/(tabs-collector)/dashboard');
      else if (user.role === 'admin') router.replace('/admin/dashboard');
      else router.replace('/(tabs-user)/home');
    }
  }, [isAuthenticated, user, isLoading, segments, router]);

  const loadingScreen = (
    <View style={styles.loading}>
      <Text style={styles.brand}>BinGo!</Text>
      <Text style={styles.sub}>Eco-Smart Palembang</Text>
      <ActivityIndicator color="#10B981" />
    </View>
  );

  const appContent = isLoading ? loadingScreen : <AppStack />;

  if (Platform.OS === 'web') {
    return (
      <>
        <StatusBar style="light" />
        <View style={styles.webShell}>
          <View style={styles.phoneFrame}>{appContent}</View>
        </View>
      </>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <View style={styles.nativeRoot}>{appContent}</View>
    </>
  );
}

const styles = StyleSheet.create({
  webShell: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh' as unknown as number,
  },
  phoneFrame: {
    width: 390,
    height: 844,
    maxHeight: '92vh' as unknown as number,
    backgroundColor: '#001a0e',
    borderRadius: 40,
    borderWidth: 12,
    borderColor: '#1f2937',
    overflow: 'hidden',
    // @ts-expect-error web shadow
    boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
  },
  nativeRoot: {
    flex: 1,
    backgroundColor: '#001a0e',
  },
  loading: {
    flex: 1,
    backgroundColor: '#001a0e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
  },
  sub: {
    color: '#10B981',
    fontSize: 13,
    marginTop: 8,
    marginBottom: 20,
  },
});
