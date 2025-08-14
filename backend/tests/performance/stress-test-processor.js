const moment = require('moment');
const os = require('os');

// Stress test specific data
let stressMetrics = {
  totalRequests: 0,
  successfulRequests: 0,
  failedRequests: 0,
  timeoutRequests: 0,
  rateLimitedRequests: 0,
  serverErrorRequests: 0,
  maxResponseTime: 0,
  minResponseTime: Infinity,
  totalResponseTime: 0,
  memoryUsage: [],
  cpuUsage: [],
  errorPatterns: {},
  phaseMetrics: {}
};

// Track system resources
let resourceMonitor;

module.exports = {
  // Initialize stress test
  initializeStressTest: function(context, events, done) {
    console.log('🚀 Starting Stress Test - Pushing system to its limits');
    
    // Set tomorrow's date
    context.vars.tomorrow = moment().add(1, 'day').format('YYYY-MM-DD');
    
    // Initialize stress test ID
    context.vars.stressTestId = `stress-${Date.now()}`;
    
    // Start resource monitoring
    resourceMonitor = setInterval(() => {
      const memUsage = process.memoryUsage();
      const cpuUsage = process.cpuUsage();
      
      stressMetrics.memoryUsage.push({
        timestamp: Date.now(),
        heapUsed: memUsage.heapUsed,
        heapTotal: memUsage.heapTotal,
        external: memUsage.external,
        rss: memUsage.rss
      });
      
      stressMetrics.cpuUsage.push({
        timestamp: Date.now(),
        user: cpuUsage.user,
        system: cpuUsage.system
      });
    }, 5000); // Every 5 seconds
    
    return done();
  },

  // Generate stress-specific user data
  generateStressUserData: function(context, events, done) {
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(7);
    
    // Generate realistic Turkish names
    const maleNames = ['Ahmet', 'Mehmet', 'Mustafa', 'Ali', 'Hasan', 'İbrahim', 'Ömer', 'Yusuf', 'Murat', 'Emre'];
    const femaleNames = ['Ayşe', 'Fatma', 'Emine', 'Hatice', 'Zeynep', 'Elif', 'Merve', 'Seda', 'Büşra', 'Esra'];
    const lastNames = ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Özkan', 'Aydın', 'Özdemir', 'Arslan', 'Doğan'];
    
    const isMale = Math.random() > 0.5;
    const firstNames = isMale ? maleNames : femaleNames;
    
    context.vars.firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    context.vars.lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    context.vars.stressEmail = `stress-${timestamp}-${randomId}@test.com`;
    
    return done();
  },

  // Simulate quick successive actions
  simulateQuickActions: function(context, events, done) {
    // Minimal delay to simulate rapid user actions
    const delay = Math.random() * 100 + 50; // 50-150ms
    setTimeout(done, delay);
  },

  // Monitor response times and detect degradation
  monitorPerformanceDegradation: function(context, events, done) {
    const response = context.vars.$response;
    
    if (response && response.timings && response.timings.response) {
      const responseTime = response.timings.response;
      
      // Update metrics
      stressMetrics.totalRequests++;
      stressMetrics.totalResponseTime += responseTime;
      stressMetrics.maxResponseTime = Math.max(stressMetrics.maxResponseTime, responseTime);
      stressMetrics.minResponseTime = Math.min(stressMetrics.minResponseTime, responseTime);
      
      // Categorize responses
      if (response.statusCode >= 200 && response.statusCode < 300) {
        stressMetrics.successfulRequests++;
      } else if (response.statusCode === 429) {
        stressMetrics.rateLimitedRequests++;
      } else if (response.statusCode >= 500) {
        stressMetrics.serverErrorRequests++;
      } else {
        stressMetrics.failedRequests++;
      }
      
      // Detect performance degradation
      if (responseTime > 10000) {
        console.log(`⚠️  SEVERE DEGRADATION: ${responseTime}ms response time for ${context.vars.$url}`);
      } else if (responseTime > 5000) {
        console.log(`⚠️  Performance degradation: ${responseTime}ms for ${context.vars.$url}`);
      }
      
      // Track error patterns
      if (response.statusCode >= 400) {
        const errorKey = `${response.statusCode}-${context.vars.$url}`;
        stressMetrics.errorPatterns[errorKey] = (stressMetrics.errorPatterns[errorKey] || 0) + 1;
      }
    }
    
    return done();
  },

  // Handle stress-specific errors
  handleStressErrors: function(context, events, done) {
    const response = context.vars.$response;
    const error = context.vars.$error;
    
    if (error) {
      console.log(`🔥 Stress Error: ${error.message}`);
      
      if (error.code === 'ECONNRESET' || error.code === 'ECONNREFUSED') {
        console.log('🚨 CONNECTION FAILURE - System may be overwhelmed');
      } else if (error.code === 'ETIMEDOUT') {
        stressMetrics.timeoutRequests++;
        console.log('⏱️  TIMEOUT - System response time exceeded limits');
      }
    }
    
    if (response) {
      if (response.statusCode === 503) {
        console.log('🚨 SERVICE UNAVAILABLE - System overloaded');
      } else if (response.statusCode === 429) {
        console.log('🛑 RATE LIMITED - System protecting itself');
      } else if (response.statusCode >= 500) {
        console.log(`💥 SERVER ERROR ${response.statusCode} - System instability detected`);
      }
    }
    
    return done();
  },

  // Monitor system resources
  checkSystemResources: function(context, events, done) {
    const memUsage = process.memoryUsage();
    const heapUsedMB = Math.round(memUsage.heapUsed / 1024 / 1024);
    const heapTotalMB = Math.round(memUsage.heapTotal / 1024 / 1024);
    
    // Alert on high memory usage
    if (heapUsedMB > 500) {
      console.log(`🧠 HIGH MEMORY USAGE: ${heapUsedMB}MB / ${heapTotalMB}MB`);
    }
    
    // Check available system memory
    const freeMem = os.freemem();
    const totalMem = os.totalmem();
    const memUsagePercent = ((totalMem - freeMem) / totalMem) * 100;
    
    if (memUsagePercent > 90) {
      console.log(`🚨 CRITICAL SYSTEM MEMORY: ${memUsagePercent.toFixed(1)}% used`);
    } else if (memUsagePercent > 80) {
      console.log(`⚠️  HIGH SYSTEM MEMORY: ${memUsagePercent.toFixed(1)}% used`);
    }
    
    return done();
  },

  // Phase transition handler
  handlePhaseTransition: function(context, events, done) {
    const currentPhase = context.vars.$phase || 'unknown';
    
    if (!stressMetrics.phaseMetrics[currentPhase]) {
      stressMetrics.phaseMetrics[currentPhase] = {
        startTime: Date.now(),
        requests: 0,
        errors: 0,
        avgResponseTime: 0
      };
      
      console.log(`📊 PHASE TRANSITION: Entering ${currentPhase}`);
      
      // Phase-specific logging
      switch (currentPhase) {
        case 'Baseline':
          console.log('📈 Establishing baseline performance metrics');
          break;
        case 'Gradual increase':
          console.log('📈 Gradually increasing load to observe system behavior');
          break;
        case 'High load':
          console.log('🔥 Applying high load - monitoring for degradation');
          break;
        case 'Stress phase':
          console.log('💥 STRESS PHASE - Pushing system beyond normal capacity');
          break;
        case 'Breaking point':
          console.log('🚨 BREAKING POINT - Testing system limits');
          break;
        case 'Recovery':
          console.log('🔄 RECOVERY TEST - Checking system resilience');
          break;
        case 'Stability check':
          console.log('✅ STABILITY CHECK - Verifying system recovery');
          break;
      }
    }
    
    return done();
  },

  // Generate stress test report
  generateStressReport: function(context, events, done) {
    const avgResponseTime = stressMetrics.totalRequests > 0 
      ? stressMetrics.totalResponseTime / stressMetrics.totalRequests 
      : 0;
    
    const successRate = stressMetrics.totalRequests > 0 
      ? (stressMetrics.successfulRequests / stressMetrics.totalRequests) * 100 
      : 0;
    
    const report = {
      testSummary: {
        totalRequests: stressMetrics.totalRequests,
        successfulRequests: stressMetrics.successfulRequests,
        failedRequests: stressMetrics.failedRequests,
        timeoutRequests: stressMetrics.timeoutRequests,
        rateLimitedRequests: stressMetrics.rateLimitedRequests,
        serverErrorRequests: stressMetrics.serverErrorRequests,
        successRate: `${successRate.toFixed(2)}%`
      },
      performanceMetrics: {
        averageResponseTime: `${avgResponseTime.toFixed(2)}ms`,
        maxResponseTime: `${stressMetrics.maxResponseTime}ms`,
        minResponseTime: stressMetrics.minResponseTime === Infinity ? '0ms' : `${stressMetrics.minResponseTime}ms`
      },
      systemHealth: {
        memoryPeakUsage: stressMetrics.memoryUsage.length > 0 
          ? `${Math.max(...stressMetrics.memoryUsage.map(m => m.heapUsed)) / 1024 / 1024}MB`
          : 'N/A',
        totalMemorySnapshots: stressMetrics.memoryUsage.length,
        totalCpuSnapshots: stressMetrics.cpuUsage.length
      },
      errorAnalysis: {
        topErrors: Object.entries(stressMetrics.errorPatterns)
          .sort(([,a], [,b]) => b - a)
          .slice(0, 5)
          .map(([error, count]) => ({ error, count }))
      },
      phaseBreakdown: stressMetrics.phaseMetrics
    };
    
    console.log('\n🎯 STRESS TEST REPORT:');
    console.log('========================');
    console.log(JSON.stringify(report, null, 2));
    
    // Determine test outcome
    if (successRate > 80) {
      console.log('\n✅ STRESS TEST PASSED: System handled stress well');
    } else if (successRate > 60) {
      console.log('\n⚠️  STRESS TEST WARNING: System showed degradation under stress');
    } else {
      console.log('\n❌ STRESS TEST FAILED: System could not handle the stress load');
    }
    
    return done();
  },

  // Cleanup stress test
  cleanupStressTest: function(context, events, done) {
    console.log('🧹 Cleaning up stress test resources...');
    
    // Stop resource monitoring
    if (resourceMonitor) {
      clearInterval(resourceMonitor);
    }
    
    // Force garbage collection if available
    if (global.gc) {
      global.gc();
      console.log('🗑️  Forced garbage collection');
    }
    
    return done();
  },

  // Adaptive delay based on system performance
  adaptiveDelay: function(context, events, done) {
    const avgResponseTime = stressMetrics.totalRequests > 0 
      ? stressMetrics.totalResponseTime / stressMetrics.totalRequests 
      : 0;
    
    let delay = 0;
    
    // Increase delay if system is struggling
    if (avgResponseTime > 5000) {
      delay = 1000; // 1 second delay
    } else if (avgResponseTime > 2000) {
      delay = 500;  // 500ms delay
    } else if (avgResponseTime > 1000) {
      delay = 200;  // 200ms delay
    }
    
    if (delay > 0) {
      console.log(`⏱️  Adaptive delay: ${delay}ms (avg response: ${avgResponseTime.toFixed(2)}ms)`);
    }
    
    setTimeout(done, delay);
  }
};

// Artillery event handlers
module.exports.beforeRequest = function(requestParams, context, ee, next) {
  // Add stress test headers
  requestParams.headers = requestParams.headers || {};
  requestParams.headers['X-Stress-Test-ID'] = context.vars.stressTestId || 'stress-test';
  requestParams.headers['X-Test-Type'] = 'stress';
  requestParams.headers['X-Test-Phase'] = context.vars.$phase || 'unknown';
  
  // Increase timeout for stress conditions
  requestParams.timeout = 30000; // 30 seconds
  
  return next();
};

module.exports.afterResponse = function(requestParams, response, context, ee, next) {
  // Update stress metrics
  const responseTime = response.timings ? response.timings.response : 0;
  
  // Log critical issues immediately
  if (response.statusCode >= 500) {
    console.log(`💥 Server Error ${response.statusCode}: ${requestParams.url}`);
  } else if (responseTime > 10000) {
    console.log(`🐌 Extremely slow response: ${responseTime}ms for ${requestParams.url}`);
  }
  
  return next();
};

// Handle test completion
process.on('SIGINT', () => {
  console.log('\n🛑 Stress test interrupted - generating final report...');
  
  if (resourceMonitor) {
    clearInterval(resourceMonitor);
  }
  
  // Generate final report
  module.exports.generateStressReport({}, {}, () => {
    process.exit(0);
  });
});