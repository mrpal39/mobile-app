/**
 * Create Leave Request Screen
 * Form to create a new leave request
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useLeaveStore, LeaveType } from '../../../store/leaveStore';
import { leaveService } from '../../../services/leaveService';
import { useAuthStore } from '../../../store/authStore';

export const CreateLeaveRequestScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const { addLeaveRequest, setLoadingRequests } = useLeaveStore();

  const [leaveType, setLeaveType] = useState<LeaveType>(LeaveType.PERSONAL);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [reason, setReason] = useState('');
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const leaveTypes = [
    { value: LeaveType.VACATION, label: 'Vacation' },
    { value: LeaveType.SICK, label: 'Sick Leave' },
    { value: LeaveType.PERSONAL, label: 'Personal' },
    { value: LeaveType.MATERNITY, label: 'Maternity' },
    { value: LeaveType.PATERNITY, label: 'Paternity' },
    { value: LeaveType.BEREAVEMENT, label: 'Bereavement' },
    { value: LeaveType.EMERGENCY, label: 'Emergency' },
    { value: LeaveType.UNPAID, label: 'Unpaid' },
    { value: LeaveType.COMPENSATORY, label: 'Compensatory' },
    { value: LeaveType.STUDY, label: 'Study' },
  ];

  const calculateDays = () => {
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const handleSubmit = async () => {
    if (!reason.trim()) {
      Alert.alert('Validation Error', 'Please provide a reason for your leave request');
      return;
    }

    if (startDate > endDate) {
      Alert.alert('Validation Error', 'End date must be after start date');
      return;
    }

    setIsSubmitting(true);

    try {
      const formattedStartDate = startDate.toISOString().split('T')[0];
      const formattedEndDate = endDate.toISOString().split('T')[0];

      const newRequest = await leaveService.createLeaveRequest({
        leave_type: leaveType,
        start_date: formattedStartDate,
        end_date: formattedEndDate,
        reason: reason.trim(),
      });

      addLeaveRequest(newRequest);
      Alert.alert('Success', 'Leave request created successfully', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      console.error('[CreateLeaveRequestScreen] Submit error:', error);
      Alert.alert('Error', error.message || 'Failed to create leave request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Leave Type Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>Leave Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
            {leaveTypes.map((type) => (
              <TouchableOpacity
                key={type.value}
                style={[
                  styles.typeChip,
                  leaveType === type.value && styles.typeChipActive,
                ]}
                onPress={() => setLeaveType(type.value)}
              >
                <Text
                  style={[
                    styles.typeChipText,
                    leaveType === type.value && styles.typeChipTextActive,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Date Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>Start Date</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowStartPicker(true)}
          >
            <Text style={styles.dateButtonText}>{formatDate(startDate)}</Text>
          </TouchableOpacity>
          {showStartPicker && Platform.OS === 'android' && (
            <Text style={styles.dateButtonText}>
              Please use a date picker component or install @react-native-community/datetimepicker
            </Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>End Date</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowEndPicker(true)}
          >
            <Text style={styles.dateButtonText}>{formatDate(endDate)}</Text>
          </TouchableOpacity>
          {showEndPicker && Platform.OS === 'android' && (
            <Text style={styles.dateButtonText}>
              Please use a date picker component or install @react-native-community/datetimepicker
            </Text>
          )}
        </View>

        {/* Days Calculation */}
        <View style={styles.section}>
          <View style={styles.daysCard}>
            <Text style={styles.daysLabel}>Total Days</Text>
            <Text style={styles.daysValue}>{calculateDays()} days</Text>
          </View>
        </View>

        {/* Reason */}
        <View style={styles.section}>
          <Text style={styles.label}>Reason *</Text>
          <TextInput
            style={styles.reasonInput}
            placeholder="Enter reason for leave..."
            placeholderTextColor="#8E8E93"
            multiline
            numberOfLines={4}
            value={reason}
            onChangeText={setReason}
            textAlignVertical="top"
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  typeScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  typeChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
    marginRight: 8,
  },
  typeChipActive: {
    backgroundColor: '#007AFF',
  },
  typeChipText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  typeChipTextActive: {
    color: '#FFFFFF',
  },
  dateButton: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  dateButtonText: {
    fontSize: 16,
    color: '#000000',
  },
  daysCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  daysLabel: {
    fontSize: 16,
    color: '#8E8E93',
  },
  daysValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  reasonInput: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    fontSize: 16,
    color: '#000000',
    minHeight: 100,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  submitButtonDisabled: {
    backgroundColor: '#8E8E93',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

