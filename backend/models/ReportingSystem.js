const mongoose = require('mongoose');

// Advanced reporting and analytics system for enterprise-level business intelligence
const reportingSystemSchema = new mongoose.Schema({
  // Report Identification
  reportId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    maxlength: [200, 'Report name cannot exceed 200 characters']
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  
  // Report Type and Category
  type: {
    type: String,
    required: true,
    enum: [
      'financial',
      'operational',
      'customer-analytics',
      'staff-performance',
      'inventory',
      'marketing',
      'appointment-analytics',
      'service-analytics',
      'compliance',
      'custom',
      'dashboard',
      'kpi',
      'trend-analysis',
      'comparative',
      'predictive'
    ]
  },
  category: {
    type: String,
    required: true,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'real-time', 'custom']
  },
  subCategory: {
    type: String,
    enum: [
      'revenue',
      'expenses',
      'profit-loss',
      'cash-flow',
      'customer-satisfaction',
      'staff-productivity',
      'inventory-turnover',
      'appointment-efficiency',
      'service-popularity',
      'marketing-roi',
      'compliance-audit',
      'risk-assessment'
    ]
  },
  
  // Time Period and Scope
  period: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    timezone: {
      type: String,
      default: 'Europe/Istanbul'
    },
    granularity: {
      type: String,
      enum: ['hour', 'day', 'week', 'month', 'quarter', 'year'],
      default: 'day'
    }
  },
  
  // Data Sources and Filters
  dataSources: {
    collections: [{
      name: String,
      fields: [String],
      filters: mongoose.Schema.Types.Mixed,
      joins: [{
        collection: String,
        localField: String,
        foreignField: String,
        as: String
      }]
    }],
    externalSources: [{
      name: String,
      type: String, // api, database, file
      connection: mongoose.Schema.Types.Mixed,
      query: mongoose.Schema.Types.Mixed
    }]
  },
  
  // Report Configuration
  configuration: {
    aggregations: [{
      field: String,
      operation: {
        type: String,
        enum: ['sum', 'avg', 'count', 'min', 'max', 'distinct', 'group']
      },
      alias: String,
      conditions: mongoose.Schema.Types.Mixed
    }],
    groupBy: [String],
    sortBy: [{
      field: String,
      order: {
        type: String,
        enum: ['asc', 'desc'],
        default: 'desc'
      }
    }],
    filters: mongoose.Schema.Types.Mixed,
    limit: Number,
    offset: Number
  },
  
  // Financial Metrics
  financialMetrics: {
    revenue: {
      total: Number,
      byService: [{
        serviceId: mongoose.Schema.Types.ObjectId,
        serviceName: String,
        amount: Number,
        percentage: Number,
        growth: Number
      }],
      byStaff: [{
        staffId: mongoose.Schema.Types.ObjectId,
        staffName: String,
        amount: Number,
        percentage: Number,
        commissionEarned: Number
      }],
      byPaymentMethod: [{
        method: String,
        amount: Number,
        percentage: Number,
        transactionCount: Number
      }],
      byTimeOfDay: [{
        hour: Number,
        amount: Number,
        appointmentCount: Number
      }],
      byDayOfWeek: [{
        day: String,
        amount: Number,
        appointmentCount: Number
      }],
      recurring: {
        amount: Number,
        percentage: Number,
        customerCount: Number
      }
    },
    expenses: {
      total: Number,
      byCategory: [{
        category: String,
        amount: Number,
        percentage: Number,
        budgetVariance: Number
      }],
      staff: {
        salaries: Number,
        commissions: Number,
        benefits: Number,
        training: Number
      },
      inventory: {
        purchases: Number,
        waste: Number,
        storage: Number
      },
      operations: {
        rent: Number,
        utilities: Number,
        maintenance: Number,
        insurance: Number,
        equipment: Number
      },
      marketing: {
        advertising: Number,
        promotions: Number,
        events: Number,
        digitalMarketing: Number
      }
    },
    profitability: {
      grossProfit: Number,
      grossMargin: Number,
      netProfit: Number,
      netMargin: Number,
      ebitda: Number,
      roi: Number,
      breakEvenPoint: Number,
      profitPerCustomer: Number,
      profitPerAppointment: Number
    },
    cashFlow: {
      operating: Number,
      investing: Number,
      financing: Number,
      netCashFlow: Number,
      cashPosition: Number,
      burnRate: Number,
      runway: Number
    }
  },
  
  // Customer Analytics
  customerAnalytics: {
    acquisition: {
      newCustomers: Number,
      acquisitionCost: Number,
      acquisitionChannels: [{
        channel: String,
        count: Number,
        cost: Number,
        conversionRate: Number
      }],
      referrals: {
        count: Number,
        rate: Number,
        value: Number
      }
    },
    retention: {
      rate: Number,
      churnRate: Number,
      averageLifespan: Number,
      cohortAnalysis: [{
        cohort: String,
        period: Number,
        retentionRate: Number,
        revenue: Number
      }]
    },
    behavior: {
      averageVisitFrequency: Number,
      averageSpendPerVisit: Number,
      averageAppointmentDuration: Number,
      preferredServices: [{
        serviceId: mongoose.Schema.Types.ObjectId,
        serviceName: String,
        frequency: Number,
        revenue: Number
      }],
      preferredStaff: [{
        staffId: mongoose.Schema.Types.ObjectId,
        staffName: String,
        frequency: Number
      }],
      seasonalPatterns: [{
        period: String,
        activity: Number,
        revenue: Number
      }]
    },
    satisfaction: {
      averageRating: Number,
      nps: Number,
      reviewCount: Number,
      complaintCount: Number,
      resolutionRate: Number,
      satisfactionTrends: [{
        period: String,
        rating: Number,
        responseRate: Number
      }]
    },
    segmentation: [{
      segment: String,
      customerCount: Number,
      revenue: Number,
      averageValue: Number,
      characteristics: mongoose.Schema.Types.Mixed
    }]
  },
  
  // Staff Performance
  staffPerformance: {
    productivity: [{
      staffId: mongoose.Schema.Types.ObjectId,
      staffName: String,
      appointmentsCompleted: Number,
      revenueGenerated: Number,
      averageServiceTime: Number,
      utilizationRate: Number,
      customerRating: Number,
      noShowRate: Number,
      rebookingRate: Number
    }],
    efficiency: {
      averageServiceTime: Number,
      onTimePerformance: Number,
      setupTime: Number,
      cleanupTime: Number,
      downtimeReasons: [{
        reason: String,
        duration: Number,
        frequency: Number
      }]
    },
    sales: [{
      staffId: mongoose.Schema.Types.ObjectId,
      staffName: String,
      salesRevenue: Number,
      upsellRate: Number,
      crossSellRate: Number,
      conversionRate: Number,
      averageTicketSize: Number
    }],
    training: [{
      staffId: mongoose.Schema.Types.ObjectId,
      staffName: String,
      trainingHours: Number,
      certifications: Number,
      skillLevel: Number,
      trainingCost: Number
    }]
  },
  
  // Appointment Analytics
  appointmentAnalytics: {
    volume: {
      total: Number,
      completed: Number,
      cancelled: Number,
      noShow: Number,
      rescheduled: Number,
      completionRate: Number,
      cancellationRate: Number,
      noShowRate: Number
    },
    booking: {
      advanceBookingTime: Number,
      peakHours: [{
        hour: Number,
        count: Number,
        revenue: Number
      }],
      peakDays: [{
        day: String,
        count: Number,
        revenue: Number
      }],
      bookingChannels: [{
        channel: String,
        count: Number,
        percentage: Number
      }],
      lastMinuteBookings: {
        count: Number,
        percentage: Number,
        revenue: Number
      }
    },
    duration: {
      averageDuration: Number,
      byService: [{
        serviceId: mongoose.Schema.Types.ObjectId,
        serviceName: String,
        averageDuration: Number,
        standardDuration: Number,
        variance: Number
      }]
    },
    waitTime: {
      average: Number,
      maximum: Number,
      byTimeSlot: [{
        timeSlot: String,
        averageWait: Number,
        maxWait: Number
      }]
    }
  },
  
  // Service Analytics
  serviceAnalytics: {
    popularity: [{
      serviceId: mongoose.Schema.Types.ObjectId,
      serviceName: String,
      bookingCount: Number,
      revenue: Number,
      averageRating: Number,
      growthRate: Number,
      seasonality: mongoose.Schema.Types.Mixed
    }],
    profitability: [{
      serviceId: mongoose.Schema.Types.ObjectId,
      serviceName: String,
      revenue: Number,
      cost: Number,
      profit: Number,
      margin: Number,
      roi: Number
    }],
    performance: [{
      serviceId: mongoose.Schema.Types.ObjectId,
      serviceName: String,
      averageDuration: Number,
      completionRate: Number,
      customerSatisfaction: Number,
      repeatRate: Number,
      upsellRate: Number
    }]
  },
  
  // Inventory Analytics
  inventoryAnalytics: {
    turnover: {
      overall: Number,
      byCategory: [{
        category: String,
        turnoverRate: Number,
        daysOnHand: Number,
        value: Number
      }]
    },
    usage: [{
      productId: mongoose.Schema.Types.ObjectId,
      productName: String,
      usageRate: Number,
      wasteRate: Number,
      costPerUse: Number,
      reorderFrequency: Number
    }],
    costs: {
      totalValue: Number,
      carryingCost: Number,
      orderingCost: Number,
      stockoutCost: Number,
      obsolescenceCost: Number
    }
  },
  
  // Marketing Analytics
  marketingAnalytics: {
    campaigns: [{
      campaignId: String,
      campaignName: String,
      channel: String,
      cost: Number,
      impressions: Number,
      clicks: Number,
      conversions: Number,
      revenue: Number,
      roi: Number,
      ctr: Number,
      conversionRate: Number
    }],
    channels: [{
      channel: String,
      cost: Number,
      acquisitions: Number,
      revenue: Number,
      roi: Number,
      cac: Number, // Customer Acquisition Cost
      ltv: Number  // Lifetime Value
    }],
    promotions: [{
      promotionId: String,
      promotionName: String,
      discountAmount: Number,
      usage: Number,
      revenue: Number,
      incrementalRevenue: Number,
      roi: Number
    }]
  },
  
  // Operational Metrics
  operationalMetrics: {
    capacity: {
      totalHours: Number,
      bookedHours: Number,
      utilizationRate: Number,
      peakUtilization: Number,
      idleTime: Number
    },
    efficiency: {
      appointmentsPerHour: Number,
      revenuePerHour: Number,
      costPerAppointment: Number,
      profitPerAppointment: Number
    },
    quality: {
      customerSatisfaction: Number,
      serviceQuality: Number,
      complaintRate: Number,
      resolutionTime: Number,
      repeatCustomerRate: Number
    }
  },
  
  // Comparative Analysis
  comparativeAnalysis: {
    previousPeriod: {
      revenue: {
        current: Number,
        previous: Number,
        change: Number,
        changePercent: Number
      },
      customers: {
        current: Number,
        previous: Number,
        change: Number,
        changePercent: Number
      },
      appointments: {
        current: Number,
        previous: Number,
        change: Number,
        changePercent: Number
      }
    },
    yearOverYear: {
      revenue: {
        current: Number,
        previous: Number,
        change: Number,
        changePercent: Number
      },
      growth: {
        customerGrowth: Number,
        revenueGrowth: Number,
        appointmentGrowth: Number,
        profitGrowth: Number
      }
    },
    benchmarks: [{
      metric: String,
      value: Number,
      benchmark: Number,
      variance: Number,
      performance: {
        type: String,
        enum: ['above', 'at', 'below']
      }
    }]
  },
  
  // Forecasting and Predictions
  forecasting: {
    revenue: [{
      period: String,
      predicted: Number,
      confidence: Number,
      factors: [String]
    }],
    demand: [{
      serviceId: mongoose.Schema.Types.ObjectId,
      serviceName: String,
      predictedDemand: Number,
      seasonalFactor: Number,
      trendFactor: Number
    }],
    capacity: [{
      period: String,
      requiredCapacity: Number,
      currentCapacity: Number,
      gap: Number,
      recommendations: [String]
    }]
  },
  
  // Key Performance Indicators
  kpis: [{
    name: String,
    value: Number,
    target: Number,
    variance: Number,
    trend: {
      type: String,
      enum: ['up', 'down', 'stable']
    },
    status: {
      type: String,
      enum: ['excellent', 'good', 'warning', 'critical']
    },
    unit: String,
    category: String
  }],
  
  // Visualizations and Charts
  visualizations: [{
    type: {
      type: String,
      enum: ['line', 'bar', 'pie', 'scatter', 'heatmap', 'gauge', 'table']
    },
    title: String,
    data: mongoose.Schema.Types.Mixed,
    config: mongoose.Schema.Types.Mixed,
    position: {
      x: Number,
      y: Number,
      width: Number,
      height: Number
    }
  }],
  
  // Report Generation
  generation: {
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending'
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    startedAt: Date,
    completedAt: Date,
    processingTime: Number, // in milliseconds
    dataPoints: Number,
    errors: [{
      step: String,
      error: String,
      timestamp: Date
    }]
  },
  
  // Access Control and Sharing
  access: {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    visibility: {
      type: String,
      enum: ['private', 'team', 'organization', 'public'],
      default: 'private'
    },
    permissions: [{
      userId: mongoose.Schema.Types.ObjectId,
      role: {
        type: String,
        enum: ['viewer', 'editor', 'admin']
      },
      grantedAt: Date,
      grantedBy: mongoose.Schema.Types.ObjectId
    }],
    departments: [String],
    roles: [String]
  },
  
  // Export and Distribution
  export: {
    formats: [{
      type: String,
      enum: ['pdf', 'excel', 'csv', 'json', 'html'],
      enabled: Boolean,
      settings: mongoose.Schema.Types.Mixed
    }],
    schedule: {
      enabled: Boolean,
      frequency: {
        type: String,
        enum: ['daily', 'weekly', 'monthly', 'quarterly']
      },
      time: String,
      recipients: [{
        email: String,
        name: String,
        role: String
      }],
      lastSent: Date,
      nextSend: Date
    },
    urls: [{
      format: String,
      url: String,
      expiresAt: Date,
      downloadCount: Number
    }]
  },
  
  // Caching and Performance
  cache: {
    enabled: {
      type: Boolean,
      default: true
    },
    ttl: {
      type: Number,
      default: 3600 // 1 hour in seconds
    },
    key: String,
    lastRefresh: Date,
    nextRefresh: Date,
    size: Number, // in bytes
    hitCount: {
      type: Number,
      default: 0
    }
  },
  
  // Metadata and Lifecycle
  metadata: {
    tags: [String],
    version: {
      type: String,
      default: '1.0.0'
    },
    template: {
      id: String,
      name: String,
      version: String
    },
    dataQuality: {
      completeness: Number,
      accuracy: Number,
      consistency: Number,
      timeliness: Number,
      validity: Number
    },
    performance: {
      queryTime: Number,
      renderTime: Number,
      totalTime: Number,
      memoryUsage: Number,
      cpuUsage: Number
    }
  },
  
  // Lifecycle Management
  lifecycle: {
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: Date,
    lastAccessed: Date,
    accessCount: {
      type: Number,
      default: 0
    },
    isArchived: {
      type: Boolean,
      default: false
    },
    archivedAt: Date,
    expiresAt: Date,
    retentionPeriod: {
      type: Number,
      default: 365 // days
    }
  }
}, {
  timestamps: true,
  collection: 'reporting_system'
});

// Indexes for performance
reportingSystemSchema.index({ reportId: 1 }, { unique: true });
reportingSystemSchema.index({ type: 1, category: 1 });
reportingSystemSchema.index({ 'period.startDate': 1, 'period.endDate': 1 });
reportingSystemSchema.index({ 'access.createdBy': 1 });
reportingSystemSchema.index({ 'generation.status': 1 });
reportingSystemSchema.index({ 'lifecycle.createdAt': -1 });
reportingSystemSchema.index({ 'lifecycle.isArchived': 1 });
reportingSystemSchema.index({ 'cache.key': 1 });
reportingSystemSchema.index({ 'export.schedule.nextSend': 1 });

// Virtual for report URL
reportingSystemSchema.virtual('reportUrl').get(function() {
  return `/reports/${this.reportId}`;
});

// Virtual for data freshness
reportingSystemSchema.virtual('dataFreshness').get(function() {
  if (!this.cache.lastRefresh) return 'never';
  
  const now = new Date();
  const lastRefresh = new Date(this.cache.lastRefresh);
  const diffMinutes = Math.floor((now - lastRefresh) / (1000 * 60));
  
  if (diffMinutes < 5) return 'fresh';
  if (diffMinutes < 30) return 'recent';
  if (diffMinutes < 120) return 'stale';
  return 'outdated';
});

// Static methods
reportingSystemSchema.statics.findByUser = function(userId, options = {}) {
  const query = {
    $or: [
      { 'access.createdBy': userId },
      { 'access.permissions.userId': userId },
      { 'access.visibility': 'organization' }
    ],
    'lifecycle.isArchived': false
  };
  
  if (options.type) query.type = options.type;
  if (options.category) query.category = options.category;
  
  return this.find(query)
    .sort({ 'lifecycle.createdAt': -1 })
    .limit(options.limit || 50);
};

reportingSystemSchema.statics.findScheduledReports = function() {
  return this.find({
    'export.schedule.enabled': true,
    'export.schedule.nextSend': { $lte: new Date() },
    'lifecycle.isArchived': false
  });
};

reportingSystemSchema.statics.getReportStatistics = function(days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.aggregate([
    {
      $match: {
        'lifecycle.createdAt': { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          type: '$type',
          category: '$category'
        },
        count: { $sum: 1 },
        avgProcessingTime: { $avg: '$generation.processingTime' },
        totalAccess: { $sum: '$lifecycle.accessCount' },
        avgDataPoints: { $avg: '$generation.dataPoints' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
};

// Instance methods
reportingSystemSchema.methods.generateReport = async function() {
  this.generation.status = 'processing';
  this.generation.startedAt = new Date();
  this.generation.progress = 0;
  
  try {
    // Report generation logic would go here
    // This is a placeholder for the actual implementation
    
    this.generation.status = 'completed';
    this.generation.completedAt = new Date();
    this.generation.progress = 100;
    this.generation.processingTime = Date.now() - this.generation.startedAt.getTime();
    
    // Update cache
    this.cache.lastRefresh = new Date();
    this.cache.nextRefresh = new Date(Date.now() + this.cache.ttl * 1000);
    
  } catch (error) {
    this.generation.status = 'failed';
    this.generation.errors.push({
      step: 'generation',
      error: error.message,
      timestamp: new Date()
    });
  }
  
  return this.save();
};

reportingSystemSchema.methods.updateAccess = function() {
  this.lifecycle.lastAccessed = new Date();
  this.lifecycle.accessCount += 1;
  this.cache.hitCount += 1;
  return this.save();
};

reportingSystemSchema.methods.addPermission = function(userId, role, grantedBy) {
  const existingPermission = this.access.permissions.find(
    p => p.userId.toString() === userId.toString()
  );
  
  if (existingPermission) {
    existingPermission.role = role;
  } else {
    this.access.permissions.push({
      userId,
      role,
      grantedAt: new Date(),
      grantedBy
    });
  }
  
  return this.save();
};

reportingSystemSchema.methods.removePermission = function(userId) {
  this.access.permissions = this.access.permissions.filter(
    p => p.userId.toString() !== userId.toString()
  );
  return this.save();
};

reportingSystemSchema.methods.scheduleExport = function(frequency, time, recipients) {
  this.export.schedule = {
    enabled: true,
    frequency,
    time,
    recipients,
    lastSent: null,
    nextSend: this.calculateNextSendTime(frequency, time)
  };
  return this.save();
};

reportingSystemSchema.methods.calculateNextSendTime = function(frequency, time) {
  const now = new Date();
  const [hours, minutes] = time.split(':').map(Number);
  
  let nextSend = new Date(now);
  nextSend.setHours(hours, minutes, 0, 0);
  
  switch (frequency) {
    case 'daily':
      if (nextSend <= now) {
        nextSend.setDate(nextSend.getDate() + 1);
      }
      break;
    case 'weekly':
      nextSend.setDate(nextSend.getDate() + (7 - nextSend.getDay()));
      break;
    case 'monthly':
      nextSend.setMonth(nextSend.getMonth() + 1, 1);
      break;
    case 'quarterly':
      nextSend.setMonth(nextSend.getMonth() + 3, 1);
      break;
  }
  
  return nextSend;
};

reportingSystemSchema.methods.archive = function() {
  this.lifecycle.isArchived = true;
  this.lifecycle.archivedAt = new Date();
  return this.save();
};

// Pre-save middleware
reportingSystemSchema.pre('save', function(next) {
  this.lifecycle.updatedAt = new Date();
  
  // Auto-generate report ID if not present
  if (!this.reportId) {
    this.reportId = `rpt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Set expiry date based on retention period
  if (!this.lifecycle.expiresAt) {
    this.lifecycle.expiresAt = new Date(
      Date.now() + this.lifecycle.retentionPeriod * 24 * 60 * 60 * 1000
    );
  }
  
  next();
});

// Auto-archive expired reports
reportingSystemSchema.statics.archiveExpiredReports = async function() {
  return this.updateMany(
    {
      'lifecycle.expiresAt': { $lt: new Date() },
      'lifecycle.isArchived': false
    },
    {
      $set: {
        'lifecycle.isArchived': true,
        'lifecycle.archivedAt': new Date()
      }
    }
  );
};

module.exports = mongoose.model('ReportingSystem', reportingSystemSchema);