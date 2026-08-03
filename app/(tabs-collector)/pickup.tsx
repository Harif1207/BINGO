import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  CheckCircle2,
  MapPin,
  Navigation,
  Image as ImageIcon,
  Inbox,
} from 'lucide-react-native';
import { ConfirmModal, NoticeBanner } from '@/components';
import { useTaskStore } from '@/stores/taskStore';
import { useAuthStore } from '@/stores/authStore';
import { openNavigation } from '@/utils/openNavigation';
import { Task } from '@/types';

const C = {
  bg: '#f8f9fa',
  primary: '#001f11',
  forest: '#0d3b2e',
  mint: '#2ECC71',
  muted: '#717972',
  card: '#ffffff',
  border: 'rgba(25,28,29,0.1)',
};

export default function PickupScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const taskId = typeof params.taskId === 'string' ? params.taskId : undefined;

  const user = useAuthStore((s) => s.user);
  const tasks = useTaskStore((s) => s.tasks);
  const fetchTasks = useTaskStore((s) => s.fetchTasks);
  const acceptTask = useTaskStore((s) => s.acceptTask);
  const completeTask = useTaskStore((s) => s.completeTask);
  const isLoading = useTaskStore((s) => s.isLoading);

  const [task, setTask] = useState<Task | null>(null);
  const [beforePhoto, setBeforePhoto] = useState<string | null>(null);
  const [afterPhoto, setAfterPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmAccept, setConfirmAccept] = useState<Task | null>(null);
  const [confirmComplete, setConfirmComplete] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void fetchTasks();
    }, [fetchTasks])
  );

  useEffect(() => {
    if (!taskId) {
      setTask(null);
      return;
    }
    const found = tasks.find((t) => t.id === taskId) || null;
    setTask(found);
  }, [taskId, tasks]);

  const pendingTasks = tasks.filter((t) => t.status === 'new');
  const myActive = tasks.filter((t) => t.status === 'in-progress');

  const pickImage = async (type: 'before' | 'after', fromCamera: boolean) => {
    try {
      if (fromCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          setNotice('Izin kamera diperlukan untuk foto bukti.');
          return;
        }
      }
      const result = fromCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 0.75,
            allowsEditing: true,
            aspect: [4, 3],
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.75,
            allowsEditing: true,
            aspect: [4, 3],
          });

      if (!result.canceled && result.assets[0]?.uri) {
        if (type === 'before') setBeforePhoto(result.assets[0].uri);
        else setAfterPhoto(result.assets[0].uri);
        setNotice(`Foto ${type === 'before' ? 'sebelum' : 'sesudah'} siap.`);
      }
    } catch {
      setNotice(
        Platform.OS === 'web'
          ? 'Di web, gunakan unggah dari galeri.'
          : 'Gagal mengambil foto.'
      );
    }
  };

  const handleAccept = async (t: Task) => {
    setBusy(true);
    try {
      await acceptTask(t.id);
      try {
        const { notificationService } = await import(
          '@/services/notificationService'
        );
        await notificationService.sendPickupRequest(
          t.id,
          t.address || t.description,
          t.type
        );
      } catch {
        // non-fatal
      }
      setNotice('Tugas diterima. Buka Rute untuk navigasi.');
      router.push('/(tabs-collector)/route');
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Gagal menerima tugas');
    } finally {
      setBusy(false);
      setConfirmAccept(null);
    }
  };

  const handleComplete = async () => {
    if (!taskId || !task) return;
    if (!afterPhoto && !beforePhoto) {
      setNotice('Unggah minimal foto sesudah (bukti) sebelum selesai.');
      setConfirmComplete(false);
      return;
    }
    setBusy(true);
    try {
      await completeTask(taskId, afterPhoto || beforePhoto || undefined);
      setNotice('Pickup selesai & bukti terunggah.');
      setBeforePhoto(null);
      setAfterPhoto(null);
      router.replace('/(tabs-collector)/completed');
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Gagal menyelesaikan tugas');
    } finally {
      setBusy(false);
      setConfirmComplete(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchTasks();
    } finally {
      setRefreshing(false);
    }
  };

  // —— Detail mode: foto + selesai ——
  if (taskId) {
    return (
      <SafeAreaView style={styles.root} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Bukti Pickup</Text>
          <Text style={styles.sub}>{task?.address || 'Memuat tugas…'}</Text>
        </View>
        {notice ? (
          <View style={styles.pad}>
            <NoticeBanner
              visible
              message={notice}
              onDismiss={() => setNotice(null)}
            />
          </View>
        ) : null}

        {!task ? (
          <View style={styles.center}>
            {isLoading ? (
              <ActivityIndicator color={C.mint} />
            ) : (
              <Text style={styles.muted}>Tugas tidak ditemukan. Kembali ke daftar.</Text>
            )}
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.pad}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{task.description}</Text>
              <Text style={styles.muted}>{task.address}</Text>
              <TouchableOpacity
                style={styles.navBtn}
                onPress={() =>
                  openNavigation(
                    task.location.latitude,
                    task.location.longitude,
                    task.address || 'Pickup'
                  )
                }
              >
                <Navigation size={18} color="#fff" />
                <Text style={styles.navText}>Navigasi ke lokasi</Text>
              </TouchableOpacity>
            </View>

            {(['before', 'after'] as const).map((type) => {
              const uri = type === 'before' ? beforePhoto : afterPhoto;
              return (
                <View key={type} style={styles.card}>
                  <Text style={styles.cardTitle}>
                    Foto {type === 'before' ? 'Sebelum' : 'Sesudah'}
                    {type === 'after' ? ' *' : ''}
                  </Text>
                  {uri ? (
                    <Image source={{ uri }} style={styles.photo} />
                  ) : (
                    <View style={styles.photoPlaceholder}>
                      <ImageIcon size={28} color={C.muted} />
                      <Text style={styles.muted}>Belum ada foto</Text>
                    </View>
                  )}
                  <View style={styles.row}>
                    {Platform.OS !== 'web' ? (
                      <TouchableOpacity
                        style={styles.secondaryBtn}
                        onPress={() => pickImage(type, true)}
                      >
                        <Camera size={16} color={C.forest} />
                        <Text style={styles.secondaryText}>Kamera</Text>
                      </TouchableOpacity>
                    ) : null}
                    <TouchableOpacity
                      style={styles.secondaryBtn}
                      onPress={() => pickImage(type, false)}
                    >
                      <ImageIcon size={16} color={C.forest} />
                      <Text style={styles.secondaryText}>Galeri</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}

            <TouchableOpacity
              style={[styles.primaryBtn, busy && { opacity: 0.6 }]}
              disabled={busy}
              onPress={() => setConfirmComplete(true)}
            >
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <CheckCircle2 size={18} color="#fff" />
                  <Text style={styles.primaryText}>Selesaikan & Upload</Text>
                </>
              )}
            </TouchableOpacity>
          </ScrollView>
        )}

        <ConfirmModal
          visible={confirmComplete}
          title="Selesaikan pickup?"
          message="Foto bukti akan diunggah ke Supabase Storage, lalu tugas ditandai selesai."
          confirmLabel="Ya, Selesai"
          onConfirm={handleComplete}
          onCancel={() => setConfirmComplete(false)}
        />
      </SafeAreaView>
    );
  }

  // —— List mode: tugas dari Supabase ——
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Pickup</Text>
        <Text style={styles.sub}>
          Antrian live · {pendingTasks.length} baru · {myActive.length} berjalan
        </Text>
      </View>
      {notice ? (
        <View style={styles.pad}>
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
        {isLoading && tasks.length === 0 ? (
          <ActivityIndicator color={C.mint} style={{ marginTop: 40 }} />
        ) : pendingTasks.length === 0 && myActive.length === 0 ? (
          <View style={styles.center}>
            <Inbox size={40} color={C.muted} />
            <Text style={styles.emptyTitle}>Tidak ada pickup</Text>
            <Text style={styles.muted}>
              Request warga & alert tong penuh muncul di sini secara realtime.
            </Text>
          </View>
        ) : (
          <>
            {myActive.map((t) => (
              <View key={t.id} style={styles.card}>
                <Text style={styles.badgeActive}>BERJALAN</Text>
                <Text style={styles.cardTitle}>{t.address || t.description}</Text>
                <Text style={styles.muted}>{t.description}</Text>
                <View style={styles.row}>
                  <TouchableOpacity
                    style={styles.navBtn}
                    onPress={() => router.push('/(tabs-collector)/route')}
                  >
                    <MapPin size={16} color="#fff" />
                    <Text style={styles.navText}>Rute</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() =>
                      router.push({
                        pathname: '/(tabs-collector)/pickup',
                        params: { taskId: t.id },
                      })
                    }
                  >
                    <Camera size={16} color={C.forest} />
                    <Text style={styles.secondaryText}>Foto</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
            {pendingTasks.map((t) => (
              <View key={t.id} style={styles.card}>
                <Text style={styles.badgeNew}>BARU</Text>
                <Text style={styles.cardTitle}>{t.address || t.description}</Text>
                <Text style={styles.muted}>{t.description}</Text>
                <Text style={styles.meta}>
                  Prioritas {t.priority} ·{' '}
                  {new Date(t.createdAt).toLocaleString('id-ID')}
                </Text>
                <TouchableOpacity
                  style={[styles.primaryBtn, busy && { opacity: 0.6 }]}
                  disabled={busy}
                  onPress={() => setConfirmAccept(t)}
                >
                  <Text style={styles.primaryText}>Ambil Tugas</Text>
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      <ConfirmModal
        visible={!!confirmAccept}
        title="Ambil tugas ini?"
        message={
          confirmAccept
            ? `${confirmAccept.address || confirmAccept.description}\n\nSLA 1 jam dimulai setelah Anda menerima.`
            : ''
        }
        confirmLabel="Ya, Ambil"
        onConfirm={() => confirmAccept && handleAccept(confirmAccept)}
        onCancel={() => setConfirmAccept(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '700', color: C.primary },
  sub: { marginTop: 4, fontSize: 13, color: C.muted },
  pad: { padding: 16, paddingBottom: 40 },
  center: { alignItems: 'center', padding: 40, gap: 8 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: C.primary },
  muted: { fontSize: 13, color: C.muted, lineHeight: 18, textAlign: 'center' },
  card: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: C.border,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: C.primary,
    marginBottom: 6,
    textAlign: 'left',
  },
  meta: { fontSize: 12, color: C.muted, marginVertical: 8 },
  badgeNew: {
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
  badgeActive: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    overflow: 'hidden',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  row: { flexDirection: 'row', gap: 10, marginTop: 12 },
  primaryBtn: {
    marginTop: 12,
    backgroundColor: C.forest,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  navBtn: {
    flex: 1,
    backgroundColor: C.forest,
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  navText: { color: '#fff', fontWeight: '700' },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#E8F5EF',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryText: { color: C.forest, fontWeight: '700' },
  photo: { width: '100%', height: 180, borderRadius: 12, marginTop: 8 },
  photoPlaceholder: {
    height: 140,
    borderRadius: 12,
    backgroundColor: '#EEF2F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    gap: 6,
  },
});
