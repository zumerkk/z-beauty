const os = require('os');
const process = require('process');

// Performance metrics storage
const performanceMetrics = {
  requests: {
    total: 0,
    successful: 0,
    failed: 0,
    averageResponseTime: 0,
    slowRequests: 0 // requests > 1000ms
  },
  system: {
    cpuUsage: 0,
    memoryUsage: 0,
    uptime: 0,
    loadAverage: [0, 0, 0]
  },
  endpoints: new Map(),
  errors: new Map(),
  responseTimes: []
};

// Performance monitoring middleware
const performanceMonitor = (req, res, next) => {
  const startTime = Date.now();
  const startCpuUsage = process.cpuUsage();
  const startMemory = process.memoryUsage();

  // Override res.end to capture response metrics
  const originalEnd = res.end;
  res.end = function(...args) {
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    const endCpuUsage = process.cpuUsage(startCpuUsage);
    const endMemory = process.memoryUsage();

    // Update global metrics
    performanceMetrics.requests.total++;
    
    if (res.statusCode >= 200 && res.statusCode < 400) {
      performanceMetrics.requests.successful++;
    } else {
      performanceMetrics.requests.failed++;
    }

    // Track slow requests
    if (responseTime > 1000) {
      performanceMetrics.requests.slowRequests++;
    }

    // Update average response time
    performanceMetrics.responseTimes.push(responseTime);
    if (performanceMetrics.responseTimes.length > 1000) {
      performanceMetrics.responseTimes.shift(); // Keep only last 1000 requests
    }
    
    const avgResponseTime = performanceMetrics.responseTimes.reduce((a, b) => a + b, 0) / performanceMetrics.responseTimes.length;
    performanceMetrics.requests.averageResponseTime = Math.round(avgResponseTime);

    // Track endpoint-specific metrics
    const endpoint = `${req.method} ${req.route?.path || req.path}`;
    if (!performanceMetrics.endpoints.has(endpoint)) {
      performanceMetrics.endpoints.set(endpoint, {
        count: 0,
        totalTime: 0,
        averageTime: 0,
        minTime: Infinity,
        maxTime: 0,
        errors: 0
      });
    }

    const endpointMetrics = performanceMetrics.endpoints.get(endpoint);
    endpointMetrics.count++;
    endpointMetrics.totalTime += responseTime;
    endpointMetrics.averageTime = Math.round(endpointMetrics.totalTime / endpointMetrics.count);
    endpointMetrics.minTime = Math.min(endpointMetrics.minTime, responseTime);
    endpointMetrics.maxTime = Math.max(endpointMetrics.maxTime, responseTime);
    
    if (res.statusCode >= 400) {
      endpointMetrics.errors++;
    }

    // Track error patterns
    if (res.statusCode >= 400) {
      const errorKey = `${res.statusCode} ${endpoint}`;
      const errorCount = performanceMetrics.errors.get(errorKey) || 0;
      performanceMetrics.errors.set(errorKey, errorCount + 1);
    }

    // Update system metrics
    performanceMetrics.system.cpuUsage = (endCpuUsage.user + endCpuUsage.system) / 1000; // Convert to ms
    performanceMetrics.system.memoryUsage = endMemory.heapUsed / 1024 / 1024; // Convert to MB
    performanceMetrics.system.uptime = process.uptime();
    performanceMetrics.system.loadAverage = os.loadavg();

    // Add performance headers
    res.set({
      'X-Response-Time': `${responseTime}ms`,
      'X-CPU-Usage': `${performanceMetrics.system.cpuUsage.toFixed(2)}ms`,
      'X-Memory-Usage': `${performanceMetrics.system.memoryUsage.toFixed(2)}MB`
    });

    // Log slow requests
    if (responseTime > 1000) {
      console.warn(`Slow request detected: ${endpoint} took ${responseTime}ms`);
    }

    // Call original end method
    originalEnd.apply(this, args);
  };

  next();
};

// Memory usage monitoring
const memoryMonitor = () => {
  const usage = process.memoryUsage();
  const totalMemory = os.totalmem();
  const freeMemory = os.freemem();
  const usedMemory = totalMemory - freeMemory;
  
  return {
    heap: {
      used: Math.round(usage.heapUsed / 1024 / 1024), // MB
      total: Math.round(usage.heapTotal / 1024 / 1024), // MB
      limit: Math.round(usage.external / 1024 / 1024) // MB
    },
    system: {
      total: Math.round(totalMemory / 1024 / 1024), // MB
      free: Math.round(freeMemory / 1024 / 1024), // MB
      used: Math.round(usedMemory / 1024 / 1024), // MB
      percentage: Math.round((usedMemory / totalMemory) * 100)
    },
    rss: Math.round(usage.rss / 1024 / 1024) // MB
  };
};

// CPU usage monitoring
const cpuMonitor = () => {
  const cpus = os.cpus();
  const loadAvg = os.loadavg();
  
  return {
    cores: cpus.length,
    model: cpus[0]?.model || 'Unknown',
    speed: cpus[0]?.speed || 0,
    loadAverage: {
      '1min': loadAvg[0].toFixed(2),
      '5min': loadAvg[1].toFixed(2),
      '15min': loadAvg[2].toFixed(2)
    },
    usage: process.cpuUsage()
  };
};

// Get performance statistics
const getPerformanceStats = () => {
  const memory = memoryMonitor();
  const cpu = cpuMonitor();
  
  // Convert endpoints Map to object for JSON serialization
  const endpoints = {};
  performanceMetrics.endpoints.forEach((value, key) => {
    endpoints[key] = value;
  });
  
  // Convert errors Map to object
  const errors = {};
  performanceMetrics.errors.forEach((value, key) => {
    errors[key] = value;
  });
  
  // Calculate percentiles for response times
  const sortedTimes = [...performanceMetrics.responseTimes].sort((a, b) => a - b);
  const percentiles = {
    p50: getPercentile(sortedTimes, 50),
    p90: getPercentile(sortedTimes, 90),
    p95: getPercentile(sortedTimes, 95),
    p99: getPercentile(sortedTimes, 99)
  };
  
  return {
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    requests: {
      ...performanceMetrics.requests,
      successRate: performanceMetrics.requests.total > 0 
        ? Math.round((performanceMetrics.requests.successful / performanceMetrics.requests.total) * 100)
        : 0,
      errorRate: performanceMetrics.requests.total > 0
        ? Math.round((performanceMetrics.requests.failed / performanceMetrics.requests.total) * 100)
        : 0,
      slowRequestRate: performanceMetrics.requests.total > 0
        ? Math.round((performanceMetrics.requests.slowRequests / performanceMetrics.requests.total) * 100)
        : 0
    },
    responseTime: {
      average: performanceMetrics.requests.averageResponseTime,
      percentiles
    },
    memory,
    cpu,
    endpoints,
    errors,
    health: {
      status: getHealthStatus(memory, cpu, performanceMetrics.requests),
      issues: getHealthIssues(memory, cpu, performanceMetrics.requests)
    }
  };
};

// Calculate percentile
const getPercentile = (sortedArray, percentile) => {
  if (sortedArray.length === 0) return 0;
  
  const index = Math.ceil((percentile / 100) * sortedArray.length) - 1;
  return sortedArray[Math.max(0, Math.min(index, sortedArray.length - 1))];
};

// Determine health status
const getHealthStatus = (memory, cpu, requests) => {
  const issues = getHealthIssues(memory, cpu, requests);
  
  if (issues.length === 0) return 'healthy';
  if (issues.some(issue => issue.severity === 'critical')) return 'critical';
  if (issues.some(issue => issue.severity === 'warning')) return 'warning';
  
  return 'healthy';
};

// Get health issues
const getHealthIssues = (memory, cpu, requests) => {
  const issues = [];
  
  // Memory issues
  if (memory.system.percentage > 90) {
    issues.push({
      type: 'memory',
      severity: 'critical',
      message: `System memory usage is ${memory.system.percentage}%`
    });
  } else if (memory.system.percentage > 80) {
    issues.push({
      type: 'memory',
      severity: 'warning',
      message: `System memory usage is ${memory.system.percentage}%`
    });
  }
  
  // Heap memory issues
  if (memory.heap.used > memory.heap.total * 0.9) {
    issues.push({
      type: 'heap',
      severity: 'critical',
      message: `Heap memory usage is ${Math.round((memory.heap.used / memory.heap.total) * 100)}%`
    });
  }
  
  // Response time issues
  if (requests.averageResponseTime > 2000) {
    issues.push({
      type: 'performance',
      severity: 'critical',
      message: `Average response time is ${requests.averageResponseTime}ms`
    });
  } else if (requests.averageResponseTime > 1000) {
    issues.push({
      type: 'performance',
      severity: 'warning',
      message: `Average response time is ${requests.averageResponseTime}ms`
    });
  }
  
  // Error rate issues
  const errorRate = requests.total > 0 ? (requests.failed / requests.total) * 100 : 0;
  if (errorRate > 10) {
    issues.push({
      type: 'errors',
      severity: 'critical',
      message: `Error rate is ${errorRate.toFixed(1)}%`
    });
  } else if (errorRate > 5) {
    issues.push({
      type: 'errors',
      severity: 'warning',
      message: `Error rate is ${errorRate.toFixed(1)}%`
    });
  }
  
  return issues;
};

// Reset performance metrics
const resetMetrics = () => {
  performanceMetrics.requests = {
    total: 0,
    successful: 0,
    failed: 0,
    averageResponseTime: 0,
    slowRequests: 0
  };
  performanceMetrics.endpoints.clear();
  performanceMetrics.errors.clear();
  performanceMetrics.responseTimes = [];
};

// Performance alert system
const performanceAlerts = {
  thresholds: {
    responseTime: 2000, // ms
    errorRate: 10, // percentage
    memoryUsage: 90, // percentage
    cpuUsage: 80 // percentage
  },
  
  callbacks: [],
  
  addCallback(callback) {
    this.callbacks.push(callback);
  },
  
  removeCallback(callback) {
    const index = this.callbacks.indexOf(callback);
    if (index > -1) {
      this.callbacks.splice(index, 1);
    }
  },
  
  checkAlerts() {
    const stats = getPerformanceStats();
    const alerts = [];
    
    // Check response time
    if (stats.requests.averageResponseTime > this.thresholds.responseTime) {
      alerts.push({
        type: 'response_time',
        message: `Average response time (${stats.requests.averageResponseTime}ms) exceeds threshold (${this.thresholds.responseTime}ms)`,
        value: stats.requests.averageResponseTime,
        threshold: this.thresholds.responseTime
      });
    }
    
    // Check error rate
    if (stats.requests.errorRate > this.thresholds.errorRate) {
      alerts.push({
        type: 'error_rate',
        message: `Error rate (${stats.requests.errorRate}%) exceeds threshold (${this.thresholds.errorRate}%)`,
        value: stats.requests.errorRate,
        threshold: this.thresholds.errorRate
      });
    }
    
    // Check memory usage
    if (stats.memory.system.percentage > this.thresholds.memoryUsage) {
      alerts.push({
        type: 'memory_usage',
        message: `Memory usage (${stats.memory.system.percentage}%) exceeds threshold (${this.thresholds.memoryUsage}%)`,
        value: stats.memory.system.percentage,
        threshold: this.thresholds.memoryUsage
      });
    }
    
    // Trigger callbacks for each alert
    alerts.forEach(alert => {
      this.callbacks.forEach(callback => {
        try {
          callback(alert);
        } catch (error) {
          console.error('Performance alert callback error:', error);
        }
      });
    });
    
    return alerts;
  }
};

// Start periodic performance monitoring
let monitoringInterval;
const startPerformanceMonitoring = (intervalMs = 60000) => {
  // Skip performance monitoring in test environment
  if (process.env.NODE_ENV === 'test') {
    return;
  }
  
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
  }
  
  monitoringInterval = setInterval(() => {
    performanceAlerts.checkAlerts();
  }, intervalMs);
};

const stopPerformanceMonitoring = () => {
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
    monitoringInterval = null;
  }
};

module.exports = {
  performanceMonitor,
  memoryMonitor,
  cpuMonitor,
  getPerformanceStats,
  resetMetrics,
  performanceAlerts,
  startPerformanceMonitoring,
  stopPerformanceMonitoring
};