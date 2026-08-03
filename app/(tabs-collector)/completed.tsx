import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Award, CheckCircle2, Image as ImageIcon } from 'lucide-react-native';
import { useTaskStore } from '@/stores/taskStore';

const C = {
  bg: '#f8f9fa',
  primary: '#001f11',
  forest: '#0d3b2e',
  mint: '#2ECC71',
  muted: '#717972',
  card: '#ffffff',
  border: 'rgba(25,28,29,0.1)',
};

export default function CollectorCompletedScreen() {
  const tasks = useTaskStore((s) => s.tasks);
  const fetchTasks = useTaskStore((s) => s.fetchTasks);
  const isLoading = useTaskStore((s) => s.isLoading);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void fetchTasks();
    }, [fetchTasks])
  );

  const completedTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.status === 'completed')
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    [tasks]
  );

  const totalCollections = completedTasks.length;
  const withProof = completedTasks.filter((t) => !!t.proofUrl).length;

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchTasks();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Completed</Text>
        <Text style={styles.sub}>
          {completedTasks.length} tugas selesai dari database live
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.pad}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.stats}>
          <View style={styles.statsIcon}>
            <Award size={22} color="#fff" />
          </View>
          <View style={styles.flex1}>
            <Text style={styles.statsTitle}>Performa petugas</Text>
            <Text style={styles.statsLine}>
              Total selesai: {totalCollections}
            </Text>
            <Text style={styles.statsLine}>Dengan bukti foto: {withProof}</Text>
          </View>
        </View>

        {isLoading && completedTasks.length === 0 ? (
          <ActivityIndicator color={C.mint} style={{ marginTop: 32 }} />
        ) : completedTasks.length === 0 ? (
          <View style={styles.empty}>
            <CheckCircle2 size={44} color={C.mint} />
            <Text style={styles.emptyTitle}>Belum ada yang selesai</Text>
            <Text style={styles.emptyBody}>
              Selesaikan tugas dari Pickup (dengan foto) agar muncul di sini.
            </Text>
          </View>
        ) : (
          completedTasks.map((task) => (
            <View key={task.id} style={styles.card}>
              <Text style={styles.badge}>SELESAI</Text>
              <Text style={styles.cardTitle} numberOfLines={2}>
                {task.address || task.description}
              </Text>
              <Text style={styles.muted} numberOfLines={2}>
                {task.description}
              </Text>
              <Text style={styles.meta}>
                {new Date(task.createdAt).toLocaleString('id-ID')}
              </Text>
              {task.proofUrl ? (
                <Image
                  source={{ uri: task.proofUrl }}
                  style={styles.proof}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.noProof}>
                  <ImageIcon size={18} color={C.muted} />
                  <Text style={styles.muted}>Tanpa URL bukti</Text>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  flex1: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '700', color: C.primary },
  sub: { marginTop: 4, fontSize: 13, color: C.muted },
  pad: { padding: 16, paddingBottom: 40 },
  stats: {
    backgroundColor: C.forest,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    gap: 14,
    marginBottom: 16,
    alignItems: 'center',
  },
  statsIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsTitle: { color: '#fff', fontWeight: '700', fontSize: 16, marginBottom: 4 },
  statsLine: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  empty: { alignItems: 'center', padding: 36, gap: 8 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: C.primary },
  emptyBody: { fontSize: 14, color: C.muted, textAlign: 'center', lineHeight: 20 },
  card: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: C.border,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#D1FAE5',
    color: C.forest,
    overflow: 'hidden',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: C.primary, marginBottom: 4 },
  muted: { fontSize: 13, color: C.muted, lineHeight: 18 },
  meta: { fontSize: 12, color: C.muted, marginTop: 8, marginBottom: 10 },
  proof: { width: '100%', height: 160, borderRadius: 12, backgroundColor: '#EEF2F0' },
  noProof: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
});
