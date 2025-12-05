/**
 * Leave Approval Screen
 * For Managers/Admins to approve or reject leave requests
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
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useLeaveStore, LeaveRequest, LeaveStatus } from '../../../store/leaveStore';
import { leaveService } from '../../../services/leaveService';
import { useAuthStore } from '../../../store/authStore';

export const LeaveApprovalScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const {
    leaveRequests,
    isLoadingRequests,
    requestsError,
    setLeaveRequests,
    setLoadingRequests,
    setRequestsError,
    updateLeaveRequest,
  } = useLeaveStore();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    loadPendingRequests();
  }, []);

  const loadPendingRequests = async () => {
    try {
      setLoadingRequests(true);
      setRequestsError(null);

      const result = await leaveService.getLeaveRequests({
        status: LeaveStatus.PENDING,
        page: 1,
        limit: 100,
      });

      setLeaveRequests(result.results);
    } catch (error: any) {
      console.error('[LeaveApprovalScreen] Load error:', error);
      setRequestsError(error.message || 'Failed to load pending requests');
    } finally {
      setLoadingRequests(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadPendingRequests();
  };

  const handleApprove = (request: LeaveRequest) => {
    Alert.prompt(
      'Approve Leave Request',
      `Approve leave request for ${request.employee_name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async (comments) => {
            try {
              setProcessingId(request.id);
              await leaveService.approveLeaveRequest(request.id, comments || undefined);
              updateLeaveRequest(request.id, { status: LeaveStatus.APPROVED });
              Alert.alert('Success', 'Leave request approved successfully');
              loadPendingRequests();
            } catch (error: any) {
              console.error('[LeaveApprovalScreen] Approve error:', error);
              Alert.alert('Error', error.message || 'Failed to approve leave request');
            } finally {
              setProcessingId(null);
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const handleReject = (request: LeaveRequest) => {
    Alert.prompt(
      'Reject Leave Request',
      `Reject leave request for ${request.employee_name}? Please provide a reason:`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async (comments) => {
            if (!comments || !comments.trim()) {
              Alert.alert('Error', 'Rejection reason is required');
              return;
            }

            try {
              setProcessingId(request.id);
              await leaveService.rejectLeaveRequest(request.id, comments);
              updateLeaveRequest(request.id, { status: LeaveStatus.REJECTED });
              Alert.alert('Success', 'Leave request rejected');
              loadPendingRequests();
            } catch (error: any) {
              console.error('[LeaveApprovalScreen] Reject error:', error);
              Alert.alert('Error', error.message || 'Failed to reject leave request');
            } finally {
              setProcessingId(null);
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const handleBulkApprove = () => {
    const pendingRequests = leaveRequests.filter((r) => r.status === LeaveStatus.PENDING);
    if (pendingRequests.length === 0) {
      Alert.alert('Info', 'No pending requests to approve');
      return;
    }

    Alert.alert(
      'Bulk Approve',
      `Approve all ${pendingRequests.length} pending requests?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve All',
          onPress: async () => {
            try {
              const ids = pendingRequests.map((r) => r.id);
              await leaveService.bulkApproveLeaveRequests(ids);
              pendingRequests.forEach((r) => {
                updateLeaveRequest(r.id, { status: LeaveStatus.APPROVED });
              });
              Alert.alert('Success', 'All requests approved successfully');
              loadPendingRequests();
            } catch (error: any) {
              console.error('[LeaveApprovalScreen] Bulk approve error:', error);
              Alert.alert('Error', error.message || 'Failed to bulk approve requests');
            }
          },
        },
      ]
    );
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

  const pendingRequests = leaveRequests.filter((r) => r.status === LeaveStatus.PENDING);

  if (isLoadingRequests && leaveRequests.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading pending requests...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Leave Approvals</Text>
          <Text style={styles.headerSubtitle}>
            {pendingRequests.length} pending request{pendingRequests.length !== 1 ? 's' : ''}
          </Text>
        </View>
        {pendingRequests.length > 0 && (
          <TouchableOpacity style={styles.bulkButton} onPress={handleBulkApprove}>
            <Text style={styles.bulkButtonText}>Approve All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Requests List */}
      <ScrollView
        style={styles.listContainer}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
      >
        {requestsError ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>{requestsError}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={loadPendingRequests}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : pendingRequests.length === 0 ? (
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>No pending leave requests</Text>
          </View>
        ) : (
          pendingRequests.map((request) => (
            <View key={request.id} style={styles.requestCard}>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('LeaveDetail' as never, { requestId: request.id } as never)
                }
              >
                <View style={styles.requestHeader}>
                  <View style={styles.requestInfo}>
                    <Text style={styles.employeeName}>{request.employee_name}</Text>
                    <Text style={styles.requestType}>
                      {formatLeaveType(request.leave_type_name || request.leave_type)}
                    </Text>
                  </View>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>Pending</Text>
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

              {/* Action Buttons */}
              <View style={styles.actionsContainer}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.approveButton]}
                  onPress={() => handleApprove(request)}
                  disabled={processingId === request.id}
                >
                  {processingId === request.id ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.actionButtonText}>Approve</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.rejectButton]}
                  onPress={() => handleReject(request)}
                  disabled={processingId === request.id}
                >
                  {processingId === request.id ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.actionButtonText}>Reject</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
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
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  bulkButton: {
    backgroundColor: '#34C759',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  bulkButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  listContainer: {
    flex: 1,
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
  employeeName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  requestType: {
    fontSize: 14,
    color: '#8E8E93',
  },
  statusBadge: {
    backgroundColor: '#FF9500',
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
    marginBottom: 12,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  actionButton: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  approveButton: {
    backgroundColor: '#34C759',
  },
  rejectButton: {
    backgroundColor: '#FF3B30',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

