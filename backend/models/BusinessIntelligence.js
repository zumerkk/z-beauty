const mongoose = require('mongoose');

// Advanced business intelligence and decision support system for enterprise-level analytics
const businessIntelligenceSchema = new mongoose.Schema({
  // BI Report Identification
  biId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    maxlength: [200, 'BI report name cannot exceed 200 characters']
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  
  // Report Classification
  classification: {
    type: {
      type: String,
      required: true,
      enum: [
        'executive-dashboard',
        'operational-report',
        'financial-analysis',
        'customer-intelligence',
        'market-analysis',
        'performance-scorecard',
        'predictive-analytics',
        'risk-assessment',
        'compliance-report',
        'strategic-planning'
      ]
    },
    category: {
      type: String,
      required: true,
      enum: ['strategic', 'tactical', 'operational', 'analytical']
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    confidentiality: {
      type: String,
      enum: ['public', 'internal', 'confidential', 'restricted'],
      default: 'internal'
    }
  },
  
  // Time Scope and Context
  timeScope: {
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
      }
    },
    granularity: {
      type: String,
      enum: ['real-time', 'hourly', 'daily', 'weekly', 'monthly', 'quarterly', 'yearly'],
      default: 'daily'
    },
    comparison: {
      enabled: Boolean,
      periods: [{
        name: String,
        startDate: Date,
        endDate: Date,
        type: {
          type: String,
          enum: ['previous-period', 'year-over-year', 'custom']
        }
      }]
    }
  },
  
  // Executive Summary
  executiveSummary: {
    keyFindings: [{
      finding: String,
      impact: {
        type: String,
        enum: ['positive', 'negative', 'neutral']
      },
      significance: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      },
      confidence: {
        type: Number,
        min: 0,
        max: 100
      }
    }],
    recommendations: [{
      recommendation: String,
      priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent']
      },
      expectedImpact: String,
      timeline: String,
      resources: String,
      owner: String
    }],
    riskFactors: [{
      risk: String,
      probability: {
        type: String,
        enum: ['low', 'medium', 'high']
      },
      impact: {
        type: String,
        enum: ['low', 'medium', 'high']
      },
      mitigation: String
    }],
    opportunities: [{
      opportunity: String,
      potential: String,
      requirements: String,
      timeline: String
    }]
  },
  
  // Financial Intelligence
  financialIntelligence: {
    revenue: {
      current: {
        total: Number,
        growth: Number,
        trend: {
          type: String,
          enum: ['increasing', 'stable', 'decreasing']
        }
      },
      forecast: {
        nextMonth: Number,
        nextQuarter: Number,
        nextYear: Number,
        confidence: Number
      },
      breakdown: {
        byService: [{
          serviceId: mongoose.Schema.Types.ObjectId,
          serviceName: String,
          revenue: Number,
          percentage: Number,
          growth: Number,
          trend: String
        }],
        byChannel: [{
          channel: String,
          revenue: Number,
          percentage: Number,
          growth: Number
        }],
        byCustomerSegment: [{
          segment: String,
          revenue: Number,
          percentage: Number,
          growth: Number
        }],
        byTimeOfDay: [{
          hour: Number,
          revenue: Number,
          appointments: Number
        }],
        byDayOfWeek: [{
          day: String,
          revenue: Number,
          appointments: Number
        }]
      },
      seasonality: {
        patterns: [{
          period: String,
          factor: Number,
          confidence: Number
        }],
        peakMonths: [String],
        lowMonths: [String]
      }
    },
    profitability: {
      margins: {
        gross: Number,
        net: Number,
        ebitda: Number,
        trend: String
      },
      costAnalysis: {
        fixed: Number,
        variable: Number,
        breakdown: [{
          category: String,
          amount: Number,
          percentage: Number,
          trend: String
        }]
      },
      efficiency: {
        revenuePerEmployee: Number,
        revenuePerHour: Number,
        costPerAppointment: Number,
        utilizationRate: Number
      }
    },
    cashFlow: {
      operating: Number,
      investing: Number,
      financing: Number,
      net: Number,
      forecast: [{
        period: String,
        projected: Number,
        confidence: Number
      }]
    },
    kpis: {
      arpu: Number, // Average Revenue Per User
      ltv: Number,  // Lifetime Value
      cac: Number,  // Customer Acquisition Cost
      paybackPeriod: Number,
      churnRate: Number,
      retentionRate: Number
    }
  },
  
  // Customer Intelligence
  customerIntelligence: {
    demographics: {
      totalCustomers: Number,
      newCustomers: Number,
      activeCustomers: Number,
      churnedCustomers: Number,
      segments: [{
        name: String,
        count: Number,
        percentage: Number,
        value: Number,
        characteristics: mongoose.Schema.Types.Mixed
      }],
      geographic: [{
        location: String,
        count: Number,
        revenue: Number,
        growth: Number
      }],
      ageGroups: [{
        range: String,
        count: Number,
        percentage: Number,
        avgSpend: Number
      }]
    },
    behavior: {
      visitFrequency: {
        average: Number,
        distribution: [{
          frequency: String,
          count: Number,
          percentage: Number
        }]
      },
      servicePreferences: [{
        serviceId: mongoose.Schema.Types.ObjectId,
        serviceName: String,
        popularity: Number,
        revenue: Number,
        growth: Number
      }],
      bookingPatterns: {
        advanceBooking: {
          average: Number,
          distribution: mongoose.Schema.Types.Mixed
        },
        preferredTimes: [{
          timeSlot: String,
          popularity: Number
        }],
        cancellationRate: Number,
        noShowRate: Number
      },
      paymentBehavior: {
        methods: [{
          method: String,
          usage: Number,
          percentage: Number
        }],
        averageTicket: Number,
        tipBehavior: {
          frequency: Number,
          averageAmount: Number
        }
      }
    },
    satisfaction: {
      overall: {
        score: Number,
        trend: String,
        distribution: mongoose.Schema.Types.Mixed
      },
      nps: {
        score: Number,
        promoters: Number,
        passives: Number,
        detractors: Number,
        trend: String
      },
      feedback: {
        totalReviews: Number,
        averageRating: Number,
        sentiment: {
          positive: Number,
          neutral: Number,
          negative: Number
        },
        topics: [{
          topic: String,
          mentions: Number,
          sentiment: Number
        }]
      }
    },
    lifecycle: {
      acquisition: {
        channels: [{
          channel: String,
          count: Number,
          cost: Number,
          quality: Number
        }],
        cost: Number,
        trend: String
      },
      retention: {
        rates: [{
          period: String,
          rate: Number
        }],
        cohortAnalysis: [{
          cohort: String,
          periods: [{
            period: Number,
            retained: Number,
            rate: Number
          }]
        }]
      },
      value: {
        ltv: Number,
        distribution: [{
          range: String,
          count: Number,
          percentage: Number
        }]
      }
    }
  },
  
  // Operational Intelligence
  operationalIntelligence: {
    capacity: {
      utilization: {
        overall: Number,
        byStaff: [{
          staffId: mongoose.Schema.Types.ObjectId,
          staffName: String,
          utilization: Number,
          efficiency: Number
        }],
        byService: [{
          serviceId: mongoose.Schema.Types.ObjectId,
          serviceName: String,
          utilization: Number,
          demand: Number
        }],
        byTimeSlot: [{
          timeSlot: String,
          utilization: Number,
          demand: Number
        }]
      },
      bottlenecks: [{
        area: String,
        severity: String,
        impact: String,
        recommendation: String
      }],
      optimization: {
        opportunities: [String],
        potentialGains: Number,
        implementation: String
      }
    },
    quality: {
      serviceQuality: {
        overall: Number,
        byService: [{
          serviceId: mongoose.Schema.Types.ObjectId,
          serviceName: String,
          quality: Number,
          consistency: Number
        }],
        byStaff: [{
          staffId: mongoose.Schema.Types.ObjectId,
          staffName: String,
          quality: Number,
          consistency: Number
        }]
      },
      issues: [{
        type: String,
        frequency: Number,
        impact: String,
        resolution: String
      }],
      improvements: [{
        area: String,
        improvement: Number,
        timeline: String
      }]
    },
    efficiency: {
      processEfficiency: [{
        process: String,
        efficiency: Number,
        benchmark: Number,
        gap: Number
      }],
      resourceUtilization: [{
        resource: String,
        utilization: Number,
        optimization: String
      }],
      waste: [{
        type: String,
        amount: Number,
        cost: Number,
        reduction: String
      }]
    }
  },
  
  // Market Intelligence
  marketIntelligence: {
    competition: {
      analysis: [{
        competitor: String,
        marketShare: Number,
        strengths: [String],
        weaknesses: [String],
        threats: [String],
        opportunities: [String]
      }],
      positioning: {
        current: String,
        desired: String,
        gap: String,
        strategy: String
      }
    },
    trends: {
      industry: [{
        trend: String,
        impact: String,
        timeline: String,
        preparation: String
      }],
      consumer: [{
        trend: String,
        relevance: String,
        opportunity: String
      }],
      technology: [{
        technology: String,
        adoption: String,
        impact: String,
        timeline: String
      }]
    },
    opportunities: {
      market: [{
        opportunity: String,
        size: Number,
        requirements: String,
        timeline: String
      }],
      product: [{
        opportunity: String,
        demand: String,
        feasibility: String
      }],
      geographic: [{
        location: String,
        potential: Number,
        requirements: String
      }]
    }
  },
  
  // Predictive Analytics
  predictiveAnalytics: {
    forecasts: {
      revenue: [{
        period: String,
        predicted: Number,
        confidence: Number,
        factors: [String]
      }],
      demand: [{
        serviceId: mongoose.Schema.Types.ObjectId,
        serviceName: String,
        predicted: Number,
        confidence: Number,
        seasonality: Number
      }],
      capacity: [{
        period: String,
        required: Number,
        available: Number,
        gap: Number
      }]
    },
    models: [{
      name: String,
      type: {
        type: String,
        enum: ['regression', 'classification', 'clustering', 'time-series', 'neural-network']
      },
      accuracy: Number,
      features: [String],
      lastTrained: Date,
      performance: mongoose.Schema.Types.Mixed
    }],
    scenarios: [{
      name: String,
      description: String,
      probability: Number,
      impact: String,
      preparation: String,
      indicators: [String]
    }]
  },
  
  // Risk Assessment
  riskAssessment: {
    financial: [{
      risk: String,
      probability: String,
      impact: String,
      severity: String,
      mitigation: String,
      owner: String
    }],
    operational: [{
      risk: String,
      probability: String,
      impact: String,
      severity: String,
      mitigation: String,
      owner: String
    }],
    strategic: [{
      risk: String,
      probability: String,
      impact: String,
      severity: String,
      mitigation: String,
      owner: String
    }],
    compliance: [{
      requirement: String,
      status: String,
      risk: String,
      action: String,
      deadline: Date
    }],
    overall: {
      score: Number,
      level: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      },
      trend: String
    }
  },
  
  // Performance Scorecards
  scorecards: {
    financial: [{
      metric: String,
      current: Number,
      target: Number,
      benchmark: Number,
      performance: String,
      trend: String,
      weight: Number
    }],
    operational: [{
      metric: String,
      current: Number,
      target: Number,
      benchmark: Number,
      performance: String,
      trend: String,
      weight: Number
    }],
    customer: [{
      metric: String,
      current: Number,
      target: Number,
      benchmark: Number,
      performance: String,
      trend: String,
      weight: Number
    }],
    learning: [{
      metric: String,
      current: Number,
      target: Number,
      benchmark: Number,
      performance: String,
      trend: String,
      weight: Number
    }],
    overall: {
      score: Number,
      grade: String,
      trend: String
    }
  },
  
  // Strategic Insights
  strategicInsights: {
    swot: {
      strengths: [{
        strength: String,
        impact: String,
        leverage: String
      }],
      weaknesses: [{
        weakness: String,
        impact: String,
        improvement: String
      }],
      opportunities: [{
        opportunity: String,
        potential: String,
        requirements: String
      }],
      threats: [{
        threat: String,
        impact: String,
        mitigation: String
      }]
    },
    goals: [{
      goal: String,
      current: Number,
      target: Number,
      deadline: Date,
      progress: Number,
      status: String,
      actions: [String]
    }],
    initiatives: [{
      initiative: String,
      objective: String,
      timeline: String,
      resources: String,
      owner: String,
      status: String,
      roi: Number
    }]
  },
  
  // Data Quality and Validation
  dataQuality: {
    sources: [{
      source: String,
      quality: Number,
      completeness: Number,
      accuracy: Number,
      timeliness: Number,
      issues: [String]
    }],
    overall: {
      score: Number,
      completeness: Number,
      accuracy: Number,
      consistency: Number,
      timeliness: Number
    },
    validation: {
      rules: [{
        rule: String,
        passed: Boolean,
        details: String
      }],
      errors: [{
        type: String,
        description: String,
        severity: String,
        count: Number
      }]
    }
  },
  
  // Visualizations and Dashboards
  visualizations: [{
    id: String,
    type: {
      type: String,
      enum: ['chart', 'table', 'gauge', 'map', 'scorecard', 'kpi']
    },
    title: String,
    description: String,
    data: mongoose.Schema.Types.Mixed,
    config: mongoose.Schema.Types.Mixed,
    layout: {
      x: Number,
      y: Number,
      width: Number,
      height: Number
    },
    interactivity: {
      drillDown: Boolean,
      filters: [String],
      actions: [String]
    }
  }],
  
  // Alerts and Notifications
  alerts: [{
    id: String,
    type: {
      type: String,
      enum: ['threshold', 'anomaly', 'trend', 'forecast']
    },
    severity: {
      type: String,
      enum: ['info', 'warning', 'critical']
    },
    message: String,
    metric: String,
    value: Number,
    threshold: Number,
    timestamp: Date,
    acknowledged: Boolean,
    acknowledgedBy: mongoose.Schema.Types.ObjectId,
    acknowledgedAt: Date
  }],
  
  // Export and Sharing
  sharing: {
    access: [{
      userId: mongoose.Schema.Types.ObjectId,
      role: {
        type: String,
        enum: ['viewer', 'analyst', 'admin']
      },
      permissions: [String],
      grantedAt: Date
    }],
    distribution: {
      schedule: {
        enabled: Boolean,
        frequency: String,
        recipients: [String],
        format: String,
        nextSend: Date
      },
      exports: [{
        format: String,
        url: String,
        generatedAt: Date,
        expiresAt: Date,
        downloadCount: Number
      }]
    }
  },
  
  // Metadata and Lifecycle
  metadata: {
    version: {
      type: String,
      default: '1.0.0'
    },
    tags: [String],
    category: String,
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    team: [{
      userId: mongoose.Schema.Types.ObjectId,
      role: String
    }],
    dependencies: [String],
    refreshFrequency: {
      type: String,
      enum: ['real-time', 'hourly', 'daily', 'weekly', 'monthly'],
      default: 'daily'
    },
    lastRefresh: Date,
    nextRefresh: Date,
    processingTime: Number, // milliseconds
    dataSize: Number // bytes
  },
  
  // Lifecycle Management
  lifecycle: {
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: Date,
    publishedAt: Date,
    lastAccessedAt: Date,
    accessCount: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived', 'deprecated'],
      default: 'draft'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    retentionPeriod: {
      type: Number,
      default: 365 // days
    },
    archivedAt: Date,
    archivedReason: String
  }
}, {
  timestamps: true,
  collection: 'business_intelligence'
});

// Indexes for performance
businessIntelligenceSchema.index({ biId: 1 }, { unique: true });
businessIntelligenceSchema.index({ 'classification.type': 1, 'classification.category': 1 });
businessIntelligenceSchema.index({ 'timeScope.period.startDate': -1 });
businessIntelligenceSchema.index({ 'metadata.owner': 1 });
businessIntelligenceSchema.index({ 'lifecycle.status': 1, 'lifecycle.isActive': 1 });
businessIntelligenceSchema.index({ 'metadata.tags': 1 });
businessIntelligenceSchema.index({ 'classification.priority': 1 });
businessIntelligenceSchema.index({ 'metadata.nextRefresh': 1 });

// Virtual for overall health score
businessIntelligenceSchema.virtual('healthScore').get(function() {
  const weights = {
    financial: 0.3,
    operational: 0.25,
    customer: 0.25,
    risk: 0.2
  };
  
  const scores = {
    financial: this.scorecards.financial.reduce((sum, metric) => sum + (metric.current / metric.target * 100), 0) / this.scorecards.financial.length || 0,
    operational: this.scorecards.operational.reduce((sum, metric) => sum + (metric.current / metric.target * 100), 0) / this.scorecards.operational.length || 0,
    customer: this.scorecards.customer.reduce((sum, metric) => sum + (metric.current / metric.target * 100), 0) / this.scorecards.customer.length || 0,
    risk: Math.max(0, 100 - (this.riskAssessment.overall.score || 0))
  };
  
  return Object.keys(weights).reduce((total, key) => {
    return total + (scores[key] * weights[key]);
  }, 0);
});

// Virtual for data freshness
businessIntelligenceSchema.virtual('dataFreshness').get(function() {
  if (!this.metadata.lastRefresh) return 'never';
  
  const now = new Date();
  const lastRefresh = new Date(this.metadata.lastRefresh);
  const diffHours = Math.floor((now - lastRefresh) / (1000 * 60 * 60));
  
  if (diffHours < 1) return 'fresh';
  if (diffHours < 6) return 'recent';
  if (diffHours < 24) return 'stale';
  return 'outdated';
});

// Static methods
businessIntelligenceSchema.statics.findByOwner = function(userId, options = {}) {
  const query = {
    $or: [
      { 'metadata.owner': userId },
      { 'metadata.team.userId': userId },
      { 'sharing.access.userId': userId }
    ],
    'lifecycle.isActive': true
  };
  
  if (options.type) query['classification.type'] = options.type;
  if (options.category) query['classification.category'] = options.category;
  
  return this.find(query)
    .sort({ 'lifecycle.updatedAt': -1 })
    .limit(options.limit || 50);
};

businessIntelligenceSchema.statics.findDueForRefresh = function() {
  return this.find({
    'metadata.nextRefresh': { $lte: new Date() },
    'lifecycle.status': 'published',
    'lifecycle.isActive': true
  });
};

businessIntelligenceSchema.statics.getExecutiveSummary = function(timeframe = 'monthly') {
  const startDate = new Date();
  if (timeframe === 'weekly') {
    startDate.setDate(startDate.getDate() - 7);
  } else if (timeframe === 'monthly') {
    startDate.setMonth(startDate.getMonth() - 1);
  } else if (timeframe === 'quarterly') {
    startDate.setMonth(startDate.getMonth() - 3);
  }
  
  return this.aggregate([
    {
      $match: {
        'timeScope.period.startDate': { $gte: startDate },
        'lifecycle.status': 'published',
        'classification.type': 'executive-dashboard'
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$financialIntelligence.revenue.current.total' },
        avgCustomerSatisfaction: { $avg: '$customerIntelligence.satisfaction.overall.score' },
        avgUtilization: { $avg: '$operationalIntelligence.capacity.utilization.overall' },
        riskLevel: { $avg: '$riskAssessment.overall.score' },
        reportCount: { $sum: 1 }
      }
    }
  ]);
};

// Instance methods
businessIntelligenceSchema.methods.generateInsights = async function() {
  // This would contain AI/ML logic to generate insights
  // Placeholder for actual implementation
  
  this.metadata.lastRefresh = new Date();
  this.metadata.nextRefresh = this.calculateNextRefresh();
  
  return this.save();
};

businessIntelligenceSchema.methods.calculateNextRefresh = function() {
  const now = new Date();
  const frequency = this.metadata.refreshFrequency;
  
  switch (frequency) {
    case 'hourly':
      return new Date(now.getTime() + 60 * 60 * 1000);
    case 'daily':
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    case 'weekly':
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    case 'monthly':
      return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    default:
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
  }
};

businessIntelligenceSchema.methods.addAlert = function(alertData) {
  this.alerts.push({
    id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    ...alertData,
    timestamp: new Date(),
    acknowledged: false
  });
  return this.save();
};

businessIntelligenceSchema.methods.acknowledgeAlert = function(alertId, userId) {
  const alert = this.alerts.find(a => a.id === alertId);
  if (alert) {
    alert.acknowledged = true;
    alert.acknowledgedBy = userId;
    alert.acknowledgedAt = new Date();
  }
  return this.save();
};

businessIntelligenceSchema.methods.addVisualization = function(vizData) {
  this.visualizations.push({
    id: `viz_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    ...vizData
  });
  return this.save();
};

businessIntelligenceSchema.methods.updateAccess = function() {
  this.lifecycle.lastAccessedAt = new Date();
  this.lifecycle.accessCount += 1;
  return this.save();
};

businessIntelligenceSchema.methods.publish = function() {
  this.lifecycle.status = 'published';
  this.lifecycle.publishedAt = new Date();
  return this.save();
};

businessIntelligenceSchema.methods.archive = function(reason) {
  this.lifecycle.status = 'archived';
  this.lifecycle.isActive = false;
  this.lifecycle.archivedAt = new Date();
  this.lifecycle.archivedReason = reason;
  return this.save();
};

// Pre-save middleware
businessIntelligenceSchema.pre('save', function(next) {
  this.lifecycle.updatedAt = new Date();
  
  // Auto-generate BI ID if not present
  if (!this.biId) {
    this.biId = `bi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Set next refresh time if not set
  if (!this.metadata.nextRefresh) {
    this.metadata.nextRefresh = this.calculateNextRefresh();
  }
  
  next();
});

module.exports = mongoose.model('BusinessIntelligence', businessIntelligenceSchema);