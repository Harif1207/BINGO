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
    <View style={styles.fill}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#001a0e', flex: 1 },
          animation: Platform.OS === 'web' ? 'none' : 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs-user)" />
        <Stack.Screen name="(tabs-collector)" />
        <Stack.Screen name="admin" />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const checkSession = useAuthStore((s) => s.checkSession);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);

  // Force full-height dark page on web (prevents blank white canvas)
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const html = document.documentElement;
    const body = document.body;
    html.style.height = '100%';
    html.style.backgroundColor = '#0a0a0a';
    body.style.height = '100%';
    body.style.margin = '0';
    body.style.backgroundColor = '#0a0a0a';
    body.style.overflow = 'hidden';
    const root =
      document.getElementById('root') ||
      document.getElementById('__next') ||
      (document.querySelector('#root') as HTMLElement | null);
    if (root) {
      root.style.height = '100%';
      root.style.backgroundColor = '#0a0a0a';
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (isLoading) return;

    const root = segments[0];
    const inAuth = root === '(auth)';
    const inUser = root === '(tabs-user)';
    const inCollector = root === '(tabs-collector)';
    const inAdmin = root === 'admin';

    if (!isAuthenticated || !user) {
      if (root && !inAuth && root !== 'index') {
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

  const appContent = (
    <View style={styles.fill}>
      {isLoading ? loadingScreen : <AppStack />}
    </View>
  );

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
  fill: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#001a0e',
  },
  webShell: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#0a0a0a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneFrame: {
    width: 390,
    height: 844,
    backgroundColor: '#001a0e',
    borderRadius: 40,
    borderWidth: 12,
    borderColor: '#1f2937',
    overflow: 'hidden',
    position: 'relative',
  },
  nativeRoot: {
    flex: 1,
    backgroundColor: '#001a0e',
  },
  loading: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#001a0e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    color: '#ffffff',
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
