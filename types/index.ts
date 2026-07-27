export type UserRole = 'user' | 'collector' | 'admin';

export type WasteType = 'organic' | 'anorganic' | 'recyclable' | 'hazardous' | 'general' | 'electronic' | 'textile';

export type WasteCategory = 'Organic' | 'Anorganic' | 'B3';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  bingoPoints?: number;
  securityQuestion?: string;
  securityAnswer?: string;
}

export interface SecurityToken {
  id: string;
  userId: string;
  email: string;
  token: string;
  createdAt: Date;
  expiresAt: Date;
  used: boolean;
}

export interface ForgotPasswordRequest {
  id: string;
  userId: string;
  userName: string;
  email: string;
  requestedAt: Date;
  status: 'pending' | 'resolved' | 'expired';
  securityToken?: string;
}

export interface Complaint {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  subject: string;
  description: string;
  category: 'technical' | 'service' | 'payment' | 'other';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  createdAt: Date;
  resolvedAt?: Date;
  adminNotes?: string;
}

export interface PhotoVerification {
  beforePhoto?: string;
  afterPhoto?: string;
  timestamp?: Date;
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface SmartBin {
  id: string;
  name?: string;
  location: Location & { address?: string };
  address?: string; // backward compatibility
  fillLevel: number; // 0-100
  capacity: number; // in L (liters)
  wasteTypes?: WasteType[];
  lastEmptied?: Date;
  lastUpdated?: string;
  status: 'active' | 'maintenance' | 'full' | 'critical' | 'high' | 'medium' | 'low' | 'empty';
  batteryLevel?: number; // 0-100
  temperature?: number; // in Celsius
  type?: 'public' | 'private' | 'residential';
}

export interface PickupRequest {
  id: string;
  userId: string;
  userName: string;
  location?: Location;
  address: string;
  wasteType: WasteType;
  wasteCategory?: WasteCategory;
  estimatedWeight: number; // thesis: stores tinggi volume sampah (cm)
  photoUri?: string;
  status: 'pending' | 'assigned' | 'in-progress' | 'completed' | 'cancelled';
  collectorId?: string;
  collectorName?: string;
  createdAt: Date;
  scheduledAt?: Date;
  completedAt?: Date;
  priority: 'low' | 'medium' | 'high';
  photoVerification?: PhotoVerification;
  bingoPointsAwarded?: number;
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
  photoVerification?: PhotoVerification;
  binId?: string;
  proofUrl?: string;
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
