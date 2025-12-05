/**
 * Leave Store
 * State management for leave requests, balances, and policies
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandSecureStorage } from '../core/storage/ZustandSecureStorage';

export enum LeaveType {
  VACATION = 'vacation',
  SICK = 'sick',
  PERSONAL = 'personal',
  MATERNITY = 'maternity',
  PATERNITY = 'paternity',
  BEREAVEMENT = 'bereavement',
  EMERGENCY = 'emergency',
  UNPAID = 'unpaid',
  COMPENSATORY = 'compensatory',
  STUDY = 'study',
}

export enum LeaveStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  employee_name: string;
  leave_type: LeaveType;
  leave_type_name?: string;
  start_date: string;
  end_date: string;
  days_requested: number;
  reason: string;
  status: LeaveStatus;
  applied_date: string;
  approved_by?: string;
  approved_by_name?: string;
  approved_date?: string;
  comments?: string;
  attachment_url?: string;
}

export interface LeaveBalance {
  employee_id: string;
  leave_type: LeaveType;
  total_days: number;
  used_days: number;
  remaining_days: number;
  year: number;
}

export interface LeavePolicy {
  id: string;
  leave_type: LeaveType;
  max_days_per_year: number;
  carry_forward_days: number;
  requires_approval: boolean;
  advance_notice_days: number;
  max_consecutive_days: number;
  is_active: boolean;
}

export interface LeaveStats {
  total_requests: number;
  pending_requests: number;
  approved_requests: number;
  rejected_requests: number;
  total_days_taken: number;
  average_processing_time: number;
}

interface LeaveState {
  // Leave Requests
  leaveRequests: LeaveRequest[];
  selectedRequest: LeaveRequest | null;
  isLoadingRequests: boolean;
  requestsError: string | null;

  // Leave Balances
  leaveBalances: LeaveBalance[];
  isLoadingBalances: boolean;
  balancesError: string | null;

  // Leave Policies
  leavePolicies: LeavePolicy[];
  isLoadingPolicies: boolean;
  policiesError: string | null;

  // Leave Stats
  leaveStats: LeaveStats | null;
  isLoadingStats: boolean;
  statsError: string | null;

  // Filters
  filters: {
    status?: LeaveStatus;
    leave_type?: LeaveType;
    start_date?: string;
    end_date?: string;
  };

  // Actions
  setLeaveRequests: (requests: LeaveRequest[]) => void;
  addLeaveRequest: (request: LeaveRequest) => void;
  updateLeaveRequest: (id: string, request: Partial<LeaveRequest>) => void;
  removeLeaveRequest: (id: string) => void;
  setSelectedRequest: (request: LeaveRequest | null) => void;
  setLoadingRequests: (loading: boolean) => void;
  setRequestsError: (error: string | null) => void;

  setLeaveBalances: (balances: LeaveBalance[]) => void;
  setLoadingBalances: (loading: boolean) => void;
  setBalancesError: (error: string | null) => void;

  setLeavePolicies: (policies: LeavePolicy[]) => void;
  setLoadingPolicies: (loading: boolean) => void;
  setPoliciesError: (error: string | null) => void;

  setLeaveStats: (stats: LeaveStats | null) => void;
  setLoadingStats: (loading: boolean) => void;
  setStatsError: (error: string | null) => void;

  setFilters: (filters: Partial<LeaveState['filters']>) => void;
  clearFilters: () => void;

  // Hydration state
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}

export const useLeaveStore = create<LeaveState>()(
  persist(
    (set, get) => ({
      // Initial state
      leaveRequests: [],
      selectedRequest: null,
      isLoadingRequests: false,
      requestsError: null,

      leaveBalances: [],
      isLoadingBalances: false,
      balancesError: null,

      leavePolicies: [],
      isLoadingPolicies: false,
      policiesError: null,

      leaveStats: null,
      isLoadingStats: false,
      statsError: null,

      filters: {},

      _hasHydrated: false,

      // Actions
      setLeaveRequests: (requests) => set({ leaveRequests: requests }),
      addLeaveRequest: (request) =>
        set((state) => ({
          leaveRequests: [request, ...state.leaveRequests],
        })),
      updateLeaveRequest: (id, updates) =>
        set((state) => ({
          leaveRequests: state.leaveRequests.map((req) =>
            req.id === id ? { ...req, ...updates } : req
          ),
        })),
      removeLeaveRequest: (id) =>
        set((state) => ({
          leaveRequests: state.leaveRequests.filter((req) => req.id !== id),
        })),
      setSelectedRequest: (request) => set({ selectedRequest: request }),
      setLoadingRequests: (loading) => set({ isLoadingRequests: loading }),
      setRequestsError: (error) => set({ requestsError: error }),

      setLeaveBalances: (balances) => set({ leaveBalances: balances }),
      setLoadingBalances: (loading) => set({ isLoadingBalances: loading }),
      setBalancesError: (error) => set({ balancesError: error }),

      setLeavePolicies: (policies) => set({ leavePolicies: policies }),
      setLoadingPolicies: (loading) => set({ isLoadingPolicies: loading }),
      setPoliciesError: (error) => set({ policiesError: error }),

      setLeaveStats: (stats) => set({ leaveStats: stats }),
      setLoadingStats: (loading) => set({ isLoadingStats: loading }),
      setStatsError: (error) => set({ statsError: error }),

      setFilters: (newFilters) =>
        set((state) => ({
          filters: { ...state.filters, ...newFilters },
        })),
      clearFilters: () => set({ filters: {} }),

      setHasHydrated: (state) => {
        set({ _hasHydrated: state });
      },
    }),
    {
      name: 'leave-storage',
      storage: createJSONStorage(() => zustandSecureStorage),
      partialize: (state) => ({
        leaveRequests: state.leaveRequests,
        leaveBalances: state.leaveBalances,
        leavePolicies: state.leavePolicies,
        filters: state.filters,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

