import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Leaf } from 'lucide-react-native';
import { useAuthStore } from '@/stores/authStore';
import { ONBOARDING_KEY } from '@/lib/onboarding';

/**
 * Entry — cinematic onboarding for first visit, then login / RBAC home.
 */
export default function Index() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const user = useAuthStore((s) => s.user);
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_KEY)
      .then((v) => setOnboardingDone(v === '1'))
      .catch(() => setOnboardingDone(false));
  }, []);

  if (isLoading || onboardingDone === null) {
    return (
      <View style={styles.splash}>
        <View style={styles.glow} />
        <View style={styles.mark}>
          <Leaf size={28} color="#2ECC71" />
        </View>
        <Text style={styles.brand}>
          BinGo!<Text style={styles.mint}>.</Text>
        </Text>
        <Text style={styles.sub}>Eco-Professional · Palembang</Text>
        <ActivityIndicator color="#2ECC71" style={styles.spinner} />
      </View>
    );
  }

  if (isAuthenticated && user?.role === 'collector') {
    return <Redirect href="/(tabs-collector)/dashboard" />;
  }
  if (isAuthenticated && user?.role === 'user') {
    return <Redirect href="/(tabs-user)/home" />;
  }
  if (isAuthenticated && user?.role === 'admin') {
    return <Redirect href="/admin/dashboard" />;
  }

  if (!onboardingDone) {
    return <Redirect href="/(auth)/onboarding" />;
  }

  return <Redirect href="/(auth)/login" />;
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#001f11',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(46, 204, 113, 0.12)',
  },
  mark: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: 'rgba(46, 204, 113, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(46, 204, 113, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  brand: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.8,
  },
  mint: { color: '#2ECC71' },
  sub: {
    marginTop: 8,
    fontSize: 13,
    color: '#75a085',
  },
  spinner: { marginTop: 28 },
});
