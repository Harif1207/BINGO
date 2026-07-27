import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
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
                  <Text style={styles.waste}>
                    {request.wasteType.charAt(0).toUpperCase() +
                      request.wasteType.slice(1)}{' '}
                    Waste
                  </Text>
                  <Text style={styles.address}>{request.address}</Text>
                </View>
                <View style={styles.weightChip}>
                  <Text style={styles.weightText}>
                    {request.estimatedWeight} cm
                  </Text>
                </View>
              </View>

              <View style={styles.cardFoot}>
                <View>
                  <Text style={styles.metaLabel}>Requested</Text>
                  <Text style={styles.metaValue}>
                    {formatDate(request.createdAt)}
                  </Text>
                </View>
                {request.completedAt ? (
                  <View>
                    <Text style={styles.metaLabel}>Completed</Text>
                    <Text style={styles.metaValue}>
                      {formatDate(request.completedAt)}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.surface },
  flex: { flex: 1 },
  flex1: { flex: 1 },
  topBar: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: C.surfaceLowest,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(25, 28, 29, 0.1)',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: C.primary,
  },
  sub: {
    marginTop: 4,
    fontSize: 13,
    color: C.onVariant,
  },
  scroll: {
    padding: 20,
    paddingBottom: 40,
    gap: 12,
  },
  empty: {
    backgroundColor: C.surfaceLow,
    borderRadius: 8,
    padding: 24,
    borderWidth: 1,
    borderColor: C.outlineVar,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: C.primary,
    textAlign: 'center',
  },
  emptyBody: {
    marginTop: 8,
    fontSize: 13,
    color: C.onVariant,
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    backgroundColor: C.surfaceLowest,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: C.outlineVar,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  waste: {
    fontSize: 16,
    fontWeight: '600',
    color: C.primary,
    marginBottom: 4,
  },
  address: {
    fontSize: 13,
    color: C.onVariant,
  },
  weightChip: {
    backgroundColor: 'rgba(107, 254, 156, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  weightText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.primary,
  },
  cardFoot: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.outlineVar,
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaLabel: {
    fontSize: 11,
    color: C.outline,
    marginBottom: 2,
  },
  metaValue: {
    fontSize: 13,
    color: C.onVariant,
  },
});
