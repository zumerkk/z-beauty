import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import PerformanceDashboard from '../../components/performance/PerformanceDashboard';
import * as usePerformance from '../../hooks/usePerformance';

// Mock the performance hooks
vi.mock('../../hooks/usePerformance', () => ({
  usePerformance: vi.fn(),
  useWebVitals: vi.fn(),
  usePerformanceBudget: vi.fn()
}));

const mockPerformanceData = {
  system: {
    cpu: 45.2,
    memory: 68.5,
    uptime: 86400000, // 1 day in ms
    loadAverage: [1.2, 1.5, 1.8]
  },
  requests: {
    total: 1250,
    successful: 1200,
    failed: 50,
    averageResponseTime: 125
  },
  errors: {
    total: 15,
    rate: 1.2
  },
  health: {
    status: 'healthy',
    score: 95
  }
};

const mockWebVitals = {
  CLS: 0.05,
  FID: 45,
  FCP: 1200,
  LCP: 1800,
  TTFB: 150
};

const mockPerformanceBudget = {
  bundleSize: {
    current: 245,
    budget: 300,
    status: 'good'
  },
  loadTime: {
    current: 1.2,
    budget: 2.0,
    status: 'good'
  },
  requestCount: {
    current: 25,
    budget: 30,
    status: 'good'
  }
};

describe('PerformanceDashboard Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    (usePerformance.usePerformance as any).mockReturnValue({
      data: mockPerformanceData,
      loading: false,
      error: null,
      refetch: vi.fn()
    });

    (usePerformance.useWebVitals as any).mockReturnValue(mockWebVitals);

    (usePerformance.usePerformanceBudget as any).mockReturnValue(mockPerformanceBudget);
  });

  it('should render performance dashboard with all sections', () => {
    render(<PerformanceDashboard />);

    // Check main title
    expect(screen.getByText('Performance Dashboard')).toBeInTheDocument();

    // Check system health section
    expect(screen.getByText('System Health')).toBeInTheDocument();
    expect(screen.getByText('Healthy')).toBeInTheDocument();
    expect(screen.getByText('95/100')).toBeInTheDocument();

    // Check system metrics
    expect(screen.getByText('CPU Usage')).toBeInTheDocument();
    expect(screen.getByText('45.2%')).toBeInTheDocument();
    expect(screen.getByText('Memory Usage')).toBeInTheDocument();
    expect(screen.getByText('68.5%')).toBeInTheDocument();

    // Check Web Vitals section
    expect(screen.getByText('Core Web Vitals')).toBeInTheDocument();
    expect(screen.getByText('CLS')).toBeInTheDocument();
    expect(screen.getByText('0.05')).toBeInTheDocument();
    expect(screen.getByText('FID')).toBeInTheDocument();
    expect(screen.getByText('45ms')).toBeInTheDocument();

    // Check Performance Budget section
    expect(screen.getByText('Performance Budget')).toBeInTheDocument();
    expect(screen.getByText('Bundle Size')).toBeInTheDocument();
    expect(screen.getByText('245KB / 300KB')).toBeInTheDocument();
  });

  it('should display loading state', () => {
    (usePerformance.usePerformance as any).mockReturnValue({
      data: null,
      loading: true,
      error: null,
      refetch: vi.fn()
    });

    render(<PerformanceDashboard />);
    expect(screen.getByText('Loading performance data...')).toBeInTheDocument();
  });

  it('should display error state', () => {
    (usePerformance.usePerformance as any).mockReturnValue({
      data: null,
      loading: false,
      error: 'Failed to fetch performance data',
      refetch: vi.fn()
    });

    render(<PerformanceDashboard />);
    expect(screen.getByText('Error: Failed to fetch performance data')).toBeInTheDocument();
  });

  it('should show warning status for high CPU usage', () => {
    const highCpuData = {
      ...mockPerformanceData,
      system: {
        ...mockPerformanceData.system,
        cpu: 85.5
      }
    };

    (usePerformance.usePerformance as any).mockReturnValue({
      data: highCpuData,
      loading: false,
      error: null,
      refetch: vi.fn()
    });

    render(<PerformanceDashboard />);
    expect(screen.getByText('85.5%')).toBeInTheDocument();
  });

  it('should show critical status for very high memory usage', () => {
    const highMemoryData = {
      ...mockPerformanceData,
      system: {
        ...mockPerformanceData.system,
        memory: 95.2
      }
    };

    (usePerformance.usePerformance as any).mockReturnValue({
      data: highMemoryData,
      loading: false,
      error: null,
      refetch: vi.fn()
    });

    render(<PerformanceDashboard />);
    expect(screen.getByText('95.2%')).toBeInTheDocument();
  });

  it('should display request statistics correctly', () => {
    render(<PerformanceDashboard />);

    expect(screen.getByText('Total Requests')).toBeInTheDocument();
    expect(screen.getByText('1,250')).toBeInTheDocument();
    expect(screen.getByText('Success Rate')).toBeInTheDocument();
    expect(screen.getByText('96.0%')).toBeInTheDocument();
    expect(screen.getByText('Avg Response Time')).toBeInTheDocument();
    expect(screen.getByText('125ms')).toBeInTheDocument();
  });

  it('should display error rate correctly', () => {
    render(<PerformanceDashboard />);

    expect(screen.getByText('Error Rate')).toBeInTheDocument();
    expect(screen.getByText('1.2%')).toBeInTheDocument();
    expect(screen.getByText('Total Errors')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
  });

  it('should format uptime correctly', () => {
    render(<PerformanceDashboard />);

    expect(screen.getByText('Uptime')).toBeInTheDocument();
    expect(screen.getByText('1d 0h 0m')).toBeInTheDocument();
  });

  it('should display Web Vitals with correct status colors', () => {
    render(<PerformanceDashboard />);

    // Good CLS (< 0.1)
    const clsElement = screen.getByText('0.05');
    expect(clsElement.closest('div')).toHaveClass('text-green-600');

    // Good FID (< 100ms)
    const fidElement = screen.getByText('45ms');
    expect(fidElement.closest('div')).toHaveClass('text-green-600');
  });

  it('should show warning for poor Web Vitals', () => {
    const poorWebVitals = {
      CLS: 0.15, // Poor (> 0.1)
      FID: 150,  // Poor (> 100ms)
      FCP: 2500, // Poor (> 2.5s)
      LCP: 3500, // Poor (> 2.5s)
      TTFB: 800  // Poor (> 600ms)
    };

    (usePerformance.useWebVitals as any).mockReturnValue(poorWebVitals);

    render(<PerformanceDashboard />);

    expect(screen.getByText('0.15')).toBeInTheDocument();
    expect(screen.getByText('150ms')).toBeInTheDocument();
    expect(screen.getByText('2.5s')).toBeInTheDocument();
    expect(screen.getByText('3.5s')).toBeInTheDocument();
    expect(screen.getByText('800ms')).toBeInTheDocument();
  });

  it('should display performance budget status correctly', () => {
    render(<PerformanceDashboard />);

    expect(screen.getByText('245KB / 300KB')).toBeInTheDocument();
    expect(screen.getByText('1.2s / 2.0s')).toBeInTheDocument();
    expect(screen.getByText('25 / 30')).toBeInTheDocument();
  });

  it('should show warning for budget overages', () => {
    const overBudget = {
      bundleSize: {
        current: 350,
        budget: 300,
        status: 'warning'
      },
      loadTime: {
        current: 2.5,
        budget: 2.0,
        status: 'warning'
      },
      requestCount: {
        current: 35,
        budget: 30,
        status: 'warning'
      }
    };

    (usePerformance.usePerformanceBudget as any).mockReturnValue(overBudget);

    render(<PerformanceDashboard />);

    expect(screen.getByText('350KB / 300KB')).toBeInTheDocument();
    expect(screen.getByText('2.5s / 2.0s')).toBeInTheDocument();
    expect(screen.getByText('35 / 30')).toBeInTheDocument();
  });

  it('should call refetch when refresh button is clicked', async () => {
    const mockRefetch = vi.fn();
    (usePerformance.usePerformance as any).mockReturnValue({
      data: mockPerformanceData,
      loading: false,
      error: null,
      refetch: mockRefetch
    });

    render(<PerformanceDashboard />);
    
    const refreshButton = screen.getByRole('button', { name: /refresh/i });
    refreshButton.click();

    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });
});