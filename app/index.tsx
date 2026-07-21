import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuthStore } from '@/stores/authStore';

/**
 * Entry redirect — RBAC is owned by root _layout; this avoids the old mock landing.
 */
export default function Index() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const user = useAuthStore((s) => s.user);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: '#001a0e',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color="#10B981" />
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

  return <Redirect href="/(auth)/login" />;
}
