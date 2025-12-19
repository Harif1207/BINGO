export type UserRole = 'user' | 'collector';

export type WasteType = 'organic' | 'recyclable' | 'hazardous' | 'general';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
}

export interface Location {
  latitude: number;
  longitude: number;
}

export interface SmartBin {
  id: string;
  location: Location;
  address: string;
  fillLevel: number; // 0-100
  capacity: number; // in kg
  wasteTypes: WasteType[];
  lastEmptied: Date;
  status: 'active' | 'maintenance' | 'full';
}

export interface PickupRequest {
  id: string;
  userId: string;
  userName: string;
  location: Location;
  address: string;
  wasteType: WasteType;
  estimatedWeight: number;
  photoUri?: string;
  status: 'pending' | 'assigned' | 'in-progress' | 'completed' | 'cancelled';
  collectorId?: string;
  collectorName?: string;
  createdAt: Date;
  scheduledAt?: Date;
  completedAt?: Date;
  priority: 'low' | 'medium' | 'high';
}

export interface Task {
  id: string;
  type: 'pickup-request' | 'smart-bin-alert';
  location: Location;
  address: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'new' | 'in-progress' | 'completed';
  createdAt: Date;
  pickupRequest?: PickupRequest;
  smartBin?: SmartBin;
}

export interface Route {
  id: string;
  collectorId: string;
  tasks: Task[];
  optimizedPath: Location[];
  totalDistance: number;
  estimatedDuration: number; // in minutes
  status: 'active' | 'completed';
}
