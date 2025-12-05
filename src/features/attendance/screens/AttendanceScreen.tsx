/**
 * Attendance Screen
 * Main attendance screen with check-in/out functionality and history
 */

import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAttendanceStore } from '../../../store/attendanceStore';
import { apiClient } from '../../../core/api/ApiClient';
import { API_CONFIG } from '../../../config/constants';

export const AttendanceScreen: React.FC = () => {
  const navigation = useNavigation();
  const { isCheckedIn, isOnBreak, checkInTime, todayRecord, setTodayRecord } = useAttendanceStore();

  useEffect(() => {
    loadTodayRecord();
  }, []);

  const loadTodayRecord = async () => {
    try {
      const response = await apiClient.get(
        `${API_CONFIG.ENDPOINTS.ATTENDANCE.LIST}?page=1&page_size=1`
      );

      if (response.success && response.data?.results?.[0]) {
        const record = response.data.results[0];
        const today = new Date().toDateString();
        const recordDate = new Date(record.check_in_time).toDateString();

        if (today === recordDate) {
          setTodayRecord(record);
        }
      }
    } catch (error) {
      console.error('[AttendanceScreen] Load error:', error);
    }
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDuration = () => {
    if (!checkInTime) return '0h 0m';
    const start = new Date(checkInTime).getTime();
    const end = new Date().getTime();
    const hours = Math.floor((end - start) / (1000 * 60 * 60));
    const minutes = Math.floor(((end - start) % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <ScrollView style={styles.container}>
      {/* Status Card */}
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <View style={[styles.statusIndicator, isCheckedIn && styles.statusIndicatorActive]} />
          <Text style={styles.statusTitle}>
            {isCheckedIn ? (isOnBreak ? 'On Break' : 'Checked In') : 'Not Checked In'}
          </Text>
        </View>

        {isCheckedIn && (
          <View style={styles.statusDetails}>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Check In:</Text>
              <Text style={styles.statusValue}>{formatTime(checkInTime || undefined)}</Text>
            </View>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Duration:</Text>
              <Text style={styles.statusValue}>{getDuration()}</Text>
            </View>
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.actionButton, isCheckedIn && styles.actionButtonOut]}
          onPress={() => navigation.navigate('CheckIn' as never)}
        >
          <Text style={styles.actionButtonText}>
            {isCheckedIn ? 'Check Out' : 'Check In'}
          </Text>
        </TouchableOpacity>

        {isCheckedIn && !isOnBreak && (
          <TouchableOpacity
            style={styles.breakButton}
            onPress={async () => {
              try {
                const response = await apiClient.post(API_CONFIG.ENDPOINTS.ATTENDANCE.BREAK_START);
                if (response.success) {
                  useAttendanceStore.getState().setOnBreak(true, new Date().toISOString());
                }
              } catch (error) {
                console.error('[AttendanceScreen] Break start error:', error);
              }
            }}
          >
            <Text style={styles.breakButtonText}>Start Break</Text>
          </TouchableOpacity>
        )}

        {isOnBreak && (
          <TouchableOpacity
            style={styles.breakButton}
            onPress={async () => {
              try {
                const response = await apiClient.post(API_CONFIG.ENDPOINTS.ATTENDANCE.BREAK_END);
                if (response.success) {
                  useAttendanceStore.getState().setBreakEnded(new Date().toISOString());
                }
              } catch (error) {
                console.error('[AttendanceScreen] Break end error:', error);
              }
            }}
          >
            <Text style={styles.breakButtonText}>End Break</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* History Button */}
      <TouchableOpacity
        style={styles.historyButton}
        onPress={() => {
          // Navigate to history screen when implemented
          // navigation.navigate('AttendanceHistory' as never);
        }}
      >
        <Text style={styles.historyButtonText}>View Attendance History</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#8E8E93',
    marginRight: 12,
  },
  statusIndicatorActive: {
    backgroundColor: '#34C759',
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
  },
  statusDetails: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
  },
  actionsContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  actionButton: {
    height: 50,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionButtonOut: {
    backgroundColor: '#FF3B30',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  breakButton: {
    height: 50,
    backgroundColor: '#FF9500',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  breakButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  historyButton: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    alignItems: 'center',
  },
  historyButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
});
