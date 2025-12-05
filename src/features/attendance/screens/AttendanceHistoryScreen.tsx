/**
 * Attendance History Screen
 * List of attendance records
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { apiClient } from '../../../core/api/ApiClient';
import { API_CONFIG } from '../../../config/constants';
import type { AttendanceRecord } from '../../../types';

export const AttendanceHistoryScreen: React.FC = () => {
  const navigation = useNavigation();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async (pageNum: number = 1, append: boolean = false) => {
    try {
      const response = await apiClient.get<{ results: AttendanceRecord[]; pagination: any }>(
        `${API_CONFIG.ENDPOINTS.ATTENDANCE.LIST}?page=${pageNum}&page_size=20`
      );

      if (response.success && response.data) {
        if (append) {
          setRecords((prev) => [...prev, ...response.data!.results]);
        } else {
          setRecords(response.data.results);
        }

        setHasMore(!!response.data.pagination?.next);
        setPage(pageNum);
      }
    } catch (error) {
      console.error('[AttendanceHistoryScreen] Load error:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadRecords(1, false);
  };

  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      setIsLoading(true);
      loadRecords(page + 1, true);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDuration = (checkIn: string, checkOut?: string) => {
    if (!checkOut) return 'In Progress';
    const start = new Date(checkIn).getTime();
    const end = new Date(checkOut).getTime();
    const hours = Math.floor((end - start) / (1000 * 60 * 60));
    const minutes = Math.floor(((end - start) % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const renderItem = ({ item }: { item: AttendanceRecord }) => (
    <TouchableOpacity
      style={styles.recordItem}
      onPress={() => navigation.navigate('AttendanceDetail' as never, { id: item.id } as never)}
    >
      <View style={styles.recordHeader}>
        <Text style={styles.recordDate}>{formatDate(item.check_in_time)}</Text>
        <Text style={styles.recordDuration}>{getDuration(item.check_in_time, item.check_out_time)}</Text>
      </View>
      <View style={styles.recordTimes}>
        <View style={styles.timeRow}>
          <Text style={styles.timeLabel}>Check In:</Text>
          <Text style={styles.timeValue}>{formatTime(item.check_in_time)}</Text>
        </View>
        {item.check_out_time && (
          <View style={styles.timeRow}>
            <Text style={styles.timeLabel}>Check Out:</Text>
            <Text style={styles.timeValue}>{formatTime(item.check_out_time)}</Text>
          </View>
        )}
      </View>
      {item.status === 'on_break' && (
        <View style={styles.breakBadge}>
          <Text style={styles.breakText}>On Break</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (isLoading && records.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Loading attendance history...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No attendance records found</Text>
          </View>
        }
      />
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
    backgroundColor: '#F2F2F7',
  },
  loadingText: {
    fontSize: 16,
    color: '#8E8E93',
  },
  recordItem: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  recordDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  recordDuration: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  recordTimes: {
    marginBottom: 8,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  timeLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  timeValue: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '500',
  },
  breakBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF3CD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 8,
  },
  breakText: {
    fontSize: 12,
    color: '#856404',
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
  },
});

