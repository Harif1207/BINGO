import { create } from 'zustand';
import { RealtimeChannel } from '@supabase/supabase-js';
import { Task, PickupRequest, SmartBin } from '@/types';
import { Database } from '@/types/database';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useBinStore } from '@/stores/binStore';

type TaskRow = Database['public']['Tables']['tasks']['Row'];

type TaskRowWithPickup = TaskRow & {
  pickup_requests?: { address: string | null } | null;
};

function resolveTaskAddress(row: TaskRowWithPickup): string {
  const fromPickup = row.pickup_requests?.address?.trim();
  if (fromPickup) return fromPickup;
  return (row.address ?? '').trim();
}

/** Parse BIN_ID from citizen request text, e.g. "... (bin-igm-01)" */
function binIdFromTaskText(...parts: Array<string | null | undefined>): string | null {
  for (const part of parts) {
    if (!part) continue;
    const match = part.match(/\((bin-[a-zA-Z0-9-]+)\)/i) || part.match(/\b(bin-[a-zA-Z0-9-]+)\b/i);
    if (match?.[1]) return match[1].toLowerCase();
  }
  return null;
}

function mapRowToTask(row: TaskRowWithPickup): Task {
  return {
    id: row.id,
    type: row.type,
    location: {
      latitude: row.latitude,
      longitude: row.longitude,
      address: resolveTaskAddress(row) || undefined,
    },
    address: resolveTaskAddress(row),
    description: row.description,
    priority: row.priority,
    status: row.status,
    createdAt: new Date(row.created_at),
    binId: row.smart_bin_id ?? binIdFromTaskText(row.description, row.address, resolveTaskAddress(row)) ?? undefined,
    proofUrl: row.proof_url ?? undefined,
    smartBin: row.smart_bin_id
      ? ({ id: row.smart_bin_id } as SmartBin)
      : undefined,
  };
}

interface TaskState {
  tasks: Task[];
  pickupRequests: PickupRequest[];
  isLoading: boolean;
  error: string | null;
  newRequestsCount: number;
  isSubscribed: boolean;
  _channel: RealtimeChannel | null;

  fetchTasks: () => Promise<void>;
  fetchMyPickupRequests: () => Promise<void>;
  subscribeToTasks: () => void;
  unsubscribeFromTasks: () => void;
  acceptTask: (taskId: string) => Promise<void>;
  completeTask: (
    taskId: string,
    proofs?:
      | string
      | {
          beforeUri?: string;
          afterUri?: string;
          /** @deprecated use afterUri */
          proofLocalUri?: string;
        }
  ) => Promise<void>;
  createPickupRequest: (input: {
    address: string;
    wasteType: 'organic' | 'recyclable' | 'hazardous' | 'general';
    /** Thesis: Tinggi Volume Sampah (cm) — stored in estimated_weight column */
    volumeHeightCm: number;
    latitude: number;
    longitude: number;
    /** Wajib: foto sampah dari kamera warga */
    photoLocalUri: string;
  }) => Promise<PickupRequest>;

  // Local helpers (pickup modal / legacy screens — until Phase 5 writes to Supabase)
  addTask: (task: Task) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  addPickupRequest: (request: PickupRequest) => void;
  updatePickupRequest: (requestId: string, updates: Partial<PickupRequest>) => void;
  assignPickupToCollector: (
    requestId: string,
    collectorId: string,
    collectorName: string
  ) => void;
  completePickupRequest: (requestId: string, photoVerification?: unknown) => void;
  clearNewRequestsCount: () => void;
  getTasksByStatus: (status: Task['status']) => Task[];
  getRequestsByStatus: (status: PickupRequest['status']) => PickupRequest[];
  getPendingRequestsForCollector: () => PickupRequest[];
  clearError: () => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  pickupRequests: [],
  isLoading: false,
  error: null,
  newRequestsCount: 0,
  isSubscribed: false,
  _channel: null,

  clearError: () => set({ error: null }),

  fetchTasks: async () => {
    if (!isSupabaseConfigured) {
      set({ error: 'Supabase belum dikonfigurasi', isLoading: false });
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*, pickup_requests ( address )')
        .in('status', ['new', 'in-progress', 'completed'])
        .order('created_at', { ascending: false });

      if (error) throw error;

      const tasks = ((data ?? []) as TaskRowWithPickup[]).map(mapRowToTask);
      const newCount = tasks.filter((t) => t.status === 'new').length;

      set({
        tasks,
        isLoading: false,
        error: null,
        newRequestsCount: newCount,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal memuat tugas';
      console.error('[TaskStore] fetchTasks:', message);
      set({ error: message, isLoading: false });
    }
  },

  fetchMyPickupRequests: async () => {
    if (!isSupabaseConfigured) {
      set({ error: 'Supabase belum dikonfigurasi', isLoading: false });
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error('Anda harus login');
      }

      const { data, error } = await supabase
        .from('pickup_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const pickupRequests: PickupRequest[] = (data ?? []).map((row) => ({
        id: row.id,
        userId: row.user_id,
        userName: row.user_name,
        location: {
          latitude: row.latitude,
          longitude: row.longitude,
          address: row.address,
        },
        address: row.address,
        wasteType: row.waste_type as PickupRequest['wasteType'],
        estimatedWeight: Number(row.estimated_weight),
        status: row.status as PickupRequest['status'],
        priority: row.priority,
        collectorId: row.collector_id ?? undefined,
        collectorName: row.collector_name ?? undefined,
        createdAt: new Date(row.created_at),
        completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      }));

      set({ pickupRequests, isLoading: false, error: null });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal memuat riwayat pickup';
      console.error('[TaskStore] fetchMyPickupRequests:', message);
      set({ error: message, isLoading: false });
    }
  },

  subscribeToTasks: () => {
    if (!isSupabaseConfigured || get()._channel) return;

    const channel = supabase
      .channel('tasks-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as Partial<TaskRow>;
            if (oldRow.id) {
              set((s) => ({
                tasks: s.tasks.filter((t) => t.id !== oldRow.id),
                newRequestsCount: s.tasks.filter(
                  (t) => t.id !== oldRow.id && t.status === 'new'
                ).length,
              }));
            }
            return;
          }

          const row = payload.new as TaskRowWithPickup;
          if (!row?.id) return;
          const mapped = mapRowToTask(row);

          set((s) => {
            const exists = s.tasks.some((t) => t.id === mapped.id);
            const tasks = exists
              ? s.tasks.map((t) => (t.id === mapped.id ? mapped : t))
              : [mapped, ...s.tasks];
            return {
              tasks,
              newRequestsCount: tasks.filter((t) => t.status === 'new').length,
            };
          });
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') set({ isSubscribed: true });
        if (status === 'CHANNEL_ERROR') {
          set({
            isSubscribed: false,
            error: 'Realtime tugas gagal tersambung',
          });
        }
      });

    set({ _channel: channel });
  },

  unsubscribeFromTasks: () => {
    const channel = get()._channel;
    if (channel) supabase.removeChannel(channel);
    set({ _channel: null, isSubscribed: false });
  },

  acceptTask: async (taskId) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase belum dikonfigurasi');
    }

    try {
      const { data, error } = await supabase
        .from('tasks')
        .update({
          status: 'in-progress',
          accepted_at: new Date().toISOString(),
        } as never)
        .eq('id', taskId)
        .eq('status', 'new')
        .select('*, pickup_requests ( address )')
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('Tugas tidak ditemukan atau sudah diambil');

      const row = data as TaskRowWithPickup;
      const mapped = mapRowToTask(row);
      set((s) => ({
        tasks: s.tasks.map((t) => (t.id === taskId ? mapped : t)),
        newRequestsCount: s.tasks.filter(
          (t) => t.id !== taskId && t.status === 'new'
        ).length,
        error: null,
      }));

      // Sync linked pickup request if any
      if (row.pickup_request_id) {
        const user = (await import('@/stores/authStore')).useAuthStore.getState()
          .user;
        await supabase
          .from('pickup_requests')
          .update({
            status: 'in-progress',
            collector_id: user?.id ?? null,
            collector_name: user?.name ?? null,
          })
          .eq('id', row.pickup_request_id);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal menerima tugas';
      set({ error: message });
      throw new Error(message);
    }
  },

  completeTask: async (taskId, proofs) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase belum dikonfigurasi');
    }

    const normalized =
      typeof proofs === 'string'
        ? { afterUri: proofs }
        : {
            beforeUri: proofs?.beforeUri,
            afterUri: proofs?.afterUri || proofs?.proofLocalUri,
          };

    if (!normalized.beforeUri || !normalized.afterUri) {
      throw new Error(
        'Foto Before dan After wajib diambil sebelum menyelesaikan tugas'
      );
    }

    try {
      const existing = get().tasks.find((t) => t.id === taskId);

      // 1) Mark completed FIRST so driver is never blocked by slow upload.
      const { data, error } = await supabase
        .from('tasks')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', taskId)
        .in('status', ['new', 'in-progress'])
        .select('*, pickup_requests ( address )')
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('Tugas tidak ditemukan atau sudah selesai');

      const row = data as TaskRowWithPickup;
      const mapped = mapRowToTask(row);
      set((s) => ({
        tasks: s.tasks.map((t) => (t.id === taskId ? mapped : t)),
        error: null,
      }));

      // 2) Upload Before + After (best-effort after status write).
      try {
        const authUser = (
          await import('@/stores/authStore')
        ).useAuthStore.getState().user;
        if (!authUser?.id) {
          throw new Error('Sesi petugas tidak valid untuk upload bukti');
        }

        const { uploadTaskProof } = await import('@/services/taskProofUpload');
        const [beforeUrl, afterUrl] = await Promise.all([
          uploadTaskProof({
            localUri: normalized.beforeUri!,
            taskId,
            userId: authUser.id,
            kind: 'before',
          }),
          uploadTaskProof({
            localUri: normalized.afterUri!,
            taskId,
            userId: authUser.id,
            kind: 'after',
          }),
        ]);

        const { error: proofErr } = await supabase
          .from('tasks')
          .update({
            before_proof_url: beforeUrl,
            after_proof_url: afterUrl,
            proof_url: afterUrl,
          } as never)
          .eq('id', taskId);
        if (proofErr) {
          console.warn('[TaskStore] simpan proof gagal:', proofErr.message);
        } else {
          set((s) => ({
            tasks: s.tasks.map((t) =>
              t.id === taskId ? { ...t, proofUrl: afterUrl } : t
            ),
          }));
        }
      } catch (uploadErr) {
        console.warn(
          '[TaskStore] upload Before/After gagal (tugas tetap selesai):',
          uploadErr instanceof Error ? uploadErr.message : uploadErr
        );
      }

      // Empty related smart bin in Supabase + local cache
      const binId =
        row.smart_bin_id ||
        existing?.binId ||
        binIdFromTaskText(row.description, row.address, resolveTaskAddress(row));
      if (binId) {
        const now = new Date().toISOString();
        const { error: binError } = await supabase
          .from('smart_bins')
          .update({
            fill_level: 0,
            status: 'active',
            last_emptied: now,
            last_updated: now,
          })
          .eq('id', binId);

        if (binError) {
          console.error('[TaskStore] empty bin failed:', binError.message);
        } else {
          useBinStore.getState().updateBin(binId, {
            fillLevel: 0,
            status: 'active',
            lastEmptied: new Date(),
            lastUpdated: now,
          });
        }
      }

      if (row.pickup_request_id) {
        await supabase
          .from('pickup_requests')
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
          })
          .eq('id', row.pickup_request_id);
      }

      await get().fetchTasks();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal menyelesaikan tugas';
      set({ error: message });
      throw new Error(message);
    }
  },

  addTask: (task) =>
    set((state) => ({
      tasks: [task, ...state.tasks],
      newRequestsCount:
        task.status === 'new'
          ? state.newRequestsCount + 1
          : state.newRequestsCount,
    })),

  createPickupRequest: async (input) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase belum dikonfigurasi');
    }

    if (!input.photoLocalUri) {
      throw new Error('Foto sampah wajib diambil sebelum request pickup');
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error('Anda harus login untuk request pickup');
    }

    const profile = await supabase
      .from('profiles')
      .select('name')
      .eq('id', user.id)
      .single();

    const userName =
      profile.data?.name ||
      user.user_metadata?.name ||
      user.email?.split('@')[0] ||
      'Warga';

    const { uploadPickupPhoto } = await import('@/services/pickupPhotoUpload');
    const photoUrl = await uploadPickupPhoto({
      localUri: input.photoLocalUri,
      userId: user.id,
    });

    // Thesis: volume height (cm). Priority by height thresholds.
    const cm = input.volumeHeightCm;
    const priority =
      cm >= 80 ? 'high' : cm >= 40 ? 'medium' : 'low';

    const { data, error } = await supabase
      .from('pickup_requests')
      .insert({
        user_id: user.id,
        user_name: userName,
        latitude: input.latitude,
        longitude: input.longitude,
        address: input.address,
        waste_type: input.wasteType,
        estimated_weight: cm, // column reused: stores tinggi volume (cm)
        photo_url: photoUrl,
        status: 'pending',
        priority,
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new Error(error?.message || 'Gagal membuat pickup request');
    }

    // Task row dibuat oleh trigger DB (SECURITY DEFINER) — warga tidak INSERT tasks
    // (RLS staff-only). Ambil task terkait jika sudah muncul.
    const { data: taskRow } = await supabase
      .from('tasks')
      .select('*, pickup_requests ( address )')
      .eq('pickup_request_id', data.id)
      .eq('type', 'pickup-request')
      .maybeSingle();

    const request: PickupRequest = {
      id: data.id,
      userId: data.user_id,
      userName: data.user_name,
      location: {
        latitude: data.latitude,
        longitude: data.longitude,
        address: data.address,
      },
      address: data.address,
      wasteType: data.waste_type as PickupRequest['wasteType'],
      estimatedWeight: Number(data.estimated_weight),
      status: data.status as PickupRequest['status'],
      priority: data.priority,
      createdAt: new Date(data.created_at),
    };

    set((s) => ({
      pickupRequests: [request, ...s.pickupRequests],
      tasks: taskRow
        ? [mapRowToTask(taskRow as TaskRowWithPickup), ...s.tasks]
        : s.tasks,
      newRequestsCount: taskRow
        ? s.newRequestsCount + 1
        : s.newRequestsCount,
      error: null,
    }));

    return request;
  },

  updateTask: (taskId, updates) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId ? { ...task, ...updates } : task
      ),
    })),

  addPickupRequest: (request) =>
    set((state) => ({
      pickupRequests: [request, ...state.pickupRequests],
      newRequestsCount: state.newRequestsCount + 1,
    })),

  updatePickupRequest: (requestId, updates) =>
    set((state) => ({
      pickupRequests: state.pickupRequests.map((req) =>
        req.id === requestId ? { ...req, ...updates } : req
      ),
    })),

  assignPickupToCollector: (requestId, collectorId, collectorName) =>
    set((state) => ({
      pickupRequests: state.pickupRequests.map((req) =>
        req.id === requestId
          ? {
              ...req,
              status: 'assigned' as const,
              collectorId,
              collectorName,
              scheduledAt: new Date(),
            }
          : req
      ),
    })),

  completePickupRequest: (requestId, photoVerification) =>
    set((state) => ({
      pickupRequests: state.pickupRequests.map((req) =>
        req.id === requestId
          ? {
              ...req,
              status: 'completed' as const,
              completedAt: new Date(),
              photoVerification: photoVerification as PickupRequest['photoVerification'],
              bingoPointsAwarded: req.estimatedWeight * 10,
            }
          : req
      ),
    })),

  clearNewRequestsCount: () => set({ newRequestsCount: 0 }),

  getTasksByStatus: (status) => get().tasks.filter((t) => t.status === status),

  getRequestsByStatus: (status) =>
    get().pickupRequests.filter((req) => req.status === status),

  getPendingRequestsForCollector: () =>
    get().pickupRequests.filter((req) => req.status === 'pending'),
}));
