const mongoose = require('mongoose');

// Comprehensive financial reporting and business analytics
const financialReportSchema = new mongoose.Schema({
  // Report Identification
  reportId: {
    type: String,
    required: true,
    unique: true
  },
  reportType: {
    type: String,
    required: true,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom', 'real-time']
  },
  reportName: {
    type: String,
    required: true
  },
  
  // Time Period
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
      default: 'UTC'
    }
  },
  
  // Revenue Analysis
  revenue: {
    total: {
      type: Number,
      required: true,
      default: 0
    },
    byService: [{
      serviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service'
      },
      serviceName: String,
      amount: Number,
      count: Number,
      percentage: Number
    }],
    byStaff: [{
      staffId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      staffName: String,
      amount: Number,
      count: Number,
      commission: Number
    }],
    byPaymentMethod: [{
      method: {
        type: String,
        enum: ['cash', 'card', 'online', 'bank-transfer']
      },
      amount: Number,
      count: Number,
      percentage: Number
    }],
    byTimeOfDay: [{
      hour: Number,
      amount: Number,
      count: Number
    }],
    byDayOfWeek: [{
      day: {
        type: String,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      },
      amount: Number,
      count: Number
    }],
    recurring: {
      amount: Number,
      percentage: Number
    },
    newCustomers: {
      amount: Number,
      count: Number,
      percentage: Number
    },
    returningCustomers: {
      amount: Number,
      count: Number,
      percentage: Number
    }
  },
  
  // Expenses and Costs
  expenses: {
    total: {
      type: Number,
      default: 0
    },
    categories: [{
      category: {
        type: String,
        enum: ['staff-salaries', 'inventory', 'rent', 'utilities', 'marketing', 'equipment', 'maintenance', 'insurance', 'taxes', 'other']
      },
      amount: Number,
      percentage: Number,
      description: String
    }],
    staffCosts: {
      salaries: Number,
      commissions: Number,
      benefits: Number,
      training: Number,
      total: Number
    },
    inventoryCosts: {
      purchases: Number,
      waste: Number,
      expired: Number,
      total: Number
    },
    operationalCosts: {
      rent: Number,
      utilities: Number,
      maintenance: Number,
      insurance: Number,
      total: Number
    },
    marketingCosts: {
      advertising: Number,
      promotions: Number,
      socialMedia: Number,
      total: Number
    }
  },
  
  // Profit Analysis
  profit: {
    gross: {
      amount: Number,
      margin: Number
    },
    net: {
      amount: Number,
      margin: Number
    },
    ebitda: Number,
    beforeTax: Number,
    afterTax: Number
  },
  
  // Customer Analytics
  customers: {
    total: {
      count: Number,
      new: Number,
      returning: Number,
      lost: Number
    },
    averageOrderValue: Number,
    customerLifetimeValue: Number,
    retentionRate: Number,
    churnRate: Number,
    acquisitionCost: Number,
    satisfactionScore: Number,
    npsScore: Number,
    segments: [{
      segment: String,
      count: Number,
      revenue: Number,
      percentage: Number
    }]
  },
  
  // Appointment Analytics
  appointments: {
    total: {
      count: Number,
      completed: Number,
      cancelled: Number,
      noShow: Number
    },
    completionRate: Number,
    cancellationRate: Number,
    noShowRate: Number,
    averageDuration: Number,
    utilizationRate: Number,
    peakHours: [{
      hour: Number,
      count: Number
    }],
    byService: [{
      serviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service'
      },
      serviceName: String,
      count: Number,
      revenue: Number
    }]
  },
  
  // Staff Performance
  staff: {
    totalStaff: Number,
    activeStaff: Number,
    performance: [{
      staffId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      staffName: String,
      appointmentsCompleted: Number,
      revenue: Number,
      commission: Number,
      utilizationRate: Number,
      customerRating: Number,
      efficiency: Number
    }],
    averageUtilization: Number,
    totalCommissions: Number,
    productivityScore: Number
  },
  
  // Inventory Impact
  inventory: {
    totalValue: Number,
    turnoverRate: Number,
    wastePercentage: Number,
    topConsumables: [{
      itemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Inventory'
      },
      itemName: String,
      consumed: Number,
      cost: Number
    }],
    lowStockItems: Number,
    expiringItems: Number,
    reorderAlerts: Number
  },
  
  // Marketing ROI
  marketing: {
    totalSpend: Number,
    channels: [{
      channel: String,
      spend: Number,
      leads: Number,
      conversions: Number,
      revenue: Number,
      roi: Number
    }],
    campaignPerformance: [{
      campaignName: String,
      spend: Number,
      impressions: Number,
      clicks: Number,
      conversions: Number,
      revenue: Number,
      roi: Number
    }],
    overallROI: Number,
    costPerAcquisition: Number,
    lifetimeValueToCAC: Number
  },
  
  // Operational Metrics
  operations: {
    capacity: {
      total: Number,
      utilized: Number,
      utilizationRate: Number
    },
    efficiency: {
      appointmentsPerHour: Number,
      revenuePerHour: Number,
      costPerAppointment: Number
    },
    quality: {
      averageRating: Number,
      complaintRate: Number,
      resolutionTime: Number,
      repeatCustomerRate: Number
    },
    waitTimes: {
      average: Number,
      maximum: Number,
      onTimePercentage: Number
    }
  },
  
  // Comparative Analysis
  comparison: {
    previousPeriod: {
      revenue: {
        amount: Number,
        change: Number,
        changePercentage: Number
      },
      profit: {
        amount: Number,
        change: Number,
        changePercentage: Number
      },
      customers: {
        count: Number,
        change: Number,
        changePercentage: Number
      },
      appointments: {
        count: Number,
        change: Number,
        changePercentage: Number
      }
    },
    yearOverYear: {
      revenue: {
        amount: Number,
        change: Number,
        changePercentage: Number
      },
      profit: {
        amount: Number,
        change: Number,
        changePercentage: Number
      }
    },
    industryBenchmarks: {
      revenuePerCustomer: Number,
      profitMargin: Number,
      utilizationRate: Number,
      customerRetention: Number
    }
  },
  
  // Forecasting and Predictions
  forecasts: {
    nextPeriod: {
      revenue: Number,
      profit: Number,
      customers: Number,
      appointments: Number,
      confidence: Number
    },
    trends: [{
      metric: String,
      direction: {
        type: String,
        enum: ['increasing', 'decreasing', 'stable', 'volatile']
      },
      strength: Number,
      confidence: Number
    }],
    seasonality: [{
      period: String,
      factor: Number,
      confidence: Number
    }]
  },
  
  // Key Performance Indicators
  kpis: [{
    name: String,
    value: Number,
    target: Number,
    unit: String,
    status: {
      type: String,
      enum: ['excellent', 'good', 'warning', 'critical']
    },
    trend: {
      type: String,
      enum: ['up', 'down', 'stable']
    },
    changeFromPrevious: Number
  }],
  
  // Report Metadata
  metadata: {
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    generatedAt: {
      type: Date,
      default: Date.now
    },
    dataSource: [String],
    calculationMethod: String,
    accuracy: Number,
    completeness: Number,
    lastUpdated: Date,
    version: {
      type: String,
      default: '1.0'
    },
    tags: [String],
    notes: String
  },
  
  // Access Control
  access: {
    visibility: {
      type: String,
      enum: ['public', 'internal', 'restricted', 'confidential'],
      default: 'internal'
    },
    authorizedRoles: [{
      type: String,
      enum: ['admin', 'manager', 'owner', 'accountant', 'analyst']
    }],
    authorizedUsers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    expiresAt: Date
  },
  
  // Export and Sharing
  exports: [{
    format: {
      type: String,
      enum: ['pdf', 'excel', 'csv', 'json']
    },
    exportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    exportedAt: Date,
    downloadCount: {
      type: Number,
      default: 0
    }
  }],
  
  // Status and Lifecycle
  status: {
    type: String,
    enum: ['draft', 'processing', 'completed', 'error', 'archived'],
    default: 'draft'
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  archivedAt: Date
}, {
  timestamps: true,
  collection: 'financial_reports'
});

// Indexes for performance
financialReportSchema.index({ reportType: 1, 'period.startDate': -1 });
financialReportSchema.index({ 'metadata.generatedBy': 1 });
financialReportSchema.index({ status: 1 });
financialReportSchema.index({ 'period.startDate': 1, 'period.endDate': 1 });
financialReportSchema.index({ reportId: 1 });
financialReportSchema.index({ 'access.visibility': 1 });
financialReportSchema.index({ isArchived: 1 });

// Virtual for report duration
financialReportSchema.virtual('duration').get(function() {
  return Math.ceil((this.period.endDate - this.period.startDate) / (1000 * 60 * 60 * 24));
});

// Virtual for profit margin
financialReportSchema.virtual('profitMargin').get(function() {
  if (this.revenue.total === 0) return 0;
  return (this.profit.net.amount / this.revenue.total) * 100;
});

// Static methods
financialReportSchema.statics.getLatestReport = function(reportType) {
  return this.findOne({ reportType, status: 'completed' })
    .sort({ 'period.endDate': -1 });
};

financialReportSchema.statics.getReportsInRange = function(startDate, endDate) {
  return this.find({
    'period.startDate': { $gte: startDate },
    'period.endDate': { $lte: endDate },
    status: 'completed'
  }).sort({ 'period.startDate': -1 });
};

financialReportSchema.statics.getKPITrends = function(kpiName, periods = 12) {
  return this.aggregate([
    {
      $match: {
        status: 'completed',
        'kpis.name': kpiName
      }
    },
    {
      $unwind: '$kpis'
    },
    {
      $match: {
        'kpis.name': kpiName
      }
    },
    {
      $sort: { 'period.startDate': -1 }
    },
    {
      $limit: periods
    },
    {
      $project: {
        period: '$period.startDate',
        value: '$kpis.value',
        target: '$kpis.target',
        status: '$kpis.status'
      }
    }
  ]);
};

financialReportSchema.statics.getRevenueAnalysis = function(months = 12) {
  return this.aggregate([
    {
      $match: {
        reportType: 'monthly',
        status: 'completed',
        'period.startDate': {
          $gte: new Date(new Date().setMonth(new Date().getMonth() - months))
        }
      }
    },
    {
      $sort: { 'period.startDate': 1 }
    },
    {
      $project: {
        month: {
          $dateToString: {
            format: '%Y-%m',
            date: '$period.startDate'
          }
        },
        revenue: '$revenue.total',
        profit: '$profit.net.amount',
        customers: '$customers.total.count',
        appointments: '$appointments.total.count'
      }
    }
  ]);
};

// Instance methods
financialReportSchema.methods.calculateProfitMargins = function() {
  if (this.revenue.total > 0) {
    this.profit.gross.margin = (this.profit.gross.amount / this.revenue.total) * 100;
    this.profit.net.margin = (this.profit.net.amount / this.revenue.total) * 100;
  }
};

financialReportSchema.methods.addKPI = function(name, value, target, unit = '') {
  const existingKPI = this.kpis.find(kpi => kpi.name === name);
  
  if (existingKPI) {
    existingKPI.value = value;
    existingKPI.target = target;
    existingKPI.unit = unit;
  } else {
    this.kpis.push({
      name,
      value,
      target,
      unit,
      status: this.calculateKPIStatus(value, target),
      trend: 'stable',
      changeFromPrevious: 0
    });
  }
};

financialReportSchema.methods.calculateKPIStatus = function(value, target) {
  const ratio = value / target;
  if (ratio >= 1.1) return 'excellent';
  if (ratio >= 0.9) return 'good';
  if (ratio >= 0.7) return 'warning';
  return 'critical';
};

financialReportSchema.methods.exportToFormat = function(format, userId) {
  this.exports.push({
    format,
    exportedBy: userId,
    exportedAt: new Date(),
    downloadCount: 0
  });
  return this.save();
};

financialReportSchema.methods.archive = function() {
  this.isArchived = true;
  this.archivedAt = new Date();
  this.status = 'archived';
  return this.save();
};

module.exports = mongoose.model('FinancialReport', financialReportSchema);