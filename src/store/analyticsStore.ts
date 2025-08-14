import { create } from 'zustand';
import { analyticsService, DashboardData, RevenueData, AppointmentAnalytics, CustomerAnalytics } from '../services/analyticsService';

interface AnalyticsState {
  // Dashboard Data
  dashboardData: DashboardData | null;
  revenueData: RevenueData | null;
  appointmentAnalytics: AppointmentAnalytics | null;
  customerAnalytics: CustomerAnalytics | null;
  
  // Loading States
  isDashboardLoading: boolean;
  isRevenueLoading: boolean;
  isAppointmentLoading: boolean;
  isCustomerLoading: boolean;
  
  // Error States
  dashboardError: string | null;
  revenueError: string | null;
  appointmentError: string | null;
  customerError: string | null;
  
  // Selected Filters
  selectedPeriod: string;
  selectedDateRange: {
    startDate: string | null;
    endDate: string | null;
  };
  
  // Actions
  fetchDashboardData: () => Promise<void>;
  fetchRevenueData: (period?: string, startDate?: string, endDate?: string) => Promise<void>;
  fetchAppointmentAnalytics: (period?: string) => Promise<void>;
  fetchCustomerAnalytics: () => Promise<void>;
  setSelectedPeriod: (period: string) => void;
  setSelectedDateRange: (startDate: string | null, endDate: string | null) => void;
  clearErrors: () => void;
  refreshAllData: () => Promise<void>;
}

export const useAnalyticsStore = create<AnalyticsState>((set, get) => ({
  // Initial State
  dashboardData: null,
  revenueData: null,
  appointmentAnalytics: null,
  customerAnalytics: null,
  
  isDashboardLoading: false,
  isRevenueLoading: false,
  isAppointmentLoading: false,
  isCustomerLoading: false,
  
  dashboardError: null,
  revenueError: null,
  appointmentError: null,
  customerError: null,
  
  selectedPeriod: 'month',
  selectedDateRange: {
    startDate: null,
    endDate: null,
  },
  
  // Actions
  fetchDashboardData: async () => {
    set({ isDashboardLoading: true, dashboardError: null });
    try {
      const data = await analyticsService.getDashboardData();
      set({ dashboardData: data, isDashboardLoading: false });
    } catch (error) {
      set({ 
        dashboardError: error instanceof Error ? error.message : 'Dashboard verisi alınamadı',
        isDashboardLoading: false 
      });
    }
  },
  
  fetchRevenueData: async (period = 'month', startDate, endDate) => {
    set({ isRevenueLoading: true, revenueError: null });
    try {
      const data = await analyticsService.getRevenueAnalytics(period, startDate, endDate);
      set({ revenueData: data, isRevenueLoading: false });
    } catch (error) {
      set({ 
        revenueError: error instanceof Error ? error.message : 'Gelir verisi alınamadı',
        isRevenueLoading: false 
      });
    }
  },
  
  fetchAppointmentAnalytics: async (period = 'month') => {
    set({ isAppointmentLoading: true, appointmentError: null });
    try {
      const data = await analyticsService.getAppointmentAnalytics(period);
      set({ appointmentAnalytics: data, isAppointmentLoading: false });
    } catch (error) {
      set({ 
        appointmentError: error instanceof Error ? error.message : 'Randevu analizi alınamadı',
        isAppointmentLoading: false 
      });
    }
  },
  
  fetchCustomerAnalytics: async () => {
    set({ isCustomerLoading: true, customerError: null });
    try {
      const data = await analyticsService.getCustomerAnalytics();
      set({ customerAnalytics: data, isCustomerLoading: false });
    } catch (error) {
      set({ 
        customerError: error instanceof Error ? error.message : 'Müşteri analizi alınamadı',
        isCustomerLoading: false 
      });
    }
  },
  
  setSelectedPeriod: (period: string) => {
    set({ selectedPeriod: period });
    // Auto-refresh data when period changes
    const { fetchRevenueData, fetchAppointmentAnalytics } = get();
    fetchRevenueData(period);
    fetchAppointmentAnalytics(period);
  },
  
  setSelectedDateRange: (startDate: string | null, endDate: string | null) => {
    set({ selectedDateRange: { startDate, endDate } });
    // Auto-refresh revenue data when date range changes
    const { selectedPeriod, fetchRevenueData } = get();
    if (startDate && endDate) {
      fetchRevenueData(selectedPeriod, startDate, endDate);
    }
  },
  
  clearErrors: () => {
    set({
      dashboardError: null,
      revenueError: null,
      appointmentError: null,
      customerError: null,
    });
  },
  
  refreshAllData: async () => {
    const { 
      fetchDashboardData, 
      fetchRevenueData, 
      fetchAppointmentAnalytics, 
      fetchCustomerAnalytics,
      selectedPeriod,
      selectedDateRange
    } = get();
    
    await Promise.all([
      fetchDashboardData(),
      fetchRevenueData(selectedPeriod, selectedDateRange.startDate || undefined, selectedDateRange.endDate || undefined),
      fetchAppointmentAnalytics(selectedPeriod),
      fetchCustomerAnalytics(),
    ]);
  },
}));