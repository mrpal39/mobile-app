/**
 * Dashboard Screen
 * Main dashboard for authenticated users with stats and quick actions
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../../store/authStore';
import { useAttendanceStore } from '../../../store/attendanceStore';
import { useChatStore } from '../../../store/chatStore';
import { useLeaveStore } from '../../../store/leaveStore';
import { apiClient } from '../../../core/api/ApiClient';
import { API_CONFIG } from '../../../config/constants';
import { leaveService } from '../../../services/leaveService';

interface DashboardStats {
  today_hours?: number;
  week_hours?: number;
  pending_leaves?: number;
  unread_messages?: number;
}

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const { isCheckedIn, checkInTime, todayRecord } = useAttendanceStore();
  const { unreadCounts } = useChatStore();
  const { leaveStats, setLeaveStats, setLoadingStats } = useLeaveStore();
  const [stats, setStats] = useState<DashboardStats>({});
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load today's attendance
      const attendanceResponse = await apiClient.get(
        `${API_CONFIG.ENDPOINTS.ATTENDANCE.LIST}?page=1&page_size=1`
      );

      if (attendanceResponse.success && attendanceResponse.data?.results?.[0]) {
        useAttendanceStore.getState().setTodayRecord(attendanceResponse.data.results[0]);
      }

      // Load leave stats
      try {
        setLoadingStats(true);
        const leaveStatsData = await leaveService.getLeaveStats();
        setLeaveStats(leaveStatsData);
        setStats((prev) => ({
          ...prev,
          pending_leaves: leaveStatsData.pending_requests,
        }));
      } catch (error) {
        console.error('[DashboardScreen] Leave stats error:', error);
      } finally {
        setLoadingStats(false);
      }

      // Calculate stats
      const totalUnread = Object.values(unreadCounts).reduce((sum, count) => sum + count, 0);
      setStats((prev) => ({
        ...prev,
        unread_messages: totalUnread,
      }));
    } catch (error) {
      console.error('[DashboardScreen] Load error:', error);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadDashboardData();
    setIsRefreshing(false);
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>
          Welcome back,{'\n'}
          <Text style={styles.name}>{user?.first_name || 'User'}!</Text>
        </Text>
      </View>

      {/* Status Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Today's Status</Text>
        <View style={styles.statusRow}>
          <View style={[styles.statusIndicator, isCheckedIn && styles.statusIndicatorActive]} />
          <Text style={styles.statusText}>
            {isCheckedIn ? 'Checked In' : 'Not Checked In'}
          </Text>
        </View>
        {checkInTime && (
          <Text style={styles.statusTime}>
            Since: {formatTime(checkInTime)}
          </Text>
        )}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Attendance' as never)}
        >
          <Text style={styles.actionButtonText}>
            {isCheckedIn ? 'View Attendance' : 'Check In'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.today_hours || '0'}</Text>
          <Text style={styles.statLabel}>Hours Today</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.week_hours || '0'}</Text>
          <Text style={styles.statLabel}>Hours This Week</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.pending_leaves || '0'}</Text>
          <Text style={styles.statLabel}>Pending Leaves</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.unread_messages || '0'}</Text>
          <Text style={styles.statLabel}>Unread Messages</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quick Actions</Text>
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => navigation.navigate('Attendance' as never)}
        >
          <Text style={styles.quickActionText}>📊 View Attendance History</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => navigation.navigate('Chat' as never)}
        >
          <Text style={styles.quickActionText}>
            💬 Messages {stats.unread_messages ? `(${stats.unread_messages})` : ''}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => navigation.navigate('Leave' as never)}
        >
          <Text style={styles.quickActionText}>
            📅 Leave Requests {stats.pending_leaves ? `(${stats.pending_leaves})` : ''}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => navigation.navigate('Profile' as never)}
        >
          <Text style={styles.quickActionText}>👤 View Profile</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  greeting: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000000',
  },
  name: {
    fontWeight: 'bold',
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
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#8E8E93',
    marginRight: 8,
  },
  statusIndicatorActive: {
    backgroundColor: '#34C759',
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  statusTime: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 12,
  },
  actionButton: {
    height: 44,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    marginRight: '2%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
  },
  quickAction: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  quickActionText: {
    fontSize: 16,
    color: '#007AFF',
  },
});
