/**
 * Mobile App Constants
 * Centralized configuration for mobile application
 */

// Environment Configuration
export const ENV = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  API_BASE_URL: process.env.API_BASE_URL || 'http://localhost:8000',
  WS_BASE_URL: process.env.WS_BASE_URL || 'ws://localhost:8000',
  API_VERSION: 'v2',
} as const;

// API Configuration
export const API_CONFIG = {
  BASE_URL: ENV.API_BASE_URL,
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
  MAX_RETRY_DELAY: 30000,
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/api/v1/auth/token/',
      REFRESH: '/api/v1/auth/token/refresh/',
      VERIFY: '/api/v1/auth/token/verify/',
      LOGOUT: '/api/v1/auth/logout/',
      PROFILE: '/api/v2/auth/user/',
    },
    ATTENDANCE: {
      LIST: '/api/v2/attendance/',
      CLOCK_IN: '/api/v2/attendance/clock-in/',
      CLOCK_OUT: '/api/v2/attendance/clock-out/',
      BREAK_START: '/api/v2/attendance/break/start/',
      BREAK_END: '/api/v2/attendance/break/end/',
    },
    CHAT: {
      CONVERSATIONS: '/api/v2/chat/conversations/',
      MESSAGES: '/api/v2/chat/messages/',
    },
    LEAVE: {
      REQUESTS: '/api/v2/leaves/leave-requests/',
      REQUEST_DETAIL: '/api/v2/leaves/requests/',
      CREATE_REQUEST: '/api/v2/leaves/requests',
      APPROVE: '/api/v2/leaves/requests/',
      REJECT: '/api/v2/leaves/requests/',
      CANCEL: '/api/v2/leaves/requests/',
      BALANCES: '/api/v2/leaves/balances',
      POLICIES: '/api/v2/leaves/policies',
      STATS: '/api/v2/leaves/leave-requests/stats/',
      CALENDAR: '/api/v2/leaves/calendar',
      EXPORT: '/api/v2/leaves/export',
    },
    SALARY: {
      PAYROLL: '/api/v2/salary/payroll/',
      STRUCTURES: '/api/v2/salary/structures/',
      PAYMENT_HISTORY: '/api/v2/salary/payments/',
      PAYSLIPS: '/api/v2/salary/payslips/',
      GENERATE_PAYROLL: '/api/v2/salary/payroll/generate/',
    },
    REPORTS: {
      ATTENDANCE_SUMMARY: '/api/v2/reports/attendance/summary/',
      LEAVE_SUMMARY: '/api/v2/reports/leave/summary/',
      DEPARTMENT_SUMMARY: '/api/v2/reports/departments/summary/',
      HR_REPORTS: '/api/v2/reports/hr/',
      EXPORT_ATTENDANCE: '/api/v2/reports/attendance/export/',
      EXPORT_LEAVE: '/api/v2/reports/leave/export/',
      GENERATE: '/api/v2/reports/generate/',
    },
    DOCUMENTS: {
      LIST: '/api/v2/documents/',
      UPLOAD: '/api/v2/documents/upload/',
      DOWNLOAD: '/api/v2/documents/',
      CATEGORIES: '/api/v2/documents/categories/',
    },
    EMPLOYEES: {
      LIST: '/api/v2/employees/',
      DETAIL: '/api/v2/employees/',
      CREATE: '/api/v2/employees/',
      UPDATE: '/api/v2/employees/',
    },
    NOTIFICATIONS: {
      LIST: '/api/v2/notifications/',
      MARK_READ: '/api/v2/notifications/',
      UNREAD_COUNT: '/api/v2/notifications/unread-count/',
    },
  },
} as const;

// WebSocket Configuration
export const WS_CONFIG = {
  BASE_URL: ENV.WS_BASE_URL,
  RECONNECT_DELAY: 1000,
  MAX_RECONNECT_DELAY: 30000,
  MAX_RECONNECT_ATTEMPTS: 10,
  PING_INTERVAL: 30000,
  CONNECTION_TIMEOUT: 10000,
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'attendance_access_token',
  REFRESH_TOKEN: 'attendance_refresh_token',
  TOKEN_META: 'attendance_token_meta',
  USER_DATA: 'attendance_user_data',
  TENANT_DATA: 'attendance_tenant_data',
  BIOMETRIC_ENABLED: 'attendance_biometric_enabled',
  OFFLINE_QUEUE: 'attendance_offline_queue',
} as const;

// User Roles
export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MANAGER: 'manager',
  EMPLOYEE: 'employee',
  HR: 'hr',
} as const;

// Token Configuration
export const TOKEN_CONFIG = {
  REFRESH_SAFETY_SECONDS: 90,
  ACCESS_TOKEN_LIFETIME: 24 * 60 * 60 * 1000, // 24 hours
  REFRESH_TOKEN_LIFETIME: 7 * 24 * 60 * 60 * 1000, // 7 days
} as const;

// Offline Configuration
export const OFFLINE_CONFIG = {
  SYNC_INTERVAL: 5 * 60 * 1000, // 5 minutes
  MAX_QUEUE_SIZE: 1000,
  RETRY_ATTEMPTS: 3,
} as const;

// Validation Rules
export const VALIDATION = {
  PASSWORD: {
    MIN_LENGTH: 8,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SPECIAL: true,
  },
  EMAIL: {
    MAX_LENGTH: 254,
  },
} as const;

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  INPUT: 'yyyy-MM-dd',
  DATETIME: 'MMM dd, yyyy HH:mm',
  TIME: 'HH:mm',
} as const;

export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES];

