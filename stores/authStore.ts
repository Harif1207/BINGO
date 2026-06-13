import { create } from 'zustand';
import { User, UserRole, ForgotPasswordRequest, SecurityToken } from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '@/services/api';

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
  isBiometricEnabled: boolean;
  forgotPasswordRequests: ForgotPasswordRequest[];
  securityTokens: SecurityToken[];
  // Multiuser features
  activeSessions: UserSession[];
  currentSessionId: string | null;
  login: (email: string, password: string, role: UserRole, securityAnswer?: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: UserRole, securityQuestion?: string, securityAnswer?: string) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  loadForgotPasswordData: () => Promise<void>;
  setRole: (role: UserRole) => void;
  forgotPassword: (email: string) => Promise<any>;
  addForgotPasswordRequest: (request: ForgotPasswordRequest) => void;
  generateSecurityToken: (userId: string, email: string) => Promise<SecurityToken>;
  verifySecurityToken: (email: string, token: string) => Promise<boolean>;
  resolveForgotPasswordRequest: (requestId: string, token: string) => Promise<void>;
  updateBingoPoints: (points: number) => Promise<void>;
  addBingoPoints: (points: number) => Promise<void>;
  setBiometricEnabled: (enabled: boolean) => Promise<void>;
  loadBiometricPreference: () => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  // Multiuser methods
  switchUser: (sessionId: string) => Promise<void>;
  getAllActiveSessions: () => UserSession[];
  logoutUser: (sessionId: string) => Promise<void>;
  logoutAllUsers: () => Promise<void>;
  loadAllSessions: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  role: null,
  isBiometricEnabled: false,
  forgotPasswordRequests: [],
  securityTokens: [],
  // Multiuser state
  activeSessions: [],
  currentSessionId: null,

  login: async (email: string, password: string, role: UserRole, securityAnswer?: string) => {
    set({ isLoading: true });
    try {
      const allowedRoles: UserRole[] = ['user', 'collector', 'admin'];
      if (!allowedRoles.includes(role)) throw new Error('Role tidak valid');
      if (!email || !password) throw new Error('Email dan password harus diisi');
      
      // EMERGENCY RESET: If password is "RESET", clear custom password
      if (password === 'RESET') {
        await AsyncStorage.removeItem(`password_${email}`);
        await AsyncStorage.removeItem(`user_${email}`);
        throw new Error('Password berhasil direset! Silakan login dengan password default.');
      }
      
      // Check for custom password in AsyncStorage first
      const savedPassword = await AsyncStorage.getItem(`password_${email}`);
      const savedUserJson = await AsyncStorage.getItem(`user_${email}`);
      
      // If user has custom password saved, ONLY accept that password
      if (savedPassword) {
        if (savedPassword !== password) {
          throw new Error('Password salah. Gunakan password baru yang telah diubah. (Ketik "RESET" untuk reset password)');
        }
        // Custom password correct, load saved user with email-specific key
        if (savedUserJson) {
          const savedUser = JSON.parse(savedUserJson);
          if (savedUser.email === email && savedUser.role === role) {
            await AsyncStorage.setItem('user', JSON.stringify(savedUser));
            await AsyncStorage.setItem('role', role);
            set({ user: savedUser, isAuthenticated: true, isLoading: false, role });
            return;
          }
        }
        
        // If we reach here, password is correct but user data doesn't exist yet
        // This happens when user reset password via forgot-password flow
        // Create user from demo credentials and save it
        let user: User | null = null;
        
        if (role === 'admin' && email === 'admin@bingo.com') {
          user = { 
            id: 'admin-1', 
            name: 'Admin BinGo', 
            email, 
            role,
            bingoPoints: 0,
            securityQuestion: 'Nama kota kelahiran?',
            securityAnswer: 'palembang'
          };
        } else if (role === 'user' && email === 'warga@bingo.com') {
          user = { 
            id: 'user-1', 
            name: 'Warga Demo', 
            email, 
            role,
            bingoPoints: 150,
            securityQuestion: 'Nama hewan peliharaan?',
            securityAnswer: 'kucing'
          };
        } else if (role === 'user' && email === 'demo@bingo.com') {
          user = { 
            id: 'user-2', 
            name: 'Demo User', 
            email, 
            role,
            bingoPoints: 50,
            securityQuestion: 'Nama ibu kandung?',
            securityAnswer: 'siti'
          };
        } else if (role === 'collector' && email === 'sopir@bingo.com') {
          user = { 
            id: 'collector-1', 
            name: 'Sopir Demo', 
            email, 
            role,
            bingoPoints: 0,
            securityQuestion: 'Warna favorit?',
            securityAnswer: 'biru'
          };
        } else if (role === 'collector' && email === 'demo@bingo.com') {
          user = { 
            id: 'collector-2', 
            name: 'Demo Collector', 
            email, 
            role,
            bingoPoints: 0,
            securityQuestion: 'Makanan favorit?',
            securityAnswer: 'pempek'
          };
        }
        
        if (user) {
          // Save user data with email-specific key for future logins
          await AsyncStorage.setItem(`user_${user.email}`, JSON.stringify(user));
          await AsyncStorage.setItem('user', JSON.stringify(user));
          await AsyncStorage.setItem('role', role);
          set({ user, isAuthenticated: true, isLoading: false, role });
          return;
        }
        
        // If still no user found, throw error
        throw new Error('Data user tidak ditemukan. (Ketik "RESET" sebagai password untuk reset)');
      }
      
      // Demo credentials (only if no custom password exists)
      let user: User | null = null;
      
      if (role === 'admin' && email === 'admin@bingo.com' && password === 'admin123') {
        user = { 
          id: 'admin-1', 
          name: 'Admin BinGo', 
          email, 
          role,
          bingoPoints: 0,
          securityQuestion: 'Nama kota kelahiran?',
          securityAnswer: 'palembang'
        };
      } else if (role === 'user' && email === 'warga@bingo.com' && password === 'warga123') {
        user = { 
          id: 'user-1', 
          name: 'Warga Demo', 
          email, 
          role,
          bingoPoints: 150,
          securityQuestion: 'Nama hewan peliharaan?',
          securityAnswer: 'kucing'
        };
      } else if (role === 'user' && email === 'demo@bingo.com' && password === 'demo123') {
        user = { 
          id: 'user-2', 
          name: 'Demo User', 
          email, 
          role,
          bingoPoints: 50,
          securityQuestion: 'Nama ibu kandung?',
          securityAnswer: 'siti'
        };
      } else if (role === 'collector' && email === 'sopir@bingo.com' && password === 'sopir123') {
        user = { 
          id: 'collector-1', 
          name: 'Sopir Demo', 
          email, 
          role,
          bingoPoints: 0,
          securityQuestion: 'Warna favorit?',
          securityAnswer: 'biru'
        };
      } else if (role === 'collector' && email === 'demo@bingo.com' && password === 'demo123') {
        user = { 
          id: 'collector-2', 
          name: 'Demo Collector', 
          email, 
          role,
          bingoPoints: 0,
          securityQuestion: 'Makanan favorit?',
          securityAnswer: 'pempek'
        };
      }
      
      if (!user) throw new Error('Email, password, atau role salah');
      
      // Create new session for multiuser support
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const newSession: UserSession = {
        user,
        lastLoginAt: new Date(),
        sessionId,
        isActive: true,
      };
      
      // Load existing sessions
      const existingSessionsData = await AsyncStorage.getItem('activeSessions');
      let existingSessions: UserSession[] = [];
      if (existingSessionsData) {
        existingSessions = JSON.parse(existingSessionsData);
      }
      
      // Check if user already has an active session
      const existingUserSession = existingSessions.find(s => s.user.email === user.email && s.isActive);
      if (existingUserSession) {
        // Update existing session
        existingUserSession.lastLoginAt = new Date();
        existingUserSession.isActive = true;
        set({ 
          user, 
          isAuthenticated: true, 
          isLoading: false, 
          role: user.role,
          activeSessions: existingSessions,
          currentSessionId: existingUserSession.sessionId
        });
      } else {
        // Add new session
        const updatedSessions = [...existingSessions, newSession];
        await AsyncStorage.setItem('activeSessions', JSON.stringify(updatedSessions));
        set({ 
          user, 
          isAuthenticated: true, 
          isLoading: false, 
          role: user.role,
          activeSessions: updatedSessions,
          currentSessionId: sessionId
        });
      }
      
      // Save current session info
      await AsyncStorage.setItem('currentSessionId', sessionId);
      await AsyncStorage.setItem(`session_${sessionId}`, JSON.stringify(newSession));
      await AsyncStorage.setItem('user', JSON.stringify(user));
      await AsyncStorage.setItem('role', user.role);
    } catch (error: any) {
      set({ isLoading: false });
      throw error;
    }
  },

  forgotPassword: async (email: string) => {
    try {
      // Create forgot password request
      const request: ForgotPasswordRequest = {
        id: `fp-${Date.now()}`,
        userId: `user-${Date.now()}`,
        userName: 'Unknown User',
        email,
        requestedAt: new Date(),
        status: 'pending',
      };
      
      // Add to store
      get().addForgotPasswordRequest(request);
      
      return { 
        success: true, 
        message: 'Permintaan reset password telah dikirim ke Admin. Tunggu token keamanan dari Admin.',
        data: request 
      };
    } catch (error: any) {
      return { 
        success: false, 
        error: { 
          code: 'NETWORK_ERROR', 
          message: 'Terjadi kesalahan jaringan' 
        } 
      };
    }
  },

  addForgotPasswordRequest: async (request) => {
    const state = get();
    const updatedRequests = [request, ...state.forgotPasswordRequests];
    await AsyncStorage.setItem('forgotPasswordRequests', JSON.stringify(updatedRequests));
    set({ forgotPasswordRequests: updatedRequests });
  },

  generateSecurityToken: async (userId: string, email: string) => {
    // Generate 6-digit token
    const token = Math.floor(100000 + Math.random() * 900000).toString();
    const securityToken: SecurityToken = {
      id: `token-${Date.now()}`,
      userId,
      email,
      token,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
      used: false,
    };
    
    const state = get();
    const updatedTokens = [securityToken, ...state.securityTokens];
    await AsyncStorage.setItem('securityTokens', JSON.stringify(updatedTokens));
    set({ securityTokens: updatedTokens });
    
    return securityToken;
  },

  verifySecurityToken: async (email: string, token: string) => {
    const state = get();
    const securityToken = state.securityTokens.find(
      (t) => t.email === email && t.token === token && !t.used && new Date() < t.expiresAt
    );
    
    if (securityToken) {
      // Mark token as used
      const updatedTokens = state.securityTokens.map((t) =>
        t.id === securityToken.id ? { ...t, used: true } : t
      );
      await AsyncStorage.setItem('securityTokens', JSON.stringify(updatedTokens));
      set({ securityTokens: updatedTokens });
      return true;
    }
    
    return false;
  },

  resolveForgotPasswordRequest: async (requestId: string, token: string) => {
    const state = get();
    const updatedRequests = state.forgotPasswordRequests.map((req) =>
      req.id === requestId
        ? { ...req, status: 'resolved' as const, securityToken: token }
        : req
    );
    await AsyncStorage.setItem('forgotPasswordRequests', JSON.stringify(updatedRequests));
    set({ forgotPasswordRequests: updatedRequests });
  },

  updateBingoPoints: async (points: number) => {
    const user = get().user;
    if (user) {
      const updatedUser = { ...user, bingoPoints: points };
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      set({ user: updatedUser });
    }
  },

  addBingoPoints: async (points: number) => {
    const user = get().user;
    if (user) {
      const currentPoints = user.bingoPoints || 0;
      const updatedUser = { ...user, bingoPoints: currentPoints + points };
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      set({ user: updatedUser });
    }
  },

  register: async (name: string, email: string, password: string, role: UserRole, securityQuestion?: string, securityAnswer?: string) => {
    const allowedRoles: UserRole[] = ['user', 'collector', 'admin'];
    if (!allowedRoles.includes(role)) throw new Error('Role tidak valid');
    if (!name || !email || !password) throw new Error('Semua field harus diisi');
    
    const mockUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      role,
      bingoPoints: 0,
      securityQuestion,
      securityAnswer: securityAnswer?.toLowerCase(),
    };
    
    await AsyncStorage.setItem('user', JSON.stringify(mockUser));
    await AsyncStorage.setItem('role', role);
    set({ user: mockUser, isAuthenticated: true, isLoading: false, role });
  },

  logout: async () => {
    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem('role');
    set({ user: null, isAuthenticated: false, role: null });
  },

  loadUser: async () => {
    try {
      const userJson = await AsyncStorage.getItem('user');
      const roleString = await AsyncStorage.getItem('role');
      if (userJson && roleString) {
        const user = JSON.parse(userJson);
        const role = roleString as UserRole;
        set({ user, isAuthenticated: true, isLoading: false, role });
      } else {
        set({ isLoading: false, role: null });
      }
    } catch (error) {
      console.error('Error loading user:', error);
      set({ isLoading: false, role: null });
    }
  },

  loadForgotPasswordData: async () => {
    try {
      const requestsJson = await AsyncStorage.getItem('forgotPasswordRequests');
      const tokensJson = await AsyncStorage.getItem('securityTokens');
      
      if (requestsJson) {
        const requests = JSON.parse(requestsJson);
        set({ forgotPasswordRequests: requests });
      }
      
      if (tokensJson) {
        const tokens = JSON.parse(tokensJson);
        set({ securityTokens: tokens });
      }
    } catch (error) {
      console.error('Error loading forgot password data:', error);
    }
  },

  setRole: (role: UserRole) => {
    AsyncStorage.setItem('role', role);
    set({ role });
  },

  setBiometricEnabled: async (enabled: boolean) => {
    await AsyncStorage.setItem('biometric_enabled', JSON.stringify(enabled));
    set({ isBiometricEnabled: enabled });
  },

  loadBiometricPreference: async () => {
    try {
      const biometricPref = await AsyncStorage.getItem('biometric_enabled');
      if (biometricPref) {
        set({ isBiometricEnabled: JSON.parse(biometricPref) });
      }
    } catch (error) {
      console.error('Error loading biometric preference:', error);
    }
  },

  updatePassword: async (newPassword: string) => {
    const user = get().user;
    if (user) {
      const updatedUser = { ...user, password: newPassword };
      // Save with email-specific key for multi-user support
      await AsyncStorage.setItem(`user_${user.email}`, JSON.stringify(updatedUser));
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      await AsyncStorage.setItem(`password_${user.email}`, newPassword);
      set({ user: updatedUser });
    }
  },

  // Multiuser Methods Implementation
  switchUser: async (sessionId: string) => {
    try {
      const sessionData = await AsyncStorage.getItem(`session_${sessionId}`);
      if (!sessionData) throw new Error('Session not found');
      
      const session: UserSession = JSON.parse(sessionData);
      if (!session.isActive) throw new Error('Session is not active');
      
      await AsyncStorage.setItem('currentSessionId', sessionId);
      await AsyncStorage.setItem('user', JSON.stringify(session.user));
      await AsyncStorage.setItem('role', session.user.role);
      
      set({
        user: session.user,
        isAuthenticated: true,
        role: session.user.role,
        currentSessionId: sessionId,
      });
    } catch (error) {
      console.error('Failed to switch user:', error);
      throw error;
    }
  },

  getAllActiveSessions: () => {
    const { activeSessions } = get();
    return activeSessions ? activeSessions.filter(session => session.isActive) : [];
  },

  logoutUser: async (sessionId: string) => {
    const { activeSessions, currentSessionId } = get();
    
    const updatedSessions = activeSessions.map(session => 
      session.sessionId === sessionId 
        ? { ...session, isActive: false }
        : session
    );
    
    await AsyncStorage.setItem('activeSessions', JSON.stringify(updatedSessions));
    await AsyncStorage.removeItem(`session_${sessionId}`);
    
    if (currentSessionId === sessionId) {
      const remainingActiveSessions = updatedSessions.filter(s => s.isActive);
      if (remainingActiveSessions.length > 0) {
        const nextSession = remainingActiveSessions[0];
        await AsyncStorage.setItem('currentSessionId', nextSession.sessionId);
        await AsyncStorage.setItem('user', JSON.stringify(nextSession.user));
        await AsyncStorage.setItem('role', nextSession.user.role);
        
        set({
          user: nextSession.user,
          isAuthenticated: true,
          role: nextSession.user.role,
          currentSessionId: nextSession.sessionId,
          activeSessions: updatedSessions,
        });
      } else {
        await AsyncStorage.removeItem('user');
        await AsyncStorage.removeItem('role');
        await AsyncStorage.removeItem('currentSessionId');
        
        set({
          user: null,
          isAuthenticated: false,
          role: null,
          currentSessionId: null,
          activeSessions: [],
        });
      }
    } else {
      set({ activeSessions: updatedSessions });
    }
  },

  logoutAllUsers: async () => {
    try {
      const { activeSessions } = get();
      
      // Clear all session data safely
      const keysToRemove = ['activeSessions', 'user', 'role', 'currentSessionId'];
      
      // Add session-specific keys
      if (activeSessions && Array.isArray(activeSessions)) {
        for (const session of activeSessions) {
          if (session?.sessionId) {
            keysToRemove.push(`session_${session.sessionId}`);
          }
        }
      }
      
      // Remove all keys in one batch operation
      await AsyncStorage.multiRemove(keysToRemove);
      
      set({
        user: null,
        isAuthenticated: false,
        role: null,
        currentSessionId: null,
        activeSessions: [],
        isLoading: false,
      });
      
      console.log('[Auth] ✅ All users logged out successfully');
    } catch (error) {
      console.log('[Auth] ⚠️  Logout error:', (error as Error)?.message || error);
      // Force set state even on error to prevent stuck state
      set({
        user: null,
        isAuthenticated: false,
        role: null,
        currentSessionId: null,
        activeSessions: [],
        isLoading: false,
      });
    }
  },

  loadAllSessions: async () => {
    try {
      console.log('[Auth] 📦 Loading sessions...');
      const sessionsData = await AsyncStorage.getItem('activeSessions');
      const currentSessionId = await AsyncStorage.getItem('currentSessionId');
      
      if (sessionsData) {
        const sessions: UserSession[] = JSON.parse(sessionsData);
        const activeSessions = sessions.filter(s => s?.isActive);
        
        console.log(`[Auth] Found ${activeSessions.length} active sessions`);
        
        // Only auto-login if there's an explicit current session AND it's the only active session
        if (currentSessionId && activeSessions.length === 1) {
          const currentSession = activeSessions.find(s => s.sessionId === currentSessionId);
          if (currentSession) {
            console.log('[Auth] ✅ Auto-login with single session');
            set({
              user: currentSession.user,
              isAuthenticated: true,
              role: currentSession.user.role,
              currentSessionId,
              activeSessions: sessions,
              isLoading: false,
            });
            return;
          }
        }
        
        // For multiple sessions or no current session, don't auto-login
        // Let user choose from login screen
        console.log('[Auth] 👥 Multiple/No sessions - showing login screen');
        set({
          user: null,
          isAuthenticated: false,
          role: null,
          currentSessionId: null,
          activeSessions: sessions,
          isLoading: false,
        });
        return;
      }
      
      console.log('[Auth] 🆕 No sessions found - fresh start');
      set({
        user: null,
        isAuthenticated: false,
        role: null,
        currentSessionId: null,
        activeSessions: [],
        isLoading: false,
      });
    } catch (error) {
      console.error('[Auth] 🚨 Failed to load sessions:', (error as Error)?.message || error);
      // Force set safe state on error
      set({ 
        user: null,
        isAuthenticated: false,
        role: null,
        currentSessionId: null,
        activeSessions: [],
        isLoading: false 
      });
    }
  },
}));
