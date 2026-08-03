import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ShieldCheck,
  LogOut,
  MessageSquare,
  Radio,
  Trash2,
} from 'lucide-react-native';
import { ConfirmModal, NoticeBanner } from '@/components';
import { OsmMap } from '@/components/OsmMap';
import { useAuthStore } from '@/stores/authStore';
import { useBinStore } from '@/stores/binStore';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { PALEMBANG_CENTER } from '@/constants/palembangLocations';

type ComplaintRow = {
  id: string;
  user_name: string | null;
  description: string;
  status: string;
  created_at: string;
  photo_url: string | null;
};

const C = {
  bg: '#f8f9fa',
  primary: '#001f11',
  forest: '#0d3b2e',
  mint: '#2ECC71',
  muted: '#717972',
  card: '#ffffff',
  border: 'rgba(25,28,29,0.1)',
  danger: '#ba1a1a',
};

/**
 * Admin — live monitoring + complaints only (no mock collectors / PIN queue).
 */
export default function AdminDashboardScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const bins = useBinStore((s) => s.bins);
  const fetchBins = useBinStore((s) => s.fetchBins);
  const subscribeToBins = useBinStore((s) => s.subscribeToBins);
  const isSubscribed = useBinStore((s) => s.isSubscribed);

  const [tab, setTab] = useState<'monitoring' | 'complaints'>('monitoring');
  const [complaints, setComplaints] = useState<ComplaintRow[]>([]);
  const [loadingComplaints, setLoadingComplaints] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  useEffect(() => {
    void fetchBins();
    subscribeToBins();
  }, [fetchBins, subscribeToBins]);

  const loadComplaints = async () => {
    if (!isSupabaseConfigured) return;
    setLoadingComplaints(true);
    try {
      const { data, error } = await supabase
        .from('complaints')
        .select('id,user_name,description,status,created_at,photo_url')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setComplaints((data as ComplaintRow[]) ?? []);
    } catch (e) {
      setNotice(
        e instanceof Error ? e.message : 'Gagal memuat pengaduan (cek RLS admin)'
      );
    } finally {
      setLoadingComplaints(false);
    }
  };

  useEffect(() => {
    if (tab === 'complaints') void loadComplaints();
  }, [tab]);

  const critical = bins.filter((b) => b.fillLevel >= 90);
  const markers = bins.map((b) => ({
    id: b.id,
    latitude: b.location.latitude,
    longitude: b.location.longitude,
    title: `${b.name} · ${b.fillLevel}%`,
    color: b.fillLevel >= 90 ? '#ba1a1a' : b.fillLevel >= 70 ? '#F59E0B' : '#2ECC71',
  }));

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchBins();
      if (tab === 'complaints') await loadComplaints();
    } finally {
      setRefreshing(false);
    }
  };

  const resolveComplaint = async (id: string) => {
    setResolvingId(id);
    try {
      const { error } = await supabase
        .from('complaints')
        .update({
          status: 'resolved',
          resolved_at: new Date().toISOString(),
        } as never)
        .eq('id', id);
      if (error) throw error;
      setComplaints((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: 'resolved' } : c))
      );
      setNotice('Pengaduan ditandai selesai.');
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Gagal update pengaduan');
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.flex1}>
          <View style={styles.brandRow}>
            <ShieldCheck size={22} color={C.mint} />
            <Text style={styles.title}>Admin BinGo!</Text>
          </View>
          <Text style={styles.sub}>
            {user?.name || 'Admin'} · {isSubscribed ? 'Realtime ON' : 'Realtime…'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => setConfirmLogout(true)}
        >
          <LogOut size={18} color={C.danger} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === 'monitoring' && styles.tabActive]}
          onPress={() => setTab('monitoring')}
        >
          <Radio size={16} color={tab === 'monitoring' ? '#fff' : C.muted} />
          <Text style={[styles.tabText, tab === 'monitoring' && styles.tabTextActive]}>
            Monitoring IoT
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'complaints' && styles.tabActive]}
          onPress={() => setTab('complaints')}
        >
          <MessageSquare
            size={16}
            color={tab === 'complaints' ? '#fff' : C.muted}
          />
          <Text style={[styles.tabText, tab === 'complaints' && styles.tabTextActive]}>
            Pengaduan
          </Text>
        </TouchableOpacity>
      </View>

      {notice ? (
        <View style={styles.padH}>
          <NoticeBanner
            visible
            message={notice}
            onDismiss={() => setNotice(null)}
          />
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.pad}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {tab === 'monitoring' ? (
          <>
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statNum}>{bins.length}</Text>
                <Text style={styles.statLabel}>Tong live</Text>
              </View>
              <View style={[styles.statCard, critical.length ? styles.statWarn : null]}>
                <Text style={styles.statNum}>{critical.length}</Text>
                <Text style={styles.statLabel}>Kritis ≥90%</Text>
              </View>
            </View>

            <Text style={styles.section}>Peta tong (OpenStreetMap)</Text>
            <OsmMap
              height={280}
              markers={markers}
              center={{
                latitude: PALEMBANG_CENTER.latitude,
                longitude: PALEMBANG_CENTER.longitude,
              }}
              zoom={12}
            />

            <Text style={[styles.section, { marginTop: 16 }]}>Daftar isi tong</Text>
            {bins.length === 0 ? (
              <Text style={styles.muted}>Belum ada data bin — cek seed / bridge.</Text>
            ) : (
              bins
                .slice()
                .sort((a, b) => b.fillLevel - a.fillLevel)
                .slice(0, 12)
                .map((b) => (
                  <View key={b.id} style={styles.binRow}>
                    <Trash2
                      size={18}
                      color={b.fillLevel >= 90 ? C.danger : C.forest}
                    />
                    <View style={styles.flex1}>
                      <Text style={styles.binName}>{b.name}</Text>
                      <Text style={styles.muted}>{b.id}</Text>
                    </View>
                    <Text
                      style={[
                        styles.fill,
                        { color: b.fillLevel >= 90 ? C.danger : C.forest },
                      ]}
                    >
                      {b.fillLevel}%
                    </Text>
                  </View>
                ))
            )}
          </>
        ) : loadingComplaints && complaints.length === 0 ? (
          <ActivityIndicator color={C.mint} style={{ marginTop: 40 }} />
        ) : complaints.length === 0 ? (
          <View style={styles.empty}>
            <MessageSquare size={36} color={C.muted} />
            <Text style={styles.emptyTitle}>Belum ada pengaduan</Text>
            <Text style={styles.muted}>
              Pengaduan warga dari app akan muncul di sini (live DB).
            </Text>
          </View>
        ) : (
          complaints.map((c) => (
            <View key={c.id} style={styles.card}>
              <Text
                style={[
                  styles.badge,
                  c.status === 'resolved' ? styles.badgeDone : styles.badgeOpen,
                ]}
              >
                {c.status.toUpperCase()}
              </Text>
              <Text style={styles.cardTitle}>
                {c.user_name || 'Warga'} ·{' '}
                {new Date(c.created_at).toLocaleString('id-ID')}
              </Text>
              <Text style={styles.body}>{c.description}</Text>
              {c.status !== 'resolved' ? (
                <TouchableOpacity
                  style={styles.resolveBtn}
                  disabled={resolvingId === c.id}
                  onPress={() => resolveComplaint(c.id)}
                >
                  {resolvingId === c.id ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.resolveText}>Tandai selesai</Text>
                  )}
                </TouchableOpacity>
              ) : null}
            </View>
          ))
        )}
      </ScrollView>

      <ConfirmModal
        visible={confirmLogout}
        title="Logout admin?"
        message="Anda akan keluar dari panel admin."
        confirmLabel="Logout"
        destructive
        onConfirm={async () => {
          setConfirmLogout(false);
          await logout();
          router.replace('/(auth)/login');
        }}
        onCancel={() => setConfirmLogout(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  flex1: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 22, fontWeight: '700', color: C.primary },
  sub: { marginTop: 4, fontSize: 12, color: C.muted },
  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#EEF2F0',
  },
  tabActive: { backgroundColor: C.forest },
  tabText: { fontWeight: '700', color: C.muted, fontSize: 13 },
  tabTextActive: { color: '#fff' },
  padH: { paddingHorizontal: 16 },
  pad: { padding: 16, paddingBottom: 40 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statCard: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: C.border,
  },
  statWarn: { backgroundColor: '#FEF3C7' },
  statNum: { fontSize: 24, fontWeight: '800', color: C.primary },
  statLabel: { fontSize: 12, color: C.muted, marginTop: 2 },
  section: {
    fontSize: 14,
    fontWeight: '700',
    color: C.primary,
    marginBottom: 8,
  },
  binRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.card,
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: C.border,
  },
  binName: { fontWeight: '600', color: C.primary },
  fill: { fontWeight: '800', fontSize: 16 },
  muted: { fontSize: 13, color: C.muted, lineHeight: 18 },
  empty: { alignItems: 'center', padding: 40, gap: 8 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: C.primary },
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
    overflow: 'hidden',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  badgeOpen: { backgroundColor: '#FEE2E2', color: C.danger },
  badgeDone: { backgroundColor: '#D1FAE5', color: C.forest },
  cardTitle: { fontWeight: '700', color: C.primary, marginBottom: 6 },
  body: { fontSize: 14, color: C.muted, lineHeight: 20 },
  resolveBtn: {
    marginTop: 12,
    backgroundColor: C.forest,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  resolveText: { color: '#fff', fontWeight: '700' },
});
