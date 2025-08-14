import { apiService } from './api';

export interface KPIData {
  totalUsers: number;
  totalStaff: number;
  totalServices: number;
  totalAppointments: number;
}

export interface TodayStats {
  todayAppointments: number;
  todayRevenue: number;
  completedToday: number;
  cancelledToday: number;
}

export interface WeekStats {
  totalAppointments: number;
  totalRevenue: number;
  completedAppointments: number;
  cancelledAppointments: number;
}

export interface MonthlyComparison {
  current: {
    appointments: number;
    revenue: number;
  };
  previous: {
    appointments: number;
    revenue: number;
  };
  growth: {
    appointments: number;
    revenue: number;
  };
}

export interface RecentAppointment {
  _id: string;
  customerName: string;
  serviceName: string;
  date: string;
  time: string;
  status: string;
  price: number;
}

export interface TopService {
  _id: string;
  name: string;
  bookingCount: number;
  revenue: number;
}

export interface TopStaff {
  _id: string;
  name: string;
  appointmentCount: number;
  revenue: number;
}

export interface DashboardData {
  kpis: KPIData;
  todayStats: TodayStats;
  weekStats: WeekStats;
  monthlyComparison: MonthlyComparison;
  recentAppointments: RecentAppointment[];
  topServices: TopService[];
  topStaff: TopStaff[];
}

export interface RevenueData {
  period: string;
  data: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      backgroundColor?: string;
      borderColor?: string;
    }[];
  };
  totalRevenue: number;
  growth: number;
}

export interface AppointmentAnalytics {
  period: string;
  appointmentTrends: {
    _id: string;
    count: number;
    revenue: number;
  }[];
  statusDistribution: {
    _id: string;
    count: number;
  }[];
  peakHours: {
    _id: number;
    count: number;
  }[];
  dayOfWeekAnalysis: {
    _id: number;
    count: number;
  }[];
  cancellationAnalysis: {
    _id: string;
    count: number;
  }[];
}

export interface CustomerGrowth {
  _id: {
    year: number;
    month: number;
  };
  count: number;
}

export interface CustomerSegment {
  _id: string;
  count: number;
  totalSpent: number;
  averageSpent: number;
}

export interface TopCustomer {
  _id: string;
  name: string;
  email: string;
  totalSpent: number;
  appointmentCount: number;
  lastVisit: string;
}

export interface CustomerDemographics {
  _id: {
    gender: string;
    ageGroup: string;
  };
  count: number;
}

export interface CustomerAnalytics {
  customerGrowth: CustomerGrowth[];
  segments: CustomerSegment[];
  topCustomers: TopCustomer[];
  demographics: CustomerDemographics[];
  totalCustomers: number;
  newThisMonth: number;
  retentionRate: number;
  averageLifetimeValue: number;
}

class AnalyticsService {
  async getDashboardData(): Promise<DashboardData> {
    const response = await apiService.get<DashboardData>('/dashboard/overview');
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.error || 'Failed to fetch dashboard data');
  }

  async getRevenueAnalytics(period: string = 'month', startDate?: string, endDate?: string): Promise<RevenueData> {
    const params = new URLSearchParams({ period });
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await apiService.get<RevenueData>(`/dashboard/revenue?${params}`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.error || 'Failed to fetch revenue analytics');
  }

  async getAppointmentAnalytics(period: string = 'month'): Promise<AppointmentAnalytics> {
    const response = await apiService.get<AppointmentAnalytics>(`/dashboard/appointments?period=${period}`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.error || 'Failed to fetch appointment analytics');
  }

  async getCustomerAnalytics(): Promise<CustomerAnalytics> {
    const response = await apiService.get<CustomerAnalytics>('/dashboard/customers');
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.error || 'Failed to fetch customer analytics');
  }

  async getBusinessIntelligence(reportType: string = 'overview') {
    const response = await apiService.get<any>(`/business-intelligence/analytics/dashboard?type=${reportType}`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.error || 'Failed to fetch business intelligence');
  }

  async generateReport(reportType: string, parameters: any = {}) {
    const response = await apiService.post<any>('/business-intelligence/analytics/generate', {
      type: reportType,
      parameters
    });
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.error || 'Failed to generate report');
  }

  async getExecutiveSummary(timeframe: string = 'monthly') {
    const response = await apiService.get<any>(`/business-intelligence/analytics/executive-summary?timeframe=${timeframe}`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.error || 'Failed to fetch executive summary');
  }
}

export const analyticsService = new AnalyticsService();