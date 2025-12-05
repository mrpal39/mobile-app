/**
 * Leave Balance Screen
 * Display leave balances by type
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useLeaveStore, LeaveBalance, LeaveType } from '../../../store/leaveStore';
import { leaveService } from '../../../services/leaveService';
import { useAuthStore } from '../../../store/authStore';

export const LeaveBalanceScreen: React.FC = () => {
  const { user } = useAuthStore();
  const {
    leaveBalances,
    isLoadingBalances,
    balancesError,
    setLeaveBalances,
    setLoadingBalances,
    setBalancesError,
  } = useLeaveStore();

  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadLeaveBalances();
  }, []);

  const loadLeaveBalances = async () => {
    try {
      setLoadingBalances(true);
      setBalancesError(null);

      const employeeId = user?.role === 'employee' ? user.id : undefined;
      const currentYear = new Date().getFullYear();
      const balances = await leaveService.getLeaveBalances(employeeId, currentYear);
      setLeaveBalances(balances);
    } catch (error: any) {
      console.error('[LeaveBalanceScreen] Load error:', error);
      setBalancesError(error.message || 'Failed to load leave balances');
    } finally {
      setLoadingBalances(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadLeaveBalances();
  };

  const formatLeaveType = (type: LeaveType) => {
    return type
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getProgressPercentage = (used: number, total: number) => {
    if (total === 0) return 0;
    return Math.min((used / total) * 100, 100);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return '#FF3B30';
    if (percentage >= 50) return '#FF9500';
    return '#34C759';
  };

  if (isLoadingBalances && leaveBalances.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading leave balances...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Leave Balance</Text>
        <Text style={styles.headerSubtitle}>
          {new Date().getFullYear()} Leave Entitlements
        </Text>
      </View>

      {/* Error State */}
      {balancesError && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{balancesError}</Text>
        </View>
      )}

      {/* Empty State */}
      {!isLoadingBalances && leaveBalances.length === 0 && !balancesError && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No leave balances found</Text>
        </View>
      )}

      {/* Leave Balance Cards */}
      {leaveBalances.map((balance) => {
        const percentage = getProgressPercentage(balance.used_days, balance.total_days);
        const progressColor = getProgressColor(percentage);

        return (
          <View key={`${balance.employee_id}-${balance.leave_type}`} style={styles.balanceCard}>
            <View style={styles.balanceHeader}>
              <Text style={styles.balanceType}>{formatLeaveType(balance.leave_type)}</Text>
              <View style={styles.balanceBadge}>
                <Text style={styles.balanceBadgeText}>
                  {balance.remaining_days} / {balance.total_days}
                </Text>
              </View>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${percentage}%`, backgroundColor: progressColor },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>{percentage.toFixed(0)}% used</Text>
            </View>

            {/* Stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Total</Text>
                <Text style={styles.statValue}>{balance.total_days} days</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Used</Text>
                <Text style={[styles.statValue, { color: progressColor }]}>
                  {balance.used_days} days
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Remaining</Text>
                <Text style={[styles.statValue, { color: '#34C759' }]}>
                  {balance.remaining_days} days
                </Text>
              </View>
            </View>
          </View>
        );
      })}

      {/* Summary Card */}
      {leaveBalances.length > 0 && (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Leave Days</Text>
            <Text style={styles.summaryValue}>
              {leaveBalances.reduce((sum, b) => sum + b.total_days, 0)} days
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Used</Text>
            <Text style={styles.summaryValue}>
              {leaveBalances.reduce((sum, b) => sum + b.used_days, 0)} days
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Remaining</Text>
            <Text style={[styles.summaryValue, { color: '#34C759' }]}>
              {leaveBalances.reduce((sum, b) => sum + b.remaining_days, 0)} days
            </Text>
          </View>
        </View>
      )}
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
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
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
  errorContainer: {
    backgroundColor: '#FFEBEE',
    margin: 16,
    padding: 16,
    borderRadius: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#FF3B30',
    textAlign: 'center',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
  },
  balanceCard: {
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
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  balanceType: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  balanceBadge: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  balanceBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'right',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
  },
});

