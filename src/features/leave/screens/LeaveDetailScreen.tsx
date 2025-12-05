/**
 * Leave Detail Screen
 * Display detailed information about a leave request
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useLeaveStore, LeaveStatus } from '../../../store/leaveStore';
import { leaveService } from '../../../services/leaveService';
import { useAuthStore } from '../../../store/authStore';

export const LeaveDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { requestId } = route.params as { requestId: string };
  const { user } = useAuthStore();
  const { selectedRequest, setSelectedRequest, updateLeaveRequest } = useLeaveStore();

  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadLeaveRequest();
  }, [requestId]);

  const loadLeaveRequest = async () => {
    try {
      setIsLoading(true);
      const request = await leaveService.getLeaveRequestById(requestId);
      setSelectedRequest(request);
    } catch (error: any) {
      console.error('[LeaveDetailScreen] Load error:', error);
      Alert.alert('Error', error.message || 'Failed to load leave request');
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (!selectedRequest) return;

    Alert.alert(
      'Cancel Leave Request',
      'Are you sure you want to cancel this leave request?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsProcessing(true);
              await leaveService.cancelLeaveRequest(
                selectedRequest.id,
                'Cancelled by employee'
              );
              updateLeaveRequest(selectedRequest.id, { status: LeaveStatus.CANCELLED });
              Alert.alert('Success', 'Leave request cancelled successfully', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error: any) {
              console.error('[LeaveDetailScreen] Cancel error:', error);
              Alert.alert('Error', error.message || 'Failed to cancel leave request');
            } finally {
              setIsProcessing(false);
            }
          },
        },
      ]
    );
  };

  const handleApprove = () => {
    if (!selectedRequest) return;

    Alert.prompt(
      'Approve Leave Request',
      'Add optional comments:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async (comments) => {
            try {
              setIsProcessing(true);
              await leaveService.approveLeaveRequest(selectedRequest.id, comments || undefined);
              updateLeaveRequest(selectedRequest.id, { status: LeaveStatus.APPROVED });
              Alert.alert('Success', 'Leave request approved successfully', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error: any) {
              console.error('[LeaveDetailScreen] Approve error:', error);
              Alert.alert('Error', error.message || 'Failed to approve leave request');
            } finally {
              setIsProcessing(false);
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const handleReject = () => {
    if (!selectedRequest) return;

    Alert.prompt(
      'Reject Leave Request',
      'Please provide a reason for rejection:',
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
              setIsProcessing(true);
              await leaveService.rejectLeaveRequest(selectedRequest.id, comments);
              updateLeaveRequest(selectedRequest.id, { status: LeaveStatus.REJECTED });
              Alert.alert('Success', 'Leave request rejected', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error: any) {
              console.error('[LeaveDetailScreen] Reject error:', error);
              Alert.alert('Error', error.message || 'Failed to reject leave request');
            } finally {
              setIsProcessing(false);
            }
          },
        },
      ],
      'plain-text'
    );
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
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatLeaveType = (type: string) => {
    return type
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const canApproveReject = () => {
    if (!user) return false;
    return (
      (user.role === 'admin' || user.role === 'manager' || user.role === 'hr') &&
      selectedRequest?.status === LeaveStatus.PENDING
    );
  };

  const canCancel = () => {
    return (
      selectedRequest?.status === LeaveStatus.PENDING &&
      selectedRequest?.employee_id === user?.id
    );
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading leave request...</Text>
      </View>
    );
  }

  if (!selectedRequest) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Leave request not found</Text>
        <TouchableOpacity style={styles.button} onPress={() => navigation.goBack()}>
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Status Header */}
      <View style={[styles.statusHeader, { backgroundColor: getStatusColor(selectedRequest.status) }]}>
        <Text style={styles.statusTitle}>
          {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
        </Text>
      </View>

      {/* Leave Details Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Leave Details</Text>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Leave Type</Text>
          <Text style={styles.detailValue}>
            {formatLeaveType(selectedRequest.leave_type_name || selectedRequest.leave_type)}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Start Date</Text>
          <Text style={styles.detailValue}>{formatDate(selectedRequest.start_date)}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>End Date</Text>
          <Text style={styles.detailValue}>{formatDate(selectedRequest.end_date)}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Total Days</Text>
          <Text style={styles.detailValue}>{selectedRequest.days_requested} days</Text>
        </View>

        {user?.role !== 'employee' && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Employee</Text>
            <Text style={styles.detailValue}>{selectedRequest.employee_name}</Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Applied Date</Text>
          <Text style={styles.detailValue}>{formatDate(selectedRequest.applied_date)}</Text>
        </View>

        {selectedRequest.approved_by_name && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>
              {selectedRequest.status === LeaveStatus.APPROVED ? 'Approved By' : 'Rejected By'}
            </Text>
            <Text style={styles.detailValue}>{selectedRequest.approved_by_name}</Text>
          </View>
        )}

        {selectedRequest.approved_date && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>
              {selectedRequest.status === LeaveStatus.APPROVED ? 'Approved Date' : 'Rejected Date'}
            </Text>
            <Text style={styles.detailValue}>{formatDate(selectedRequest.approved_date)}</Text>
          </View>
        )}
      </View>

      {/* Reason Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Reason</Text>
        <Text style={styles.reasonText}>{selectedRequest.reason || 'No reason provided'}</Text>
      </View>

      {/* Comments Card */}
      {selectedRequest.comments && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Comments</Text>
          <Text style={styles.commentsText}>{selectedRequest.comments}</Text>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        {canCancel() && (
          <TouchableOpacity
            style={[styles.actionButton, styles.cancelButton]}
            onPress={handleCancel}
            disabled={isProcessing}
          >
            <Text style={styles.actionButtonText}>Cancel Request</Text>
          </TouchableOpacity>
        )}

        {canApproveReject() && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, styles.approveButton]}
              onPress={handleApprove}
              disabled={isProcessing}
            >
              <Text style={styles.actionButtonText}>Approve</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={handleReject}
              disabled={isProcessing}
            >
              <Text style={styles.actionButtonText}>Reject</Text>
            </TouchableOpacity>
          </>
        )}

        {isProcessing && (
          <View style={styles.processingContainer}>
            <ActivityIndicator size="small" color="#007AFF" />
            <Text style={styles.processingText}>Processing...</Text>
          </View>
        )}
      </View>
    </ScrollView>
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
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginBottom: 16,
  },
  statusHeader: {
    padding: 20,
    alignItems: 'center',
  },
  statusTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  card: {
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
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  detailLabel: {
    fontSize: 14,
    color: '#8E8E93',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
    textAlign: 'right',
  },
  reasonText: {
    fontSize: 16,
    color: '#000000',
    lineHeight: 24,
  },
  commentsText: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
  },
  actionsContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  actionButton: {
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  cancelButton: {
    backgroundColor: '#8E8E93',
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
  processingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  processingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#8E8E93',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

