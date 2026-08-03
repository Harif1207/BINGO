import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Clock, CheckCircle, XCircle } from 'lucide-react-native';
import { useTaskStore } from '@/stores/taskStore';

const C = {
  surface: '#f8f9fa',
  primary: '#001f11',
  onVariant: '#414943',
  outline: '#717972',
  surfaceLow: '#f3f4f5',
  surfaceLowest: '#ffffff',
  mint: '#2ECC71',
  warning: '#F59E0B',
  danger: '#ba1a1a',
  outlineVar: 'rgba(193, 200, 193, 0.35)',
};

export default function UserHistoryScreen() {
  const pickupRequests = useTaskStore((state) => state.pickupRequests);
  const fetchMyPickupRequests = useTaskStore((s) => s.fetchMyPickupRequests);
  const isLoading = useTaskStore((s) => s.isLoading);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void fetchMyPickupRequests();
    }, [fetchMyPickupRequests])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchMyPickupRequests();
    } finally {
      setRefreshing(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={18} color={C.mint} />;
      case 'cancelled':
        return <XCircle size={18} color={C.danger} />;
      default:
        return <Clock size={18} color={C.warning} />;
    }
  };

  const statusColor = (status: string) => {
    if (status === 'completed') return C.mint;
    if (status === 'cancelled') return C.danger;
    return C.warning;
  };

  const formatDate = (date: Date) =>
    new Date(date).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topBar}>
        <Text style={styles.title}>Metrics</Text>
        <Text style={styles.sub}>
          {pickupRequests.length} total pickup requests
        </Text>
      </View>

      {isLoading && pickupRequests.length === 0 ? (
        <View style={styles.empty}>
          <ActivityIndicator color={C.mint} />
          <Text style={[styles.emptyBody, { marginTop: 12 }]}>Memuat riwayat…</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {pickupRequests.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>Belum ada riwayat</Text>
              <Text style={styles.emptyBody}>
                Request pickup dari Home untuk melihat aktivitas di sini.
              </Text>
            </View>
          ) : (
            pickupRequests.map((request) => (
              <View key={request.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.flex1}>
                    <View style={styles.statusRow}>
                      {getStatusIcon(request.status)}
                      <Text
                        style={[
                          styles.statusText,
                          { color: statusColor(request.status) },
                        ]}
                      >
                        {request.status}
                      </Text>
                    </View>
                    <Text style={styles.address} numberOfLines={2}>
                      {request.address}
                    </Text>
                    <Text style={styles.meta}>
                      {request.wasteType} · {request.estimatedWeight} cm ·{' '}
                      {formatDate(request.createdAt)}
                    </Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.surface },
  flex: { flex: 1 },
  flex1: { flex: 1 },
  topBar: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: C.primary,
  },
  sub: {
    marginTop: 4,
    fontSize: 13,
    color: C.outline,
  },
  scroll: { padding: 16, paddingBottom: 40 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    minHeight: 240,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: C.primary,
    marginBottom: 8,
  },
  emptyBody: {
    fontSize: 14,
    color: C.outline,
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    backgroundColor: C.surfaceLowest,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: C.outlineVar,
  },
  cardTop: { flexDirection: 'row' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  statusText: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  address: { fontSize: 15, fontWeight: '600', color: C.primary, marginBottom: 6 },
  meta: { fontSize: 12, color: C.outline },
});
