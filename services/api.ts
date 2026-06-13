// API Service dengan struktur yang lebih proper
// Simulasi Backend API untuk BinGo! Palembang

import { Bin, Task, User } from '../types';
import { PALEMBANG_LOCATIONS } from '../constants/palembangLocations';

// Konfigurasi API
const API_CONFIG = {
  baseURL: 'https://api.bingo-palembang.id', // URL simulasi
  timeout: 10000,
  version: 'v1',
};

// Custom Error Types
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class NetworkError extends Error {
  constructor(message: string = 'Tidak dapat terhubung ke server') {
    super(message);
    this.name = 'NetworkError';
  }
}

// Response wrapper
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

// Helper function untuk simulasi delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper function untuk generate response
const createResponse = <T>(
  success: boolean,
  data?: T,
  message?: string,
  error?: any
): ApiResponse<T> => {
  return success
    ? { success: true, data, message }
    : { success: false, error };
};

// ==================== AUTH API ====================

export const authApi = {
  /**
   * Forgot Password
   */
  async forgotPassword(email: string): Promise<ApiResponse<{ resetToken: string; expiresIn: number; resetUrl: string }>> {
    await delay(600);
    // Simulasi: daftar email terdaftar
    const registeredEmails = ['demo@bingo.com', 'admin@bingo.com', 'user@bingo.com'];
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      return createResponse(false, undefined, undefined, { code: 'INVALID_EMAIL', message: 'Format email tidak valid' });
    }
    if (!registeredEmails.includes(email)) {
      return createResponse(false, undefined, undefined, { code: 'EMAIL_NOT_FOUND', message: 'Email tidak terdaftar' });
    }
    // Simulasi token dan URL
    const resetToken = `reset_${btoa(email)}_${Date.now()}`;
    const expiresIn = 3600; // 1 jam
    const resetUrl = `https://bingo-palembang.id/reset-password?token=${resetToken}`;
    // Simulasi pengiriman email sukses
    return createResponse(true, { resetToken, expiresIn, resetUrl }, 'Link reset password telah dikirim ke email Anda');
  },

  /**
   * Register pengguna baru
   */
  async register(
    name: string,
    email: string,
    password: string,
    phoneNumber: string,
    role: 'user' | 'collector'
  ): Promise<ApiResponse<{ user: User; token: string }>> {
    await delay(1000);

    // Validasi input
    if (!name || !email || !password || !phoneNumber) {
      throw new ApiError(400, 'Semua field harus diisi');
    }

    if (password.length < 6) {
      throw new ApiError(400, 'Password minimal 6 karakter');
    }

    // Simulasi create user
    const user: User = {
      id: `user-${Date.now()}`,
      email,
      name,
      role,
      phoneNumber,
      address: 'Palembang, Sumatera Selatan',
      createdAt: new Date().toISOString(),
    };

    const token = `token_${btoa(email)}_${Date.now()}`;

    return createResponse(true, { user, token }, 'Registrasi berhasil');
  },

  /**
   * Logout pengguna
   */
  async logout(token: string): Promise<ApiResponse<null>> {
    await delay(300);
    return createResponse(true, null, 'Logout berhasil');
  },

  /**
   * Verify token
   */
  async verifyToken(token: string): Promise<ApiResponse<{ valid: boolean; user?: User }>> {
    await delay(500);
    
    // Simulasi token validation
    if (!token || token === '') {
      return createResponse(true, { valid: false });
    }

    // Parse token untuk extract user info (simulasi)
    try {
      const decoded = atob(token.split('_')[1]);
      const user: User = {
        id: 'user-123',
        email: decoded,
        name: decoded.split('@')[0],
        role: 'user',
        phoneNumber: '+62 812-3456-7890',
        address: 'Palembang, Sumatera Selatan',
        createdAt: new Date().toISOString(),
      };
      
      return createResponse(true, { valid: true, user });
    } catch {
      return createResponse(true, { valid: false });
    }
  },
};

// ==================== BIN API ====================

export const binApi = {
  /**
   * Get semua tempat sampah dengan filter optional
   */
  async getBins(filter?: {
    type?: 'all' | 'residential' | 'public';
    status?: 'all' | 'empty' | 'low' | 'medium' | 'high' | 'critical';
    location?: { latitude: number; longitude: number; radius: number };
  }): Promise<ApiResponse<Bin[]>> {
    await delay(600);

    // Generate bins dari lokasi Palembang
    const bins: Bin[] = PALEMBANG_LOCATIONS.map((loc, index) => {
      const fillLevel = Math.floor(Math.random() * 100);
      const status: Bin['status'] =
        fillLevel >= 90 ? 'critical' :
        fillLevel >= 70 ? 'high' :
        fillLevel >= 40 ? 'medium' :
        fillLevel >= 20 ? 'low' : 'empty';

      return {
        id: loc.id,
        location: {
          latitude: loc.latitude,
          longitude: loc.longitude,
          address: loc.address,
        },
        address: loc.address, // backward compatibility
        fillLevel,
        status,
        lastUpdated: new Date().toISOString(),
        type: loc.type,
        capacity: 120, // Liter
        batteryLevel: 75 + Math.floor(Math.random() * 25),
        temperature: 28 + Math.floor(Math.random() * 7), // 28-35°C (suhu Palembang)
        wasteTypes: ['organic', 'recyclable', 'general'] as any,
        lastEmptied: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Random dalam 7 hari terakhir
      };
    });

    // Apply filters
    let filteredBins = bins;

    if (filter?.type && filter.type !== 'all') {
      filteredBins = filteredBins.filter(bin => bin.type === filter.type);
    }

    if (filter?.status && filter.status !== 'all') {
      filteredBins = filteredBins.filter(bin => bin.status === filter.status);
    }

    if (filter?.location) {
      // Filter by radius (simplified calculation)
      const { latitude, longitude, radius } = filter.location;
      filteredBins = filteredBins.filter(bin => {
        const distance = Math.sqrt(
          Math.pow(bin.location.latitude - latitude, 2) +
          Math.pow(bin.location.longitude - longitude, 2)
        ) * 111000; // Convert to meters (approximation)
        return distance <= radius;
      });
    }

    return createResponse(
      true,
      filteredBins,
      `Berhasil mengambil ${filteredBins.length} data tempat sampah`
    );
  },

  /**
   * Get detail satu tempat sampah
   */
  async getBinById(binId: string): Promise<ApiResponse<Bin>> {
    await delay(400);

    const location = PALEMBANG_LOCATIONS.find(loc => loc.id === binId);
    
    if (!location) {
      throw new ApiError(404, 'Tempat sampah tidak ditemukan');
    }

    const fillLevel = Math.floor(Math.random() * 100);
    const status: Bin['status'] =
      fillLevel >= 90 ? 'critical' :
      fillLevel >= 70 ? 'high' :
      fillLevel >= 40 ? 'medium' :
      fillLevel >= 20 ? 'low' : 'empty';

    const bin: Bin = {
      id: location.id,
      location: {
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address,
      },
      fillLevel,
      status,
      lastUpdated: new Date().toISOString(),
      type: location.type,
      capacity: 120,
      batteryLevel: 75 + Math.floor(Math.random() * 25),
      temperature: 28 + Math.floor(Math.random() * 7),
    };

    return createResponse(true, bin, 'Detail tempat sampah ditemukan');
  },

  /**
   * Update status tempat sampah (untuk collector)
   */
  async updateBinStatus(
    binId: string,
    status: Bin['status'],
    fillLevel: number
  ): Promise<ApiResponse<Bin>> {
    await delay(700);

    const location = PALEMBANG_LOCATIONS.find(loc => loc.id === binId);
    
    if (!location) {
      throw new ApiError(404, 'Tempat sampah tidak ditemukan');
    }

    const bin: Bin = {
      id: location.id,
      location: {
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address,
      },
      fillLevel,
      status,
      lastUpdated: new Date().toISOString(),
      type: location.type,
      capacity: 120,
      batteryLevel: 75 + Math.floor(Math.random() * 25),
      temperature: 28 + Math.floor(Math.random() * 7),
    };

    return createResponse(true, bin, 'Status tempat sampah berhasil diupdate');
  },

  /**
   * Get history untuk satu bin
   */
  async getBinHistory(
    binId: string,
    startDate?: string,
    endDate?: string
  ): Promise<ApiResponse<Array<{ timestamp: string; fillLevel: number; status: string }>>> {
    await delay(500);

    // Generate dummy history data
    const history = Array.from({ length: 10 }, (_, i) => ({
      timestamp: new Date(Date.now() - i * 3600000).toISOString(),
      fillLevel: Math.floor(Math.random() * 100),
      status: ['empty', 'low', 'medium', 'high'][Math.floor(Math.random() * 4)],
    }));

    return createResponse(true, history, 'Riwayat berhasil diambil');
  },
};

// ==================== TASK API ====================

export const taskApi = {
  /**
   * Get daftar tugas untuk collector
   */
  async getTasks(
    collectorId: string,
    filter?: { status?: 'pending' | 'in-progress' | 'completed' | 'all' }
  ): Promise<ApiResponse<Task[]>> {
    await delay(600);

    // Generate tasks dari bins dengan status critical/high
    const criticalLocations = PALEMBANG_LOCATIONS.filter((_, i) => i % 3 === 0).slice(0, 8);
    
    const tasks: Task[] = criticalLocations.map((loc, index) => {
      const statuses: Task['status'][] = ['pending', 'in-progress', 'completed'];
      const priorities: Task['priority'][] = ['high', 'medium', 'low'];
      
      return {
        id: `task-${loc.id}`,
        binId: loc.id,
        collectorId,
        status: statuses[index % 3],
        priority: priorities[index % 3],
        createdAt: new Date(Date.now() - index * 3600000).toISOString(),
        scheduledAt: new Date(Date.now() + index * 1800000).toISOString(),
        location: {
          latitude: loc.latitude,
          longitude: loc.longitude,
          address: loc.address,
        },
        estimatedDuration: 15 + Math.floor(Math.random() * 15), // 15-30 menit
        notes: `Pengambilan sampah di ${loc.name}`,
      };
    });

    // Apply filter
    let filteredTasks = tasks;
    if (filter?.status && filter.status !== 'all') {
      filteredTasks = tasks.filter(task => task.status === filter.status);
    }

    return createResponse(
      true,
      filteredTasks,
      `Berhasil mengambil ${filteredTasks.length} tugas`
    );
  },

  /**
   * Get detail satu task
   */
  async getTaskById(taskId: string): Promise<ApiResponse<Task>> {
    await delay(400);

    const location = PALEMBANG_LOCATIONS[0];
    
    const task: Task = {
      id: taskId,
      binId: location.id,
      collectorId: 'collector-123',
      status: 'pending',
      priority: 'high',
      createdAt: new Date().toISOString(),
      scheduledAt: new Date(Date.now() + 3600000).toISOString(),
      location: {
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address,
      },
      estimatedDuration: 20,
      notes: `Pengambilan sampah di ${location.name}`,
    };

    return createResponse(true, task, 'Detail tugas ditemukan');
  },

  /**
   * Create task baru
   */
  async createTask(
    binId: string,
    collectorId: string,
    scheduledAt: string,
    priority: Task['priority'],
    notes?: string
  ): Promise<ApiResponse<Task>> {
    await delay(700);

    const location = PALEMBANG_LOCATIONS.find(loc => loc.id === binId);
    
    if (!location) {
      throw new ApiError(404, 'Tempat sampah tidak ditemukan');
    }

    const task: Task = {
      id: `task-${Date.now()}`,
      binId,
      collectorId,
      status: 'pending',
      priority,
      createdAt: new Date().toISOString(),
      scheduledAt,
      location: {
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address,
      },
      estimatedDuration: 20,
      notes: notes || `Pengambilan sampah di ${location.name}`,
    };

    return createResponse(true, task, 'Tugas berhasil dibuat');
  },

  /**
   * Update status task
   */
  async updateTaskStatus(
    taskId: string,
    status: Task['status'],
    completedAt?: string,
    notes?: string
  ): Promise<ApiResponse<Task>> {
    await delay(600);

    const location = PALEMBANG_LOCATIONS[0];

    const task: Task = {
      id: taskId,
      binId: location.id,
      collectorId: 'collector-123',
      status,
      priority: 'high',
      createdAt: new Date().toISOString(),
      scheduledAt: new Date().toISOString(),
      completedAt,
      location: {
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address,
      },
      estimatedDuration: 20,
      notes: notes || `Pengambilan sampah di ${location.name}`,
    };

    return createResponse(true, task, 'Status tugas berhasil diupdate');
  },

  /**
   * Delete task
   */
  async deleteTask(taskId: string): Promise<ApiResponse<null>> {
    await delay(500);
    return createResponse(true, null, 'Tugas berhasil dihapus');
  },

  /**
   * Get statistik task untuk collector
   */
  async getTaskStats(collectorId: string): Promise<ApiResponse<{
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    todayCompleted: number;
  }>> {
    await delay(400);

    const stats = {
      total: 45,
      pending: 8,
      inProgress: 3,
      completed: 34,
      todayCompleted: 7,
    };

    return createResponse(true, stats, 'Statistik berhasil diambil');
  },
};

// ==================== NOTIFICATION API ====================

export const notificationApi = {
  /**
   * Get notifikasi pengguna
   */
  async getNotifications(
    userId: string,
    filter?: { read?: boolean; type?: string }
  ): Promise<ApiResponse<Array<{
    id: string;
    title: string;
    message: string;
    type: 'info' | 'warning' | 'success' | 'error';
    read: boolean;
    createdAt: string;
  }>>> {
    await delay(500);

    const notifications = [
      {
        id: 'notif-1',
        title: 'Tempat Sampah Penuh',
        message: 'Tempat sampah di MDP sudah 95% penuh',
        type: 'warning' as const,
        read: false,
        createdAt: new Date(Date.now() - 300000).toISOString(),
      },
      {
        id: 'notif-2',
        title: 'Tugas Selesai',
        message: 'Pengambilan sampah di MDP telah selesai',
        type: 'success' as const,
        read: true,
        createdAt: new Date(Date.now() - 600000).toISOString(),
      },
    ];

    return createResponse(true, notifications, 'Notifikasi berhasil diambil');
  },

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<ApiResponse<null>> {
    await delay(300);
    return createResponse(true, null, 'Notifikasi ditandai sudah dibaca');
  },
};

// Export all APIs
export const api = {
  auth: authApi,
  bins: binApi,
  tasks: taskApi,
  notifications: notificationApi,
};

export default api;
