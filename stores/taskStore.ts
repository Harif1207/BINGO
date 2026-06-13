import { create } from 'zustand';
import { Task, PickupRequest } from '@/types';

interface TaskState {
  tasks: Task[];
  pickupRequests: PickupRequest[];
  isLoading: boolean;
  newRequestsCount: number; // Count of new pickup requests for collectors
  addTask: (task: Task) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  addPickupRequest: (request: PickupRequest) => void;
  updatePickupRequest: (requestId: string, updates: Partial<PickupRequest>) => void;
  assignPickupToCollector: (requestId: string, collectorId: string, collectorName: string) => void;
  completePickupRequest: (requestId: string, photoVerification?: any) => void;
  clearNewRequestsCount: () => void;
  getTasksByStatus: (status: Task['status']) => Task[];
  getRequestsByStatus: (status: PickupRequest['status']) => PickupRequest[];
  getPendingRequestsForCollector: () => PickupRequest[];
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  pickupRequests: [],
  isLoading: false,
  newRequestsCount: 0,

  addTask: (task) =>
    set((state) => ({
      tasks: [task, ...state.tasks],
    })),

  updateTask: (taskId, updates) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId ? { ...task, ...updates } : task
      ),
    })),

  addPickupRequest: (request) =>
    set((state) => ({
      pickupRequests: [request, ...state.pickupRequests],
      newRequestsCount: state.newRequestsCount + 1, // Increment for new pickup requests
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
        req.id === requestId ? { 
          ...req, 
          status: 'assigned' as const, 
          collectorId, 
          collectorName,
          scheduledAt: new Date()
        } : req
      ),
    })),

  completePickupRequest: (requestId, photoVerification) =>
    set((state) => ({
      pickupRequests: state.pickupRequests.map((req) =>
        req.id === requestId ? { 
          ...req, 
          status: 'completed' as const, 
          completedAt: new Date(),
          photoVerification,
          bingoPointsAwarded: req.estimatedWeight * 10 // 10 points per kg
        } : req
      ),
    })),

  clearNewRequestsCount: () =>
    set(() => ({
      newRequestsCount: 0,
    })),

  getTasksByStatus: (status) => {
    return get().tasks.filter((task) => task.status === status);
  },

  getRequestsByStatus: (status) => {
    return get().pickupRequests.filter((req) => req.status === status);
  },

  getPendingRequestsForCollector: () => {
    return get().pickupRequests.filter((req) => req.status === 'pending');
  },
}));
