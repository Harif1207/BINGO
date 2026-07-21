import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  Radio,
  Inbox,
  Truck,
  CheckCircle2,
} from 'lucide-react-native';
import { GlassCard, Button, TaskCard, StatusBadge } from '@/components';
import CameraTelemetryMode from '@/components/CameraTelemetryMode';
import { useAuthStore } from '@/stores/authStore';
import { useTaskStore } from '@/stores/taskStore';
import { useBinStore } from '@/stores/binStore';
import { Task } from '@/types';
import { formatFillLevel } from '@/utils/binHelpers';

export default function CollectorDashboardScreen() {
  const user = useAuthStore((state) => state.user);

  const tasks = useTaskStore((s) => s.tasks);
  const isLoading = useTaskStore((s) => s.isLoading);
  const error = useTaskStore((s) => s.error);
  const isSubscribed = useTaskStore((s) => s.isSubscribed);
  const fetchTasks = useTaskStore((s) => s.fetchTasks);
  const subscribeToTasks = useTaskStore((s) => s.subscribeToTasks);
  const acceptTask = useTaskStore((s) => s.acceptTask);
  const completeTask = useTaskStore((s) => s.completeTask);

  const fetchBins = useBinStore((s) => s.fetchBins);
  const subscribeToBins = useBinStore((s) => s.subscribeToBins);
  const getCriticalBins = useBinStore((s) => s.getCriticalBins);

  const [selectedTab, setSelectedTab] = useState<'new' | 'in-progress' | 'completed'>(
    'new'
  );
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [telemetryTask, setTelemetryTask] = useState<Task | null>(null);

  useEffect(() => {
    fetchTasks();
    subscribeToTasks();
    fetchBins();
    subscribeToBins();
  }, [fetchTasks, subscribeToTasks, fetchBins, subscribeToBins]);

  const newTasks = tasks.filter((t) => t.status === 'new');
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress');
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const criticalBins = getCriticalBins();

  const tabTasks =
    selectedTab === 'new'
      ? newTasks
      : selectedTab === 'in-progress'
        ? inProgressTasks
        : completedTasks;

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchTasks(), fetchBins()]);
    setRefreshing(false);
  };

  const handleAcceptTask = (task: Task) => {
    Alert.alert('Terima Tugas', 'Ambil tugas ini ke antrean aktif Anda?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Terima',
        onPress: async () => {
          setBusyId(task.id);
          try {
            await acceptTask(task.id);
            setSelectedTab('in-progress');
            Alert.alert('Berhasil', 'Tugas diterima. Cek tab Aktif / Rute.');
          } catch (err) {
            Alert.alert(
              'Gagal',
              err instanceof Error ? err.message : 'Tidak bisa menerima tugas'
            );
          } finally {
            setBusyId(null);
          }
        },
      },
    ]);
  };

  const handleCompleteTask = (task: Task) => {
    setTelemetryTask(task);
  };

  const handleTelemetryConfirm = async (localUri: string) => {
    if (!telemetryTask) return;
    setBusyId(telemetryTask.id);
    try {
      await completeTask(telemetryTask.id, localUri);
      setTelemetryTask(null);
      setSelectedTab('completed');
      Alert.alert('Berhasil', 'Tugas selesai. Bukti foto tersimpan di Storage.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-forest-bg">
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#10B981"
          />
        }
      >
        <View className="px-5 pt-4 pb-6">
          <View className="flex-row items-center justify-between mb-5">
            <View className="flex-1 pr-3">
              <Text className="text-secondary-400 text-sm">Dashboard petugas</Text>
              <Text className="text-white text-2xl font-bold" numberOfLines={1}>
                {user?.name || 'Collector'}
              </Text>
            </View>
            <View
              className={`flex-row items-center px-2.5 py-1 rounded-full border ${
                isSubscribed
                  ? 'bg-mint-subtle border-mint/40'
                  : 'bg-white/5 border-white/10'
              }`}
            >
              <Radio size={12} color={isSubscribed ? '#34D399' : '#6B7280'} />
              <Text
                className={`ml-1 text-[10px] font-semibold uppercase ${
                  isSubscribed ? 'text-mint-bright' : 'text-secondary-500'
                }`}
              >
                {isSubscribed ? 'Live' : 'Sync'}
              </Text>
            </View>
          </View>

          <View className="flex-row gap-2">
            <GlassCard className="flex-1" padding="sm">
              <View className="flex-row items-center mb-1">
                <Inbox size={14} color="#38BDF8" />
                <Text className="text-secondary-400 text-xs ml-1">Baru</Text>
              </View>
              <Text className="text-white text-2xl font-bold">{newTasks.length}</Text>
            </GlassCard>
            <GlassCard className="flex-1" padding="sm">
              <View className="flex-row items-center mb-1">
                <Truck size={14} color="#FBBF24" />
                <Text className="text-secondary-400 text-xs ml-1">Aktif</Text>
              </View>
              <Text className="text-white text-2xl font-bold">
                {inProgressTasks.length}
              </Text>
            </GlassCard>
            <GlassCard className="flex-1" padding="sm">
              <View className="flex-row items-center mb-1">
                <CheckCircle2 size={14} color="#34D399" />
                <Text className="text-secondary-400 text-xs ml-1">Selesai</Text>
              </View>
              <Text className="text-white text-2xl font-bold">
                {completedTasks.length}
              </Text>
            </GlassCard>
          </View>
        </View>

        <View className="px-5 pb-10">
          {error ? (
            <GlassCard className="mb-4" padding="md">
              <Text className="text-red-300 text-sm mb-2">{error}</Text>
              <Button title="Muat ulang" size="sm" onPress={fetchTasks} />
            </GlassCard>
          ) : null}

          {criticalBins.length > 0 && (
            <GlassCard highlighted className="mb-5" padding="md">
              <View className="flex-row items-center mb-2">
                <AlertTriangle size={18} color="#F87171" />
                <Text className="ml-2 text-red-300 font-bold">Alert IoT</Text>
                <View className="ml-auto">
                  <StatusBadge
                    label={`${criticalBins.length} kritis`}
                    variant="critical"
                  />
                </View>
              </View>
              <Text className="text-secondary-400 text-xs mb-3">
                Tong ≥90% — tugas alert biasanya dibuat otomatis oleh trigger DB.
              </Text>
              {criticalBins.slice(0, 3).map((bin) => (
                <View
                  key={bin.id}
                  className="flex-row justify-between items-center py-2 border-t border-forest-border"
                >
                  <Text className="text-white text-sm flex-1" numberOfLines={1}>
                    {bin.name || bin.address}
                  </Text>
                  <Text className="text-red-400 text-sm font-semibold ml-2">
                    {formatFillLevel(bin.fillLevel)}
                  </Text>
                </View>
              ))}
            </GlassCard>
          )}

          {/* Tabs */}
          <View className="flex-row mb-4 p-1 rounded-xl bg-forest-surface border border-forest-border">
            {(
              [
                ['new', `Baru (${newTasks.length})`],
                ['in-progress', `Aktif (${inProgressTasks.length})`],
                ['completed', `Selesai (${completedTasks.length})`],
              ] as const
            ).map(([key, label]) => (
              <TouchableOpacity
                key={key}
                className={`flex-1 py-2.5 rounded-lg ${
                  selectedTab === key ? 'bg-mint/20' : ''
                }`}
                onPress={() => setSelectedTab(key)}
              >
                <Text
                  className={`text-center text-xs font-semibold ${
                    selectedTab === key ? 'text-mint-bright' : 'text-secondary-400'
                  }`}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {isLoading && tasks.length === 0 ? (
            <GlassCard padding="lg" className="items-center">
              <ActivityIndicator color="#10B981" />
              <Text className="text-secondary-400 text-sm mt-3">Memuat antrean...</Text>
            </GlassCard>
          ) : tabTasks.length === 0 ? (
            <GlassCard padding="lg" className="items-center">
              <Text className="text-secondary-400 text-sm text-center">
                {selectedTab === 'new' &&
                  'Belum ada tugas baru. Naikkan fill_level tong ≥90% di Supabase untuk uji trigger.'}
                {selectedTab === 'in-progress' && 'Tidak ada tugas aktif.'}
                {selectedTab === 'completed' && 'Belum ada tugas selesai.'}
              </Text>
            </GlassCard>
          ) : (
            tabTasks.map((task) => (
              <View key={task.id} className="mb-3">
                <TaskCard task={task} />
                {selectedTab === 'new' && (
                  <Button
                    title={busyId === task.id ? 'Memproses...' : 'Terima Tugas'}
                    onPress={() => handleAcceptTask(task)}
                    disabled={busyId === task.id}
                    isLoading={busyId === task.id}
                    className="mt-2 bg-mint"
                  />
                )}
                {selectedTab === 'in-progress' && (
                  <Button
                    title={
                      busyId === task.id
                        ? 'Memproses...'
                        : 'Kamera Telemetry & Selesaikan'
                    }
                    onPress={() => handleCompleteTask(task)}
                    disabled={busyId === task.id}
                    isLoading={busyId === task.id}
                    className="mt-2"
                    variant="outline"
                  />
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <CameraTelemetryMode
        visible={!!telemetryTask}
        taskLabel={telemetryTask?.address}
        onCancel={() => setTelemetryTask(null)}
        onConfirm={handleTelemetryConfirm}
      />
    </SafeAreaView>
  );
}
