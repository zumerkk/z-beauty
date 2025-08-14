import { useState, useEffect, useCallback } from 'react';

interface PerformanceMetrics {
  requests: {
    total: number;
    successful: number;
    failed: number;
    averageResponseTime: number;
    slowestEndpoint: string;
    fastestEndpoint: string;
  };
  system: {
    cpuUsage: number;
    memoryUsage: {
      used: number;
      total: number;
      percentage: number;
    };
    uptime: number;
    loadAverage: number[];
  };
  endpoints: Record<string, {
    count: number;
    averageTime: number;
    minTime: number;
    maxTime: number;
    errorRate: number;
  }>;
  errors: {
    total: number;
    rate: number;
    byType: Record<string, number>;
  };
}

interface HealthStatus {
  status: 'healthy' | 'warning' | 'critical';
  issues: string[];
  score: number;
}

interface PerformanceData {
  performance: PerformanceMetrics;
  health: HealthStatus;
  timestamp: string;
}

export const usePerformance = () => {
  const [metrics, setMetrics] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/metrics');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setMetrics(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch metrics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMetrics();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchMetrics, 30000);
    
    return () => clearInterval(interval);
  }, [fetchMetrics]);

  return {
    metrics,
    loading,
    error,
    refresh: fetchMetrics
  };
};

// Web Vitals monitoring hook
export const useWebVitals = () => {
  const [vitals, setVitals] = useState<{
    CLS: number | null;
    FID: number | null;
    FCP: number | null;
    LCP: number | null;
    TTFB: number | null;
  }>({ CLS: null, FID: null, FCP: null, LCP: null, TTFB: null });

  useEffect(() => {
    // Measure First Contentful Paint
    const measureFCP = () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigation) {
        const fcp = navigation.loadEventEnd - navigation.fetchStart;
        setVitals(prev => ({ ...prev, FCP: fcp }));
      }
    };

    // Measure Largest Contentful Paint
    const measureLCP = () => {
      if ('PerformanceObserver' in window) {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          setVitals(prev => ({ ...prev, LCP: lastEntry.startTime }));
        });
        observer.observe({ entryTypes: ['largest-contentful-paint'] });
        return () => observer.disconnect();
      }
    };

    // Measure First Input Delay
    const measureFID = () => {
      if ('PerformanceObserver' in window) {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            setVitals(prev => ({ ...prev, FID: entry.processingStart - entry.startTime }));
          });
        });
        observer.observe({ entryTypes: ['first-input'] });
        return () => observer.disconnect();
      }
    };

    // Measure Cumulative Layout Shift
    const measureCLS = () => {
      if ('PerformanceObserver' in window) {
        let clsValue = 0;
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
            }
          });
          setVitals(prev => ({ ...prev, CLS: clsValue }));
        });
        observer.observe({ entryTypes: ['layout-shift'] });
        return () => observer.disconnect();
      }
    };

    // Measure Time to First Byte
    const measureTTFB = () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigation) {
        const ttfb = navigation.responseStart - navigation.requestStart;
        setVitals(prev => ({ ...prev, TTFB: ttfb }));
      }
    };

    measureFCP();
    measureTTFB();
    const lcpCleanup = measureLCP();
    const fidCleanup = measureFID();
    const clsCleanup = measureCLS();

    return () => {
      lcpCleanup?.();
      fidCleanup?.();
      clsCleanup?.();
    };
  }, []);

  return vitals;
};

// Performance budget monitoring
export const usePerformanceBudget = () => {
  const [budgetStatus, setBudgetStatus] = useState<{
    bundleSize: { current: number; budget: number; status: 'good' | 'warning' | 'exceeded' };
    loadTime: { current: number; budget: number; status: 'good' | 'warning' | 'exceeded' };
    requests: { current: number; budget: number; status: 'good' | 'warning' | 'exceeded' };
  } | null>(null);

  useEffect(() => {
    const checkBudget = () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const resources = performance.getEntriesByType('resource');
      
      if (navigation) {
        const loadTime = navigation.loadEventEnd - navigation.fetchStart;
        const requestCount = resources.length;
        
        // Estimate bundle size from transfer sizes
        const bundleSize = resources
          .filter(resource => resource.name.includes('.js') || resource.name.includes('.css'))
          .reduce((total, resource: any) => total + (resource.transferSize || 0), 0);

        setBudgetStatus({
          bundleSize: {
            current: bundleSize,
            budget: 500000, // 500KB
            status: bundleSize > 500000 ? 'exceeded' : bundleSize > 400000 ? 'warning' : 'good'
          },
          loadTime: {
            current: loadTime,
            budget: 3000, // 3 seconds
            status: loadTime > 3000 ? 'exceeded' : loadTime > 2000 ? 'warning' : 'good'
          },
          requests: {
            current: requestCount,
            budget: 50,
            status: requestCount > 50 ? 'exceeded' : requestCount > 40 ? 'warning' : 'good'
          }
        });
      }
    };

    // Check budget after page load
    if (document.readyState === 'complete') {
      checkBudget();
    } else {
      window.addEventListener('load', checkBudget);
      return () => window.removeEventListener('load', checkBudget);
    }
  }, []);

  return budgetStatus;
};