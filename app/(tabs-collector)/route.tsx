import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Platform,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import {
  Navigation,
  MapPin,
  Clock,
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  X,
} from 'lucide-react-native';
import { OsmMap } from '@/components/OsmMap';
import { NoticeBanner } from '@/components';
import { useTaskStore } from '@/stores/taskStore';
import { openNavigation } from '@/utils/openNavigation';
import { UNIVERSITAS_IGM } from '@/constants/palembangLocations';
import { Task } from '@/types';

const C = {
  bg: '#f8f9fa',
  primary: '#001f11',
  mint: '#2ECC71',
  forest: '#0d3b2e',
  muted: '#717972',
  card: '#ffffff',
  border: 'rgba(25,28,29,0.1)',
  warn: '#F59E0B',
};

/** Prefer DB address only — never reverse-geocode for display. */
function taskAddress(task: Task): string {
  return (task.address || task.location?.address || '').trim();
}

export default function CollectorRouteScreen() {
  const router = useRouter();
  const tasks = useTaskStore((s) => s.tasks);
  const fetchTasks = useTaskStore((s) => s.fetchTasks);
  const completeTask = useTaskStore((s) => s.completeTask);
  const isLoading = useTaskStore((s) => s.isLoading);

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [completeTarget, setCompleteTarget] = useState<Task | null>(null);
  const [beforeUri, setBeforeUri] = useState<string | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const activeTasks = useMemo(
    () => tasks.filter((t) => t.status === 'in-progress' || t.status === 'new'),
    [tasks]
  );
  const nextTask = activeTasks.find((t) => t.status === 'in-progress') || activeTasks[0];

  useFocusEffect(
    useCallback(() => {
      void fetchTasks();
      void (async () => {
        try {
          if (Platform.OS === 'web') {
            setNotice('Di web, izinkan lokasi browser untuk jarak akurat.');
          }
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status !== 'granted') {
            setNotice('Izin lokasi ditolak — peta memakai pusat Palembang.');
            return;
          }
          const loc = await Location.getCurrentPositionAsync({});
          setLocation(loc);
        } catch {
          setNotice('Lokasi tidak tersedia — memakai pusat Palembang.');
        }
      })();
    }, [fetchTasks])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchTasks();
    } finally {
      setRefreshing(false);
    }
  };

  const markers = activeTasks.map((t) => ({
    id: t.id,
    latitude: t.location.latitude,
    longitude: t.location.longitude,
    title: taskAddress(t) || t.description,
    color: t.status === 'in-progress' ? '#F59E0B' : '#2ECC71',
  }));

  const distanceKm = useMemo(() => {
    if (!location || !nextTask) return null;
    const R = 6371;
    const lat1 = location.coords.latitude;
    const lon1 = location.coords.longitude;
    const lat2 = nextTask.location.latitude;
    const lon2 = nextTask.location.longitude;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }, [location, nextTask]);

  const handleNavigate = async (lat: number, lng: number, label: string) => {
    const ok = await openNavigation(lat, lng, label);
    if (!ok) setNotice('Tidak bisa membuka aplikasi peta di perangkat ini.');
  };

  const openComplete = (task: Task) => {
    setCompleteTarget(task);
    setBeforeUri(null);
    setPhotoUri(null);
    setNotice(null);
  };

  const closeComplete = () => {
    if (busy) return;
    setCompleteTarget(null);
    setBeforeUri(null);
    setPhotoUri(null);
  };

  const pickPhoto = async (kind: 'before' | 'after', fromCamera: boolean) => {
    try {
      if (fromCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          setNotice('Izin kamera diperlukan untuk foto bukti.');
          return;
        }
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          setNotice('Izin galeri diperlukan.');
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
        if (kind === 'before') setBeforeUri(result.assets[0].uri);
        else setPhotoUri(result.assets[0].uri);
      }
    } catch {
      setNotice('Gagal mengambil foto.');
    }
  };

  const handleFinish = async () => {
    if (!completeTarget) return;
    if (!beforeUri || !photoUri) {
      setNotice('Ambil foto Before dan After sebelum menyelesaikan tugas.');
      return;
    }
    setBusy(true);
    try {
      await completeTask(completeTarget.id, {
        beforeUri,
        afterUri: photoUri,
      });
      setCompleteTarget(null);
      setPhotoUri(null);
      setBeforeUri(null);
      setNotice('Tugas selesai. Before & After tersimpan · tong dikosongkan.');
      router.replace('/(tabs-collector)/dashboard');
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Gagal menyelesaikan tugas');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Rute Aktif</Text>
        <Text style={styles.sub}>
          {activeTasks.length} tugas · alamat dari database · OSM
        </Text>
      </View>

      {notice ? (
        <View style={styles.noticeWrap}>
          <NoticeBanner
            visible={!!notice}
            message={notice || ''}
            onDismiss={() => setNotice(null)}
          />
        </View>
      ) : null}

      <OsmMap
        height={260}
        style={styles.map}
        userLocation={
          location
            ? {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
              }
            : null
        }
        center={{
          latitude: nextTask?.location.latitude || UNIVERSITAS_IGM.latitude,
          longitude: nextTask?.location.longitude || UNIVERSITAS_IGM.longitude,
        }}
        markers={markers}
        zoom={UNIVERSITAS_IGM.zoom}
      />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {isLoading && activeTasks.length === 0 ? (
          <ActivityIndicator color={C.mint} style={{ marginTop: 24 }} />
        ) : activeTasks.length === 0 ? (
          <View style={styles.empty}>
            <MapPin size={36} color={C.muted} />
            <Text style={styles.emptyTitle}>Belum ada rute</Text>
            <Text style={styles.emptyBody}>
              Ambil tugas di Dashboard, lalu kembali ke sini untuk navigasi & selesai.
            </Text>
          </View>
        ) : (
          activeTasks.map((task) => {
            const addr = taskAddress(task);
            const isCompleting = completeTarget?.id === task.id;
            return (
              <View key={task.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor:
                          task.status === 'in-progress' ? '#FEF3C7' : '#D1FAE5',
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: task.status === 'in-progress' ? C.warn : C.forest,
                        fontWeight: '700',
                        fontSize: 11,
                      }}
                    >
                      {task.status === 'in-progress' ? 'BERJALAN' : 'BARU'}
                    </Text>
                  </View>
                  {nextTask?.id === task.id && distanceKm != null ? (
                    <View style={styles.metaRow}>
                      <Clock size={14} color={C.muted} />
                      <Text style={styles.meta}>
                        ~{distanceKm.toFixed(1)} km · ~
                        {Math.max(1, Math.round((distanceKm / 30) * 60))} mnt
                      </Text>
                    </View>
                  ) : null}
                </View>

                <Text style={styles.cardTitle} numberOfLines={3}>
                  {addr || 'Alamat tidak tersedia di database'}
                </Text>
                <Text style={styles.cardDesc} numberOfLines={2}>
                  {task.description}
                </Text>

                {!isCompleting ? (
                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={styles.navBtn}
                      onPress={() =>
                        handleNavigate(
                          task.location.latitude,
                          task.location.longitude,
                          addr || 'Pickup BinGo'
                        )
                      }
                    >
                      <Navigation size={18} color="#fff" />
                      <Text style={styles.navText}>Navigasi</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.photoBtn}
                      onPress={() => openComplete(task)}
                    >
                      <Camera size={18} color={C.forest} />
                      <Text style={styles.photoText}>Selesaikan</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.completePanel}>
                    <View style={styles.completeHead}>
                      <Text style={styles.completeTitle}>
                        Bukti Before & After
                      </Text>
                      <TouchableOpacity onPress={closeComplete} hitSlop={12}>
                        <X size={18} color={C.muted} />
                      </TouchableOpacity>
                    </View>

                    {(
                      [
                        ['before', beforeUri, 'Foto Before *'],
                        ['after', photoUri, 'Foto After *'],
                      ] as const
                    ).map(([kind, uri, label]) => (
                      <View key={kind} style={{ gap: 8, marginBottom: 8 }}>
                        <Text style={styles.completeTitle}>{label}</Text>
                        {uri ? (
                          <Image source={{ uri }} style={styles.preview} />
                        ) : (
                          <View style={styles.previewEmpty}>
                            <ImageIcon size={28} color={C.muted} />
                            <Text style={styles.meta}>Belum ada foto</Text>
                          </View>
                        )}
                        <View style={styles.actions}>
                          {Platform.OS !== 'web' ? (
                            <TouchableOpacity
                              style={styles.photoBtn}
                              onPress={() => pickPhoto(kind, true)}
                            >
                              <Camera size={16} color={C.forest} />
                              <Text style={styles.photoText}>Kamera</Text>
                            </TouchableOpacity>
                          ) : null}
                          <TouchableOpacity
                            style={styles.photoBtn}
                            onPress={() => pickPhoto(kind, false)}
                          >
                            <ImageIcon size={16} color={C.forest} />
                            <Text style={styles.photoText}>Galeri</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}

                    <TouchableOpacity
                      style={[styles.finishBtn, busy && { opacity: 0.7 }]}
                      disabled={busy}
                      onPress={() => {
                        if (!beforeUri || !photoUri) {
                          Alert.alert(
                            'Foto wajib',
                            'Ambil foto Before dan After dulu.'
                          );
                          return;
                        }
                        void handleFinish();
                      }}
                    >
                      {busy ? (
                        <ActivityIndicator color="#fff" />
                      ) : (
                        <>
                          <CheckCircle2 size={18} color="#fff" />
                          <Text style={styles.finishText}>Selesaikan</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10 },
  title: { fontSize: 26, fontWeight: '700', color: C.primary },
  sub: { marginTop: 4, fontSize: 13, color: C.muted },
  noticeWrap: { paddingHorizontal: 16, marginBottom: 8 },
  map: { marginHorizontal: 16, marginBottom: 8 },
  list: { padding: 16, paddingBottom: 40 },
  empty: { alignItems: 'center', padding: 32, gap: 8 },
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
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  meta: { fontSize: 12, color: C.muted },
  cardTitle: { fontSize: 16, fontWeight: '700', color: C.primary, marginBottom: 4 },
  cardDesc: { fontSize: 13, color: C.muted, marginBottom: 12, lineHeight: 18 },
  actions: { flexDirection: 'row', gap: 10 },
  navBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: C.forest,
    paddingVertical: 12,
    borderRadius: 12,
  },
  navText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  photoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#E8F5EF',
    paddingVertical: 12,
    borderRadius: 12,
  },
  photoText: { color: C.forest, fontWeight: '700', fontSize: 14 },
  completePanel: {
    marginTop: 4,
    gap: 10,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.border,
  },
  completeHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  completeTitle: { fontSize: 14, fontWeight: '700', color: C.primary },
  preview: { width: '100%', height: 180, borderRadius: 12, backgroundColor: '#eee' },
  previewEmpty: {
    height: 120,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  finishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: C.primary,
    paddingVertical: 14,
    borderRadius: 12,
    minHeight: 48,
  },
  finishText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
