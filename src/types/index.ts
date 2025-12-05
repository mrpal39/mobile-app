/**
 * TypeScript Type Definitions
 * Centralized type definitions for the mobile app
 */

// User Types
export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'super_admin' | 'admin' | 'manager' | 'employee' | 'hr';
  avatar?: string;
  phone_number?: string;
  department?: Department;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
}

// Auth Types
export interface AuthTokens {
  access: string;
  refresh: string;
  expires_in?: number;
  expires_at?: number;
  refresh_expires_at?: number;
}

export interface TokenMeta {
  access_expires_at: number;
  refresh_expires_at?: number;
  refresh_expires_in?: number;
  session?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
  tenant_subdomain?: string;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  data?: {
    user: User;
    tokens: AuthTokens;
    token_meta?: TokenMeta;
    tenant?: Tenant;
  };
  errors?: Record<string, string[]>;
}

// Tenant Types
export interface Tenant {
  id: string;
  name: string;
  slug: string;
  subdomain: string;
  domain?: string;
  is_active: boolean;
  settings?: TenantSettings;
}

export interface TenantSettings {
  timezone?: string;
  locale?: string;
  features?: Record<string, boolean>;
}

// Attendance Types
export interface AttendanceRecord {
  id: string;
  user: string;
  check_in_time: string;
  check_out_time?: string;
  break_start_time?: string;
  break_end_time?: string;
  location?: Location;
  photo_url?: string;
  status: 'checked_in' | 'checked_out' | 'on_break';
  created_at: string;
  updated_at: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  accuracy?: number;
}

export interface CheckInRequest {
  location?: Location;
  photo?: string;
  notes?: string;
}

// Chat Types
export interface Conversation {
  id: string;
  name?: string;
  type: 'direct' | 'group';
  participants: User[];
  last_message?: Message;
  unread_count: number;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender: User;
  content: string;
  message_type: 'text' | 'image' | 'file';
  reply_to?: string;
  read_by: string[];
  created_at: string;
  updated_at: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  count: number;
  next?: string;
  previous?: string;
  page: number;
  page_size: number;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  errors?: Record<string, string[]>;
}

// Offline Types
export interface OfflineQueueItem {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  body?: any;
  headers?: Record<string, string>;
  retry_count: number;
  created_at: number;
  last_attempt?: number;
}

export interface SyncStatus {
  is_syncing: boolean;
  last_sync?: number;
  pending_count: number;
  failed_count: number;
}

// WebSocket Types
export interface WebSocketMessage {
  type: string;
  data?: any;
  timestamp?: string;
}

export interface WebSocketConnectionState {
  is_connected: boolean;
  is_connecting: boolean;
  reconnect_attempts: number;
  last_connected?: number;
  error?: string;
}

// Navigation Types
export type RootStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
  // Admin screens
  AdminPanel: undefined;
  Employees: undefined;
  Reports: undefined;
  // Common screens
  CheckIn: undefined;
  ChatDetail: { conversationId: string };
  AttendanceDetail: { id: string };
  CreateLeaveRequest: undefined;
  LeaveDetail: { requestId: string };
  LeaveBalance: undefined;
  LeaveApproval: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  BiometricSetup: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Attendance: undefined;
  Leave: undefined;
  Chat: undefined;
  Profile: undefined;
};

export type AttendanceStackParamList = {
  AttendanceList: undefined;
  CheckIn: undefined;
  AttendanceDetail: { id: string };
};

export type ChatStackParamList = {
  ChatList: undefined;
  ChatDetail: { conversationId: string };
};

export type LeaveStackParamList = {
  LeaveList: undefined;
  CreateLeaveRequest: undefined;
  LeaveDetail: { requestId: string };
  LeaveBalance: undefined;
  LeaveApproval: undefined;
};

export type DrawerParamList = {
  MainTabs: {
    screen?: keyof MainTabParamList;
    params?: any;
  };
  AdminPanel: undefined;
  Employees: undefined;
  Reports: undefined;
  Documents: undefined;
  Settings: undefined;
  Notifications: undefined;
  Help: undefined;
};

