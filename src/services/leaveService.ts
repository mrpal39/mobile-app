/**
 * Leave Service
 * API service for leave management
 */

import { apiClient } from '../core/api/ApiClient';
import { API_CONFIG } from '../config/constants';
import {
  LeaveType,
  LeaveStatus,
  type LeaveRequest,
  type LeaveBalance,
  type LeavePolicy,
  type LeaveStats,
} from '../store/leaveStore';

export class LeaveService {
  /**
   * Get leave requests
   */
  async getLeaveRequests(params?: {
    status?: LeaveStatus;
    employee_id?: string;
    leave_type?: LeaveType;
    start_date?: string;
    end_date?: string;
    page?: number;
    limit?: number;
  }): Promise<{ results: LeaveRequest[]; count: number; next: string | null; previous: string | null }> {
    try {
      const response = await apiClient.get<{
        results: any[];
        count: number;
        next: string | null;
        previous: string | null;
      }>(API_CONFIG.ENDPOINTS.LEAVE.REQUESTS, { params });

      if (response.success && response.data) {
        const apiData = response.data;
        const leaveTypeMap: Record<string, LeaveType> = {
          'Annual Leave': LeaveType.VACATION,
          'Vacation': LeaveType.VACATION,
          'Sick Leave': LeaveType.SICK,
          'Personal Leave': LeaveType.PERSONAL,
          'Maternity Leave': LeaveType.MATERNITY,
          'Paternity Leave': LeaveType.PATERNITY,
          'Bereavement Leave': LeaveType.BEREAVEMENT,
          'Emergency Leave': LeaveType.EMERGENCY,
          'Unpaid Leave': LeaveType.UNPAID,
          'Compensatory Leave': LeaveType.COMPENSATORY,
          'Study Leave': LeaveType.STUDY,
        };

        const results = (apiData.results || []).map((item: any) => ({
          id: String(item.id),
          employee_id: String(item.employee || item.employee_id),
          employee_name: item.employee_name || 'Unknown',
          leave_type: leaveTypeMap[item.leave_type_name] || LeaveType.PERSONAL,
          leave_type_name: item.leave_type_name,
          start_date: item.start_date,
          end_date: item.end_date,
          days_requested: item.total_days || item.days_requested || 0,
          reason: item.reason || '',
          status: (item.status as LeaveStatus) || LeaveStatus.PENDING,
          applied_date: item.created_at || item.applied_date,
          approved_by: item.approved_by,
          approved_by_name: item.approved_by_name,
          approved_date: item.approved_at || item.approved_date,
          comments: item.rejection_reason || item.comments,
          attachment_url: item.attachment_url,
        } as LeaveRequest));

        return {
          results,
          count: apiData.count || 0,
          next: apiData.next || null,
          previous: apiData.previous || null,
        };
      }

      throw new Error(response.message || 'Failed to fetch leave requests');
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch leave requests');
    }
  }

  /**
   * Get leave request by ID
   */
  async getLeaveRequestById(id: string): Promise<LeaveRequest> {
    try {
      const response = await apiClient.get<LeaveRequest>(
        `${API_CONFIG.ENDPOINTS.LEAVE.REQUEST_DETAIL}${id}/`
      );

      if (response.success && response.data) {
        return response.data as LeaveRequest;
      }

      throw new Error(response.message || 'Failed to fetch leave request');
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch leave request');
    }
  }

  /**
   * Create leave request
   */
  async createLeaveRequest(data: {
    leave_type: LeaveType;
    start_date: string;
    end_date: string;
    reason: string;
    attachment?: any;
  }): Promise<LeaveRequest> {
    try {
      const formData = new FormData();
      formData.append('leave_type', data.leave_type);
      formData.append('start_date', data.start_date);
      formData.append('end_date', data.end_date);
      formData.append('reason', data.reason);

      if (data.attachment) {
        formData.append('attachment', data.attachment);
      }

      const response = await apiClient.post<LeaveRequest>(
        API_CONFIG.ENDPOINTS.LEAVE.CREATE_REQUEST,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.success && response.data) {
        return response.data as LeaveRequest;
      }

      throw new Error(response.message || 'Failed to create leave request');
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create leave request');
    }
  }

  /**
   * Approve leave request
   */
  async approveLeaveRequest(id: string, comments?: string): Promise<void> {
    try {
      const response = await apiClient.post(
        `${API_CONFIG.ENDPOINTS.LEAVE.APPROVE}${id}/approve/`,
        { comments }
      );

      if (!response.success) {
        throw new Error(response.message || 'Failed to approve leave request');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to approve leave request');
    }
  }

  /**
   * Reject leave request
   */
  async rejectLeaveRequest(id: string, comments: string): Promise<void> {
    try {
      const response = await apiClient.post(
        `${API_CONFIG.ENDPOINTS.LEAVE.REJECT}${id}/reject/`,
        { comments }
      );

      if (!response.success) {
        throw new Error(response.message || 'Failed to reject leave request');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to reject leave request');
    }
  }

  /**
   * Cancel leave request
   */
  async cancelLeaveRequest(id: string, reason: string): Promise<void> {
    try {
      const response = await apiClient.post(
        `${API_CONFIG.ENDPOINTS.LEAVE.CANCEL}${id}/cancel/`,
        { reason }
      );

      if (!response.success) {
        throw new Error(response.message || 'Failed to cancel leave request');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to cancel leave request');
    }
  }

  /**
   * Get leave balances
   */
  async getLeaveBalances(employee_id?: string, year?: number): Promise<LeaveBalance[]> {
    try {
      const response = await apiClient.get<LeaveBalance[]>(API_CONFIG.ENDPOINTS.LEAVE.BALANCES, {
        params: { employee_id, year },
      });

      if (response.success && response.data) {
        return Array.isArray(response.data) ? response.data : [response.data];
      }

      throw new Error(response.message || 'Failed to fetch leave balances');
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch leave balances');
    }
  }

  /**
   * Get leave policies
   */
  async getLeavePolicies(): Promise<LeavePolicy[]> {
    try {
      const response = await apiClient.get<LeavePolicy[]>(API_CONFIG.ENDPOINTS.LEAVE.POLICIES);

      if (response.success && response.data) {
        return Array.isArray(response.data) ? response.data : [response.data];
      }

      throw new Error(response.message || 'Failed to fetch leave policies');
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch leave policies');
    }
  }

  /**
   * Get leave statistics
   */
  async getLeaveStats(params?: {
    employee_id?: string;
    department_id?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<LeaveStats> {
    try {
      const response = await apiClient.get<LeaveStats>(API_CONFIG.ENDPOINTS.LEAVE.STATS, {
        params,
      });

      if (response.success && response.data) {
        return response.data;
      }

      throw new Error(response.message || 'Failed to fetch leave stats');
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch leave stats');
    }
  }

  /**
   * Bulk approve leave requests
   */
  async bulkApproveLeaveRequests(ids: string[], comments?: string): Promise<void> {
    try {
      const response = await apiClient.post(
        `${API_CONFIG.ENDPOINTS.LEAVE.APPROVE}bulk/approve/`,
        { ids, comments }
      );

      if (!response.success) {
        throw new Error(response.message || 'Failed to bulk approve leave requests');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to bulk approve leave requests');
    }
  }
}

export const leaveService = new LeaveService();

