/**
 * Leave List Screen
 * Display list of leave requests with filters
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useLeaveStore, LeaveRequest, LeaveStatus } from '../../../store/leaveStore';
import { leaveService } from '../../../services/leaveService';
import { useAuthStore } from '../../../store/authStore';

export const LeaveListScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const {
    leaveRequests,
    isLoadingRequests,
    requestsError,
    filters,
    setLeaveRequests,
    setLoadingRequests,
    setRequestsError,
    setFilters,
  } = useLeaveStore();

  const [selectedStatus, setSelectedStatus] = useState<LeaveStatus | 'all'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadLeaveRequests();
  }, [selectedStatus, filters]);

  const loadLeaveRequests = async () => {
    try {
      setLoadingRequests(true);
      setRequestsError(null);

      const params: any = {
        page: 1,
        limit: 50,
      };

      if (selectedStatus !== 'all') {
        params.status = selectedStatus;
      }

      if (filters.start_date) {
        params.start_date = filters.start_date;
      }

      if (filters.end_date) {
        params.end_date = filters.end_date;
      }

      if (filters.leave_type) {
        params.leave_type = filters.leave_type;
      }

      // If employee, only fetch their own requests
      if (user?.role === 'employee' && user?.id) {
        params.employee_id = user.id;
      }

      const result = await leaveService.getLeaveRequests(params);
      setLeaveRequests(result.results);
    } catch (error: any) {
      console.error('[LeaveListScreen] Load error:', error);
      setRequestsError(error.message || 'Failed to load leave requests');
      Alert.alert('Error', error.message || 'Failed to load leave requests');
    } finally {
      setLoadingRequests(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadLeaveRequests();
  };

  const getStatusColor = (status: LeaveStatus) => {
    switch (status) {
      case LeaveStatus.APPROVED:
        return '#34C759';
      case LeaveStatus.REJECTED:
        return '#FF3B30';
      case LeaveStatus.PENDING:
        return '#FF9500';
      case LeaveStatus.CANCELLED:
        return '#8E8E93';
      default:
        return '#8E8E93';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatLeaveType = (type: string) => {
    return type
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Leave Requests</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.balanceButton}
            onPress={() => navigation.navigate('LeaveBalance' as never)}
          >
            <Text style={styles.balanceButtonText}>Balance</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('CreateLeaveRequest' as never)}
          >
            <Text style={styles.addButtonText}>+ New</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Status Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        {['all', LeaveStatus.PENDING, LeaveStatus.APPROVED, LeaveStatus.REJECTED].map(
          (status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterChip,
                selectedStatus === status && styles.filterChipActive,
              ]}
              onPress={() => setSelectedStatus(status as any)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedStatus === status && styles.filterChipTextActive,
                ]}
              >
                {status === 'all'
                  ? 'All'
                  : status.charAt(0).toUpperCase() + status.slice(1)}
              </Text>
            </TouchableOpacity>
          )
        )}
      </ScrollView>

      {/* Leave Requests List */}
      <ScrollView
        style={styles.listContainer}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
      >
        {isLoadingRequests && leaveRequests.length === 0 ? (
          <View style={styles.centerContainer}>
            <Text style={styles.loadingText}>Loading leave requests...</Text>
          </View>
        ) : requestsError ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>{requestsError}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={loadLeaveRequests}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : leaveRequests.length === 0 ? (
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>No leave requests found</Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => navigation.navigate('CreateLeaveRequest' as never)}
            >
              <Text style={styles.createButtonText}>Create Leave Request</Text>
            </TouchableOpacity>
          </View>
        ) : (
          leaveRequests.map((request) => (
            <TouchableOpacity
              key={request.id}
              style={styles.requestCard}
              onPress={() => {
                navigation.navigate('LeaveDetail' as never, { requestId: request.id } as never);
              }}
            >
              <View style={styles.requestHeader}>
                <View style={styles.requestInfo}>
                  <Text style={styles.requestType}>{formatLeaveType(request.leave_type)}</Text>
                  {user?.role !== 'employee' && (
                    <Text style={styles.employeeName}>{request.employee_name}</Text>
                  )}
                </View>
                <View
                  style={[styles.statusBadge, { backgroundColor: getStatusColor(request.status) }]}
                >
                  <Text style={styles.statusText}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </Text>
                </View>
              </View>

              <View style={styles.requestDetails}>
                <Text style={styles.dateText}>
                  {formatDate(request.start_date)} - {formatDate(request.end_date)}
                </Text>
                <Text style={styles.daysText}>{request.days_requested} days</Text>
              </View>

              {request.reason && (
                <Text style={styles.reasonText} numberOfLines={2}>
                  {request.reason}
                </Text>
              )}

              <Text style={styles.appliedDate}>
                Applied: {formatDate(request.applied_date)}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  balanceButton: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
  },
  balanceButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  filterContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  filterContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F2F2F7',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#007AFF',
  },
  filterChipText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  listContainer: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    fontSize: 16,
    color: '#8E8E93',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginBottom: 16,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 16,
  },
  createButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  requestInfo: {
    flex: 1,
  },
  requestType: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  employeeName: {
    fontSize: 14,
    color: '#8E8E93',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  requestDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  dateText: {
    fontSize: 14,
    color: '#000000',
  },
  daysText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  reasonText: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
  appliedDate: {
    fontSize: 12,
    color: '#8E8E93',
  },
});

