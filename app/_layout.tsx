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
import { useThemeStore, getThemeColors } from '@/stores/themeStore';
import { AndroidPhoneFrame } from '@/components/AndroidPhoneFrame';
import '../global.css';

/** Shared screens outside role tabs — never bounce these */
const SHARED_ROOTS = new Set([
  'edit-profile',
  'settings',
  'fallback',
  'auth',
]);

function AppStack({ bg }: { bg: string }) {
  return (
    <View style={[styles.fill, { backgroundColor: bg }]}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: bg, flex: 1 },
          animation: Platform.OS === 'web' ? 'none' : 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs-user)" />
        <Stack.Screen name="(tabs-collector)" />
        <Stack.Screen name="admin" />
        <Stack.Screen name="edit-profile" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="fallback" />
        <Stack.Screen name="auth" />
      </Stack>
    </View>
  );
}

function homeForRole(role: string | undefined) {
  if (role === 'collector') return '/(tabs-collector)/dashboard';
  if (role === 'admin') return '/admin/dashboard';
  return '/(tabs-user)/home';
}

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const checkSession = useAuthStore((s) => s.checkSession);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const theme = useThemeStore((s) => s.theme);
  const colors = getThemeColors(theme);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const html = document.documentElement;
    const body = document.body;
    html.style.height = '100%';
    html.style.backgroundColor = colors.desk;
    body.style.height = '100%';
    body.style.margin = '0';
    body.style.backgroundColor = colors.desk;
    body.style.overflow = 'hidden';
    const root =
      document.getElementById('root') ||
      (document.querySelector('#root') as HTMLElement | null);
    if (root) {
      root.style.height = '100%';
      root.style.backgroundColor = colors.desk;
    }
    // NativeWind class dark mode
    if (theme === 'dark') html.classList.add('dark');
    else html.classList.remove('dark');
  }, [colors.desk, theme]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { notificationService } = await import(
          '@/services/notificationService'
        );
        if (!active) return;
        await notificationService.initialize();

        const { useBinStore } = await import('@/stores/binStore');
        const onCritical = (bin: {
          id: string;
          address?: string;
          location?: { address?: string };
          fillLevel: number;
        }) => {
          void notificationService.sendCriticalBinAlert(
            bin.id,
            bin.address || bin.location?.address || bin.id,
            bin.fillLevel
          );
        };
        useBinStore.getState().registerNotificationCallback(onCritical);

        // Kalau tong sudah penuh saat buka app — tetap kirim notif (bukan hanya saat "naik lewat 90%")
        await useBinStore.getState().fetchBins();
        if (!active) return;
        for (const bin of useBinStore.getState().getCriticalBins()) {
          onCritical(bin);
        }
      } catch (e) {
        console.warn('[Notifications] skip init:', e);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  /**
   * Master routing — logout + bounce fix:
   * - Unauth outside (auth) → login
   * - Auth on (auth)/index only → role home
   * - Shared routes (edit-profile, settings) always allowed when auth
   * - Do NOT force-redirect when already inside correct role area OR shared roots
   */
  useEffect(() => {
    if (isLoading) return;

    const root = segments[0] as string | undefined;
    const inAuth = root === '(auth)';
    const inUser = root === '(tabs-user)';
    const inCollector = root === '(tabs-collector)';
    const inAdmin = root === 'admin';
    const isShared = !!root && SHARED_ROOTS.has(root);
    const isIndex = !root || root === 'index';

    if (!isAuthenticated || !user) {
      if (root && !inAuth && root !== 'index') {
        router.replace('/(auth)/login');
      }
      return;
    }

    // Authenticated: only redirect FROM auth/index — never bounce shared screens
    if (inAuth || isIndex) {
      router.replace(homeForRole(user.role));
      return;
    }

    // Already on shared screen (edit-profile etc.) — allow
    if (isShared) return;

    // Soft role guard: only if user landed on the WRONG role group
    if (user.role === 'collector' && (inUser || inAdmin)) {
      router.replace('/(tabs-collector)/dashboard');
    } else if (user.role === 'user' && (inCollector || inAdmin)) {
      router.replace('/(tabs-user)/home');
    } else if (user.role === 'admin' && (inUser || inCollector)) {
      router.replace('/admin/dashboard');
    }
  }, [isAuthenticated, user, isLoading, segments, router]);

  const loadingScreen = (
    <View style={[styles.loading, { backgroundColor: colors.bg }]}>
      <Text style={[styles.brand, { color: colors.text }]}>BinGo!</Text>
      <Text style={[styles.sub, { color: colors.mint }]}>Eco-Smart Palembang</Text>
      <ActivityIndicator color={colors.mint} />
    </View>
  );

  const appContent = (
    <View style={[styles.fill, { backgroundColor: colors.bg }]}>
      {isLoading ? loadingScreen : <AppStack bg={colors.bg} />}
    </View>
  );

  if (Platform.OS === 'web') {
    return (
      <>
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
        <AndroidPhoneFrame screenBg={colors.bg} deskBg={colors.desk}>
          {appContent}
        </AndroidPhoneFrame>
      </>
    );
  }

  return (
    <>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <View style={[styles.nativeRoot, { backgroundColor: colors.bg }]}>
        {appContent}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  nativeRoot: {
    flex: 1,
  },
  loading: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontSize: 28,
    fontWeight: '700',
  },
  sub: {
    fontSize: 13,
    marginTop: 8,
    marginBottom: 20,
  },
});
