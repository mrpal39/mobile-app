/**
 * Attendance Store
 * Zustand store for attendance state management
 */

import { create } from 'zustand';
import type { AttendanceRecord, Location } from '../types';

interface AttendanceState {
  // State
  currentRecord: AttendanceRecord | null;
  todayRecord: AttendanceRecord | null;
  isCheckedIn: boolean;
  isOnBreak: boolean;
  checkInTime: string | null;
  checkOutTime: string | null;
  breakStartTime: string | null;
  breakEndTime: string | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setCurrentRecord: (record: AttendanceRecord | null) => void;
  setTodayRecord: (record: AttendanceRecord | null) => void;
  setCheckedIn: (checkedIn: boolean, checkInTime?: string) => void;
  setCheckedOut: (checkedOut: boolean, checkOutTime?: string) => void;
  setOnBreak: (onBreak: boolean, breakStartTime?: string) => void;
  setBreakEnded: (breakEndTime?: string) => void;
  clearAttendance: () => void;
  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useAttendanceStore = create<AttendanceState>((set) => ({
  // Initial state
  currentRecord: null,
  todayRecord: null,
  isCheckedIn: false,
  isOnBreak: false,
  checkInTime: null,
  checkOutTime: null,
  breakStartTime: null,
  breakEndTime: null,
  isLoading: false,
  error: null,

  // Set current record
  setCurrentRecord: (record) => {
    set({
      currentRecord: record,
      isCheckedIn: !!record && !record.check_out_time,
      isOnBreak: !!record?.break_start_time && !record.break_end_time,
      checkInTime: record?.check_in_time || null,
      checkOutTime: record?.check_out_time || null,
      breakStartTime: record?.break_start_time || null,
      breakEndTime: record?.break_end_time || null,
    });
  },

  // Set today's record
  setTodayRecord: (record) => {
    set({
      todayRecord: record,
      isCheckedIn: !!record && !record.check_out_time,
      isOnBreak: !!record?.break_start_time && !record.break_end_time,
      checkInTime: record?.check_in_time || null,
      checkOutTime: record?.check_out_time || null,
      breakStartTime: record?.break_start_time || null,
      breakEndTime: record?.break_end_time || null,
    });
  },

  // Set checked in
  setCheckedIn: (checkedIn, checkInTime) => {
    set({
      isCheckedIn: checkedIn,
      checkInTime: checkInTime || null,
    });
  },

  // Set checked out
  setCheckedOut: (checkedOut, checkOutTime) => {
    set({
      isCheckedIn: !checkedOut,
      checkOutTime: checkOutTime || null,
    });
  },

  // Set on break
  setOnBreak: (onBreak, breakStartTime) => {
    set({
      isOnBreak: onBreak,
      breakStartTime: breakStartTime || null,
    });
  },

  // Set break ended
  setBreakEnded: (breakEndTime) => {
    set({
      isOnBreak: false,
      breakEndTime: breakEndTime || null,
    });
  },

  // Clear attendance
  clearAttendance: () => {
    set({
      currentRecord: null,
      todayRecord: null,
      isCheckedIn: false,
      isOnBreak: false,
      checkInTime: null,
      checkOutTime: null,
      breakStartTime: null,
      breakEndTime: null,
      error: null,
    });
  },

  // Set error
  setError: (error) => {
    set({ error });
  },

  // Set loading
  setLoading: (loading) => {
    set({ isLoading: loading });
  },
}));

