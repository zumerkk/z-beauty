const moment = require('moment');

// Test data arrays
const serviceIds = [];
const staffIds = [];

// Helper functions for load testing
module.exports = {
  // Initialize test data
  setupTestData: function(context, events, done) {
    // Set tomorrow's date for appointments
    context.vars.tomorrow = moment().add(1, 'day').format('YYYY-MM-DD');
    
    // Generate random test data
    context.vars.randomString = () => Math.random().toString(36).substring(7);
    context.vars.randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    
    return done();
  },

  // Select random service from available services
  selectRandomService: function(context, events, done) {
    if (serviceIds.length === 0) {
      // If no services cached, use a default ID
      context.vars.serviceId = '507f1f77bcf86cd799439011';
    } else {
      const randomIndex = Math.floor(Math.random() * serviceIds.length);
      context.vars.serviceId = serviceIds[randomIndex];
    }
    return done();
  },

  // Select random staff from available staff
  selectRandomStaff: function(context, events, done) {
    if (staffIds.length === 0) {
      // If no staff cached, use a default ID
      context.vars.staffId = '507f1f77bcf86cd799439012';
    } else {
      const randomIndex = Math.floor(Math.random() * staffIds.length);
      context.vars.staffId = staffIds[randomIndex];
    }
    return done();
  },

  // Cache service IDs for reuse
  cacheServiceIds: function(context, events, done) {
    if (context.vars.$response && context.vars.$response.data && context.vars.$response.data.services) {
      const services = context.vars.$response.data.services;
      services.forEach(service => {
        if (!serviceIds.includes(service._id)) {
          serviceIds.push(service._id);
        }
      });
    }
    return done();
  },

  // Cache staff IDs for reuse
  cacheStaffIds: function(context, events, done) {
    if (context.vars.$response && context.vars.$response.data && context.vars.$response.data.staff) {
      const staff = context.vars.$response.data.staff;
      staff.forEach(member => {
        if (!staffIds.includes(member._id)) {
          staffIds.push(member._id);
        }
      });
    }
    return done();
  },

  // Generate realistic user data
  generateUserData: function(context, events, done) {
    const firstNames = ['Ahmet', 'Mehmet', 'Ayşe', 'Fatma', 'Mustafa', 'Emine', 'Ali', 'Hatice', 'Can', 'Zeynep'];
    const lastNames = ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Özkan', 'Aydın', 'Özdemir', 'Arslan', 'Doğan'];
    
    const randomFirstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const randomLastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    
    context.vars.firstName = randomFirstName;
    context.vars.lastName = randomLastName;
    context.vars.fullName = `${randomFirstName} ${randomLastName}`;
    
    return done();
  },

  // Generate realistic appointment times
  generateAppointmentTime: function(context, events, done) {
    const workingHours = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
    const randomTime = workingHours[Math.floor(Math.random() * workingHours.length)];
    
    context.vars.appointmentTime = randomTime;
    
    // Calculate end time (assuming 1 hour duration)
    const startHour = parseInt(randomTime.split(':')[0]);
    const endHour = startHour + 1;
    context.vars.appointmentEndTime = `${endHour.toString().padStart(2, '0')}:00`;
    
    return done();
  },

  // Log performance metrics
  logMetrics: function(context, events, done) {
    const responseTime = context.vars.$response ? context.vars.$response.timings.response : 0;
    const statusCode = context.vars.$response ? context.vars.$response.statusCode : 0;
    
    if (responseTime > 2000) {
      console.log(`Slow response detected: ${responseTime}ms for ${context.vars.$url}`);
    }
    
    if (statusCode >= 400) {
      console.log(`Error response: ${statusCode} for ${context.vars.$url}`);
    }
    
    return done();
  },

  // Validate response structure
  validateResponse: function(context, events, done) {
    const response = context.vars.$response;
    
    if (!response) {
      console.error('No response received');
      return done();
    }
    
    if (!response.data) {
      console.error('Response missing data field');
      return done();
    }
    
    if (response.data.success === false && response.data.error) {
      console.log(`API Error: ${response.data.error}`);
    }
    
    return done();
  },

  // Simulate user think time
  thinkTime: function(context, events, done) {
    const thinkTimeMs = Math.random() * 3000 + 1000; // 1-4 seconds
    setTimeout(done, thinkTimeMs);
  },

  // Simulate realistic browsing behavior
  simulateBrowsing: function(context, events, done) {
    // Simulate user reading content
    const readingTime = Math.random() * 5000 + 2000; // 2-7 seconds
    setTimeout(done, readingTime);
  },

  // Handle authentication errors
  handleAuthError: function(context, events, done) {
    const response = context.vars.$response;
    
    if (response && response.statusCode === 401) {
      console.log('Authentication failed, generating new credentials');
      
      // Generate new test credentials
      context.vars.testEmail = `loadtest-${Math.random().toString(36).substring(7)}@test.com`;
      context.vars.testPassword = 'LoadTest123!';
    }
    
    return done();
  },

  // Monitor memory usage
  monitorMemory: function(context, events, done) {
    const memUsage = process.memoryUsage();
    
    if (memUsage.heapUsed > 100 * 1024 * 1024) { // 100MB
      console.log(`High memory usage detected: ${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`);
    }
    
    return done();
  },

  // Custom error handler
  handleError: function(context, events, done) {
    const error = context.vars.$error;
    
    if (error) {
      console.error(`Request failed: ${error.message}`);
      
      // Increment error counter
      if (!context.vars.errorCount) {
        context.vars.errorCount = 0;
      }
      context.vars.errorCount++;
      
      // If too many errors, stop the scenario
      if (context.vars.errorCount > 5) {
        console.error('Too many errors, stopping scenario');
        return done(new Error('Too many consecutive errors'));
      }
    }
    
    return done();
  },

  // Setup phase initialization
  setupPhase: function(context, events, done) {
    console.log(`Starting load test phase: ${context.vars.$phase || 'unknown'}`);
    
    // Reset error counters
    context.vars.errorCount = 0;
    
    // Set phase-specific variables
    if (context.vars.$phase === 'ramp-up') {
      context.vars.aggressiveMode = false;
    } else if (context.vars.$phase === 'peak-load') {
      context.vars.aggressiveMode = true;
    }
    
    return done();
  },

  // Cleanup phase
  cleanupPhase: function(context, events, done) {
    console.log('Cleaning up test data...');
    
    // Clear cached data
    serviceIds.length = 0;
    staffIds.length = 0;
    
    return done();
  },

  // Generate performance report
  generateReport: function(context, events, done) {
    const stats = {
      totalRequests: context.vars.totalRequests || 0,
      successfulRequests: context.vars.successfulRequests || 0,
      failedRequests: context.vars.failedRequests || 0,
      averageResponseTime: context.vars.averageResponseTime || 0
    };
    
    console.log('Performance Test Summary:', JSON.stringify(stats, null, 2));
    
    return done();
  }
};

// Event listeners for Artillery
module.exports.beforeRequest = function(requestParams, context, ee, next) {
  // Add custom headers
  requestParams.headers = requestParams.headers || {};
  requestParams.headers['X-Test-Run-ID'] = context.vars.testRunId || 'load-test';
  requestParams.headers['X-User-Agent'] = 'Artillery-Load-Test';
  
  return next();
};

module.exports.afterResponse = function(requestParams, response, context, ee, next) {
  // Track response metrics
  if (!context.vars.totalRequests) {
    context.vars.totalRequests = 0;
    context.vars.successfulRequests = 0;
    context.vars.failedRequests = 0;
    context.vars.totalResponseTime = 0;
  }
  
  context.vars.totalRequests++;
  
  if (response.statusCode >= 200 && response.statusCode < 400) {
    context.vars.successfulRequests++;
  } else {
    context.vars.failedRequests++;
  }
  
  if (response.timings && response.timings.response) {
    context.vars.totalResponseTime += response.timings.response;
    context.vars.averageResponseTime = context.vars.totalResponseTime / context.vars.totalRequests;
  }
  
  return next();
};