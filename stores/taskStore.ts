import { create } from 'zustand';
import { Task, PickupRequest } from '@/types';

interface TaskState {
  tasks: Task[];
  pickupRequests: PickupRequest[];
  isLoading: boolean;
  addTask: (task: Task) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  addPickupRequest: (request: PickupRequest) => void;
  updatePickupRequest: (requestId: string, updates: Partial<PickupRequest>) => void;
  getTasksByStatus: (status: Task['status']) => Task[];
  getRequestsByStatus: (status: PickupRequest['status']) => PickupRequest[];
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  pickupRequests: [],
  isLoading: false,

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
    })),

  updatePickupRequest: (requestId, updates) =>
    set((state) => ({
      pickupRequests: state.pickupRequests.map((req) =>
        req.id === requestId ? { ...req, ...updates } : req
      ),
    })),

  getTasksByStatus: (status) => {
    return get().tasks.filter((task) => task.status === status);
  },

  getRequestsByStatus: (status) => {
    return get().pickupRequests.filter((req) => req.status === status);
  },
}));
