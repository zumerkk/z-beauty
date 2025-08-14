import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import AnalyticsDashboard from '../../components/analytics/AnalyticsDashboard';
import * as analyticsStore from '../../store/analyticsStore';

// Mock the analytics store
vi.mock('../../store/analyticsStore', () => ({
  useAnalyticsStore: vi.fn()
}));

// Mock recharts components
vi.mock('recharts', () => ({
  LineChart: ({ children }: any) => <div data-testid="line-chart">{children}</div>,
  Line: () => <div data-testid="line" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
  ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>,
  BarChart: ({ children }: any) => <div data-testid="bar-chart">{children}</div>,
  Bar: () => <div data-testid="bar" />,
  PieChart: ({ children }: any) => <div data-testid="pie-chart">{children}</div>,
  Pie: () => <div data-testid="pie" />,
  Cell: () => <div data-testid="cell" />
}));

const mockAnalyticsData = {
  overview: {
    totalRevenue: 15000,
    totalAppointments: 120,
    totalCustomers: 85,
    averageRating: 4.8,
    growthRate: 12.5
  },
  revenueChart: [
    { month: 'Jan', revenue: 12000, appointments: 100 },
    { month: 'Feb', revenue: 13500, appointments: 110 },
    { month: 'Mar', revenue: 15000, appointments: 120 }
  ],
  servicePopularity: [
    { name: 'Saç Kesimi', value: 45, count: 54 },
    { name: 'Makyaj', value: 30, count: 36 },
    { name: 'Cilt Bakımı', value: 25, count: 30 }
  ],
  customerSegments: [
    { segment: 'Yeni Müşteri', count: 25, percentage: 29.4 },
    { segment: 'Düzenli Müşteri', count: 45, percentage: 52.9 },
    { segment: 'VIP Müşteri', count: 15, percentage: 17.7 }
  ],
  staffPerformance: [
    { name: 'Ayşe Yılmaz', appointments: 45, revenue: 6750, rating: 4.9 },
    { name: 'Fatma Demir', appointments: 38, revenue: 5700, rating: 4.7 },
    { name: 'Zeynep Kaya', appointments: 37, revenue: 5550, rating: 4.8 }
  ]
};

describe('AnalyticsDashboard Component', () => {
  const mockFetchAnalytics = vi.fn();
  const mockSetDateRange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    
    (analyticsStore.useAnalyticsStore as any).mockReturnValue({
      analytics: mockAnalyticsData,
      loading: false,
      error: null,
      dateRange: {
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-03-31')
      },
      fetchAnalytics: mockFetchAnalytics,
      setDateRange: mockSetDateRange
    });
  });

  it('should render analytics dashboard with all sections', () => {
    render(<AnalyticsDashboard />);

    // Check main title
    expect(screen.getByText('Analytics Dashboard')).toBeInTheDocument();

    // Check overview cards
    expect(screen.getByText('Toplam Gelir')).toBeInTheDocument();
    expect(screen.getByText('₺15,000')).toBeInTheDocument();
    expect(screen.getByText('Toplam Randevu')).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();
    expect(screen.getByText('Toplam Müşteri')).toBeInTheDocument();
    expect(screen.getByText('85')).toBeInTheDocument();
    expect(screen.getByText('Ortalama Puan')).toBeInTheDocument();
    expect(screen.getByText('4.8')).toBeInTheDocument();

    // Check chart sections
    expect(screen.getByText('Gelir Trendi')).toBeInTheDocument();
    expect(screen.getByText('Popüler Hizmetler')).toBeInTheDocument();
    expect(screen.getByText('Müşteri Segmentleri')).toBeInTheDocument();
    expect(screen.getByText('Personel Performansı')).toBeInTheDocument();
  });

  it('should display loading state', () => {
    (analyticsStore.useAnalyticsStore as any).mockReturnValue({
      analytics: null,
      loading: true,
      error: null,
      dateRange: {
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-03-31')
      },
      fetchAnalytics: mockFetchAnalytics,
      setDateRange: mockSetDateRange
    });

    render(<AnalyticsDashboard />);
    expect(screen.getByText('Yükleniyor...')).toBeInTheDocument();
  });

  it('should display error state', () => {
    (analyticsStore.useAnalyticsStore as any).mockReturnValue({
      analytics: null,
      loading: false,
      error: 'Failed to fetch analytics',
      dateRange: {
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-03-31')
      },
      fetchAnalytics: mockFetchAnalytics,
      setDateRange: mockSetDateRange
    });

    render(<AnalyticsDashboard />);
    expect(screen.getByText('Hata: Failed to fetch analytics')).toBeInTheDocument();
  });

  it('should render charts when data is available', () => {
    render(<AnalyticsDashboard />);

    // Check if chart components are rendered
    expect(screen.getAllByTestId('responsive-container')).toHaveLength(4);
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
  });

  it('should display service popularity data', () => {
    render(<AnalyticsDashboard />);

    // Check service names and counts
    expect(screen.getByText('Saç Kesimi')).toBeInTheDocument();
    expect(screen.getByText('54 randevu')).toBeInTheDocument();
    expect(screen.getByText('Makyaj')).toBeInTheDocument();
    expect(screen.getByText('36 randevu')).toBeInTheDocument();
    expect(screen.getByText('Cilt Bakımı')).toBeInTheDocument();
    expect(screen.getByText('30 randevu')).toBeInTheDocument();
  });

  it('should display customer segments data', () => {
    render(<AnalyticsDashboard />);

    // Check customer segment data
    expect(screen.getByText('Yeni Müşteri')).toBeInTheDocument();
    expect(screen.getByText('25 müşteri (29.4%)')).toBeInTheDocument();
    expect(screen.getByText('Düzenli Müşteri')).toBeInTheDocument();
    expect(screen.getByText('45 müşteri (52.9%)')).toBeInTheDocument();
    expect(screen.getByText('VIP Müşteri')).toBeInTheDocument();
    expect(screen.getByText('15 müşteri (17.7%)')).toBeInTheDocument();
  });

  it('should display staff performance data', () => {
    render(<AnalyticsDashboard />);

    // Check staff performance data
    expect(screen.getByText('Ayşe Yılmaz')).toBeInTheDocument();
    expect(screen.getByText('45 randevu')).toBeInTheDocument();
    expect(screen.getByText('₺6,750')).toBeInTheDocument();
    expect(screen.getByText('4.9 ⭐')).toBeInTheDocument();
    
    expect(screen.getByText('Fatma Demir')).toBeInTheDocument();
    expect(screen.getByText('38 randevu')).toBeInTheDocument();
    expect(screen.getByText('₺5,700')).toBeInTheDocument();
    expect(screen.getByText('4.7 ⭐')).toBeInTheDocument();
  });

  it('should call fetchAnalytics on mount', () => {
    render(<AnalyticsDashboard />);
    expect(mockFetchAnalytics).toHaveBeenCalledTimes(1);
  });

  it('should display growth rate with correct styling', () => {
    render(<AnalyticsDashboard />);
    
    const growthElement = screen.getByText('+12.5%');
    expect(growthElement).toBeInTheDocument();
    expect(growthElement).toHaveClass('text-green-600');
  });

  it('should handle negative growth rate', () => {
    const mockDataWithNegativeGrowth = {
      ...mockAnalyticsData,
      overview: {
        ...mockAnalyticsData.overview,
        growthRate: -5.2
      }
    };

    (analyticsStore.useAnalyticsStore as any).mockReturnValue({
      analytics: mockDataWithNegativeGrowth,
      loading: false,
      error: null,
      dateRange: {
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-03-31')
      },
      fetchAnalytics: mockFetchAnalytics,
      setDateRange: mockSetDateRange
    });

    render(<AnalyticsDashboard />);
    
    const growthElement = screen.getByText('-5.2%');
    expect(growthElement).toBeInTheDocument();
    expect(growthElement).toHaveClass('text-red-600');
  });
});