import { create } from 'zustand';
import {
  User,
  UserRole,
  ForgotPasswordRequest,
  SecurityToken,
} from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

interface UserSession {
  user: User;
  lastLoginAt: Date;
  sessionId: string;
  isActive: boolean;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  role: UserRole | null;
  error: string | null;
  isBiometricEnabled: boolean;
  forgotPasswordRequests: ForgotPasswordRequest[];
  securityTokens: SecurityToken[];
  activeSessions: UserSession[];
  currentSessionId: string | null;

  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
  loadUser: () => Promise<void>;
  loadAllSessions: () => Promise<void>;
  clearError: () => void;
  setRole: (role: UserRole) => void;

  // Compatibility stubs (UI still references these until later phases)
  loadForgotPasswordData: () => Promise<void>;
  forgotPassword: (email: string) => Promise<{ success: boolean; message: string }>;
  addForgotPasswordRequest: (request: ForgotPasswordRequest) => void;
  generateSecurityToken: (userId: string, email: string) => Promise<SecurityToken>;
  verifySecurityToken: (email: string, token: string) => Promise<boolean>;
  resolveForgotPasswordRequest: (requestId: string, token: string) => Promise<void>;
  updateBingoPoints: (points: number) => Promise<void>;
  addBingoPoints: (points: number) => Promise<void>;
  setBiometricEnabled: (enabled: boolean) => Promise<void>;
  loadBiometricPreference: () => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  switchUser: (sessionId: string) => Promise<void>;
  getAllActiveSessions: () => UserSession[];
  logoutUser: (sessionId: string) => Promise<void>;
  logoutAllUsers: () => Promise<void>;
}

function requireSupabase() {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase belum dikonfigurasi. Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY di .env'
    );
  }
}

function mapRole(raw: unknown): UserRole {
  if (raw === 'collector' || raw === 'admin' || raw === 'user') return raw;
  return 'user';
}

async function fetchProfile(userId: string): Promise<User> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, email, role, phone, eco_points')
    .eq('id', userId)
    .single();

  if (error || !data) {
    throw new Error(
      error?.message || 'Profil tidak ditemukan. Pastikan migration & trigger profiles sudah dijalankan.'
    );
  }

  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: mapRole(data.role),
    phone: data.phone ?? undefined,
    bingoPoints: (data as { eco_points?: number }).eco_points ?? 0,
  };
}

/**
 * Resolve role from profiles table first, then auth metadata
 * (user_metadata + app_metadata). Profile SELECT can fail if RLS
 * recurses on staff policies — metadata keeps admin/collector routing alive.
 */
async function resolveUser(
  authUserId: string,
  metadata?: Record<string, unknown>,
  appMetadata?: Record<string, unknown>
): Promise<User> {
  try {
    return await fetchProfile(authUserId);
  } catch (err) {
    if (__DEV__) {
      console.warn(
        '[Auth] profiles fetch failed, using JWT metadata:',
        err instanceof Error ? err.message : err
      );
    }
    const email = typeof metadata?.email === 'string' ? metadata.email : '';
    const name =
      typeof metadata?.name === 'string'
        ? metadata.name
        : email
          ? email.split('@')[0]
          : 'User';
    const role = mapRole(appMetadata?.role ?? metadata?.role);
    return {
      id: authUserId,
      name,
      email,
      role,
      bingoPoints: 0,
    };
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  role: null,
  error: null,
  isBiometricEnabled: false,
  forgotPasswordRequests: [],
  securityTokens: [],
  activeSessions: [],
  currentSessionId: null,

  clearError: () => set({ error: null }),

  setRole: (role) => set({ role }),

  checkSession: async () => {
    set({ isLoading: true, error: null });

    if (!isSupabaseConfigured) {
      set({
        user: null,
        isAuthenticated: false,
        role: null,
        isLoading: false,
      });
      return;
    }

    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) throw error;

      if (!session?.user) {
        set({
          user: null,
          isAuthenticated: false,
          role: null,
          isLoading: false,
          activeSessions: [],
          currentSessionId: null,
        });
        return;
      }

      const profile = await resolveUser(
        session.user.id,
        {
          ...session.user.user_metadata,
          email: session.user.email,
        } as Record<string, unknown>,
        session.user.app_metadata as Record<string, unknown> | undefined
      );

      const sessionId = session.access_token.slice(0, 16);
      set({
        user: profile,
        role: profile.role,
        isAuthenticated: true,
        isLoading: false,
        currentSessionId: sessionId,
        activeSessions: [
          {
            user: profile,
            lastLoginAt: new Date(),
            sessionId,
            isActive: true,
          },
        ],
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal memuat sesi';
      console.error('[Auth] checkSession:', message);
      set({
        user: null,
        isAuthenticated: false,
        role: null,
        isLoading: false,
        error: message,
      });
    }
  },

  loadUser: async () => {
    await get().checkSession();
  },

  loadAllSessions: async () => {
    await get().checkSession();
  },

  login: async (email, password) => {
    requireSupabase();
    set({ error: null, isLoading: true });

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        const message =
          error.message === 'Invalid login credentials'
            ? 'Email atau password salah'
            : error.message;
        set({ error: message, isLoading: false });
        throw new Error(message);
      }

      if (!data.user || !data.session) {
        throw new Error('Login gagal — sesi tidak dibuat');
      }

      // Prefer profiles.role; JWT metadata is fallback if RLS blocks profiles
      const profile = await resolveUser(
        data.user.id,
        {
          ...data.user.user_metadata,
          email: data.user.email,
        } as Record<string, unknown>,
        data.user.app_metadata as Record<string, unknown> | undefined
      );

      const sessionId = data.session.access_token.slice(0, 16);
      set({
        user: profile,
        role: profile.role,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        currentSessionId: sessionId,
        activeSessions: [
          {
            user: profile,
            lastLoginAt: new Date(),
            sessionId,
            isActive: true,
          },
        ],
      });
    } catch (err) {
      if (err instanceof Error && get().error === err.message) throw err;
      const message = err instanceof Error ? err.message : 'Login gagal';
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  register: async (name, email, password) => {
    requireSupabase();
    set({ error: null, isLoading: true });

    try {
      // Public signup is always warga; petugas/admin are provisioned separately
      const role: UserRole = 'user';

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            name: name.trim(),
            role,
          },
        },
      });

      if (error) {
        set({ error: error.message, isLoading: false });
        throw new Error(error.message);
      }

      if (!data.user) {
        throw new Error('Registrasi gagal');
      }

      if (!data.session) {
        set({ isLoading: false });
        throw new Error(
          'Registrasi berhasil. Cek email untuk konfirmasi, lalu login.'
        );
      }

      const profile = await resolveUser(
        data.user.id,
        {
          name: name.trim(),
          role,
          email: data.user.email,
        } as Record<string, unknown>,
        data.user.app_metadata as Record<string, unknown> | undefined
      );

      const sessionId = data.session.access_token.slice(0, 16);
      set({
        user: profile,
        role: profile.role,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        currentSessionId: sessionId,
        activeSessions: [
          {
            user: profile,
            lastLoginAt: new Date(),
            sessionId,
            isActive: true,
          },
        ],
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Registrasi gagal';
      // Don't store success messages as errors — the UI screen handles display
      if (!message.toLowerCase().includes('konfirmasi')) {
        set({ error: message, isLoading: false });
      }
      throw err instanceof Error ? err : new Error(message);
    }
  },

  logout: async () => {
    try {
      if (isSupabaseConfigured) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.error('[Auth] logout:', err);
    } finally {
      set({
        user: null,
        role: null,
        isAuthenticated: false,
        error: null,
        activeSessions: [],
        currentSessionId: null,
      });
    }
  },

  // —— Compatibility stubs ——

  loadForgotPasswordData: async () => {
    set({ forgotPasswordRequests: [], securityTokens: [] });
  },

  forgotPassword: async (email: string) => {
    requireSupabase();
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase()
      );
      if (error) throw error;
      return {
        success: true,
        message:
          'Tautan reset password telah dikirim ke email Anda. Buka tautan untuk membuat password baru.',
      };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal mengirim reset password';
      return { success: false, message };
    }
  },

  addForgotPasswordRequest: (request) =>
    set((s) => ({
      forgotPasswordRequests: [request, ...s.forgotPasswordRequests],
    })),

  generateSecurityToken: async (userId, email) => {
    const token: SecurityToken = {
      id: `tok-${Date.now()}`,
      userId,
      email,
      token: Math.random().toString(36).slice(2, 10).toUpperCase(),
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 3600_000),
      used: false,
    };
    set((s) => ({ securityTokens: [token, ...s.securityTokens] }));
    return token;
  },

  verifySecurityToken: async () => false,

  resolveForgotPasswordRequest: async () => {},

  updateBingoPoints: async (points) => {
    const user = get().user;
    if (!user) return;
    set({ user: { ...user, bingoPoints: points } });
  },

  addBingoPoints: async (points) => {
    const user = get().user;
    if (!user) return;
    set({
      user: { ...user, bingoPoints: (user.bingoPoints ?? 0) + points },
    });
  },

  setBiometricEnabled: async (enabled) => {
    await AsyncStorage.setItem('biometric_enabled', enabled ? '1' : '0');
    set({ isBiometricEnabled: enabled });
  },

  loadBiometricPreference: async () => {
    const v = await AsyncStorage.getItem('biometric_enabled');
    set({ isBiometricEnabled: v === '1' });
  },

  updatePassword: async (newPassword) => {
    requireSupabase();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw new Error(error.message);
  },

  switchUser: async () => {
    // Multi-account switching removed in favor of single Supabase session
  },

  getAllActiveSessions: () => get().activeSessions,

  logoutUser: async () => {
    await get().logout();
  },

  logoutAllUsers: async () => {
    await get().logout();
  },
}));
