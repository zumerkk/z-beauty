const mongoose = require('mongoose');

// Advanced customer segmentation and CRM system for enterprise-level customer management
const customerSegmentationSchema = new mongoose.Schema({
  // Segment Identification
  segmentId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    maxlength: [100, 'Segment name cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  
  // Segment Type and Category
  type: {
    type: String,
    required: true,
    enum: [
      'demographic',
      'behavioral',
      'psychographic',
      'geographic',
      'value-based',
      'lifecycle',
      'engagement',
      'custom'
    ]
  },
  category: {
    type: String,
    required: true,
    enum: [
      'high-value',
      'loyal',
      'at-risk',
      'new',
      'dormant',
      'frequent',
      'occasional',
      'premium',
      'budget',
      'seasonal',
      'referral',
      'complaint',
      'vip'
    ]
  },
  
  // Segmentation Criteria
  criteria: {
    demographic: {
      ageRange: {
        min: Number,
        max: Number
      },
      gender: [{
        type: String,
        enum: ['male', 'female', 'other', 'prefer-not-to-say']
      }],
      location: {
        cities: [String],
        districts: [String],
        radius: Number, // km from salon
        coordinates: {
          latitude: Number,
          longitude: Number
        }
      },
      occupation: [String],
      income: {
        min: Number,
        max: Number,
        currency: {
          type: String,
          default: 'TRY'
        }
      },
      education: [{
        type: String,
        enum: ['high-school', 'bachelor', 'master', 'phd', 'other']
      }],
      maritalStatus: [{
        type: String,
        enum: ['single', 'married', 'divorced', 'widowed', 'other']
      }]
    },
    
    behavioral: {
      visitFrequency: {
        min: Number, // visits per month
        max: Number
      },
      averageSpend: {
        min: Number,
        max: Number,
        period: {
          type: String,
          enum: ['visit', 'month', 'quarter', 'year'],
          default: 'visit'
        }
      },
      servicePreferences: [{
        serviceId: mongoose.Schema.Types.ObjectId,
        serviceName: String,
        frequency: Number,
        importance: {
          type: String,
          enum: ['low', 'medium', 'high']
        }
      }],
      staffPreferences: [{
        staffId: mongoose.Schema.Types.ObjectId,
        staffName: String,
        loyaltyScore: Number
      }],
      bookingBehavior: {
        advanceBooking: {
          min: Number, // days in advance
          max: Number
        },
        preferredTimes: [{
          dayOfWeek: {
            type: String,
            enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
          },
          timeSlots: [String] // e.g., ['09:00-12:00', '14:00-17:00']
        }],
        cancellationRate: {
          min: Number,
          max: Number
        },
        noShowRate: {
          min: Number,
          max: Number
        },
        rescheduleRate: {
          min: Number,
          max: Number
        }
      },
      paymentBehavior: {
        preferredMethods: [{
          type: String,
          enum: ['cash', 'card', 'bank-transfer', 'mobile-payment', 'installment']
        }],
        paymentTiming: {
          type: String,
          enum: ['advance', 'on-service', 'after-service']
        },
        tipBehavior: {
          frequency: Number, // percentage of visits
          averageAmount: Number,
          averagePercentage: Number
        }
      },
      seasonality: {
        peakMonths: [{
          type: String,
          enum: ['january', 'february', 'march', 'april', 'may', 'june',
                 'july', 'august', 'september', 'october', 'november', 'december']
        }],
        lowMonths: [{
          type: String,
          enum: ['january', 'february', 'march', 'april', 'may', 'june',
                 'july', 'august', 'september', 'october', 'november', 'december']
        }],
        specialOccasions: [{
          occasion: String,
          frequency: Number
        }]
      }
    },
    
    psychographic: {
      lifestyle: [{
        type: String,
        enum: ['luxury', 'budget-conscious', 'health-focused', 'trend-follower',
               'traditional', 'experimental', 'time-conscious', 'quality-focused']
      }],
      values: [{
        type: String,
        enum: ['sustainability', 'quality', 'convenience', 'price', 'innovation',
               'tradition', 'exclusivity', 'community', 'wellness']
      }],
      interests: [String],
      personalityTraits: [{
        trait: String,
        score: {
          type: Number,
          min: 1,
          max: 10
        }
      }],
      motivations: [{
        type: String,
        enum: ['self-care', 'special-event', 'maintenance', 'experimentation',
               'social', 'professional', 'confidence', 'relaxation']
      }]
    },
    
    engagement: {
      communicationPreferences: {
        channels: [{
          type: String,
          enum: ['email', 'sms', 'whatsapp', 'phone', 'in-app', 'social-media']
        }],
        frequency: {
          type: String,
          enum: ['daily', 'weekly', 'monthly', 'quarterly', 'as-needed', 'never']
        },
        contentTypes: [{
          type: String,
          enum: ['promotional', 'educational', 'appointment-reminders',
                 'birthday-wishes', 'seasonal-offers', 'new-services']
        }]
      },
      socialMedia: {
        platforms: [String],
        engagement: {
          type: String,
          enum: ['high', 'medium', 'low', 'none']
        },
        influence: {
          type: String,
          enum: ['influencer', 'advocate', 'follower', 'passive']
        }
      },
      reviewBehavior: {
        frequency: Number, // percentage of visits reviewed
        averageRating: Number,
        responseToRequests: {
          type: String,
          enum: ['always', 'often', 'sometimes', 'rarely', 'never']
        }
      },
      referralBehavior: {
        frequency: Number, // referrals per year
        successRate: Number, // percentage of referrals that convert
        incentiveResponsive: Boolean
      }
    },
    
    valueMetrics: {
      lifetimeValue: {
        min: Number,
        max: Number,
        projected: Number
      },
      averageOrderValue: {
        min: Number,
        max: Number
      },
      profitability: {
        min: Number,
        max: Number,
        margin: Number
      },
      acquisitionCost: {
        min: Number,
        max: Number
      },
      retentionRate: {
        min: Number,
        max: Number
      },
      churnRisk: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      }
    },
    
    lifecycle: {
      stage: [{
        type: String,
        enum: ['prospect', 'new', 'active', 'loyal', 'at-risk', 'dormant', 'churned', 'win-back']
      }],
      tenure: {
        min: Number, // months
        max: Number
      },
      lastVisit: {
        min: Number, // days ago
        max: Number
      },
      totalVisits: {
        min: Number,
        max: Number
      },
      registrationSource: [{
        type: String,
        enum: ['website', 'social-media', 'referral', 'walk-in', 'advertisement', 'event']
      }]
    },
    
    custom: {
      conditions: [{
        field: String,
        operator: {
          type: String,
          enum: ['equals', 'not-equals', 'greater-than', 'less-than',
                 'greater-equal', 'less-equal', 'contains', 'not-contains',
                 'in', 'not-in', 'exists', 'not-exists']
        },
        value: mongoose.Schema.Types.Mixed,
        logicalOperator: {
          type: String,
          enum: ['and', 'or'],
          default: 'and'
        }
      }]
    }
  },
  
  // Segment Statistics
  statistics: {
    customerCount: {
      type: Number,
      default: 0
    },
    totalRevenue: {
      type: Number,
      default: 0
    },
    averageRevenue: {
      type: Number,
      default: 0
    },
    averageLifetimeValue: {
      type: Number,
      default: 0
    },
    retentionRate: {
      type: Number,
      default: 0
    },
    churnRate: {
      type: Number,
      default: 0
    },
    acquisitionCost: {
      type: Number,
      default: 0
    },
    profitMargin: {
      type: Number,
      default: 0
    },
    engagementScore: {
      type: Number,
      default: 0
    },
    satisfactionScore: {
      type: Number,
      default: 0
    },
    growthRate: {
      type: Number,
      default: 0
    },
    marketShare: {
      type: Number,
      default: 0
    }
  },
  
  // Marketing Strategies
  marketingStrategies: {
    messaging: {
      primaryMessage: String,
      tone: {
        type: String,
        enum: ['professional', 'friendly', 'luxury', 'casual', 'urgent', 'caring']
      },
      keyBenefits: [String],
      painPoints: [String],
      callToAction: [String]
    },
    channels: [{
      channel: {
        type: String,
        enum: ['email', 'sms', 'whatsapp', 'social-media', 'direct-mail',
               'phone', 'in-app', 'website', 'print', 'radio', 'tv']
      },
      priority: {
        type: String,
        enum: ['primary', 'secondary', 'tertiary']
      },
      budget: Number,
      expectedROI: Number,
      performance: {
        reach: Number,
        engagement: Number,
        conversion: Number,
        cost: Number
      }
    }],
    campaigns: [{
      campaignId: String,
      name: String,
      type: {
        type: String,
        enum: ['acquisition', 'retention', 'reactivation', 'upsell', 'cross-sell']
      },
      status: {
        type: String,
        enum: ['planned', 'active', 'paused', 'completed', 'cancelled']
      },
      startDate: Date,
      endDate: Date,
      budget: Number,
      performance: {
        sent: Number,
        delivered: Number,
        opened: Number,
        clicked: Number,
        converted: Number,
        revenue: Number,
        roi: Number
      }
    }],
    offers: [{
      offerId: String,
      name: String,
      type: {
        type: String,
        enum: ['discount', 'free-service', 'upgrade', 'bundle', 'loyalty-points']
      },
      value: Number,
      conditions: String,
      validFrom: Date,
      validTo: Date,
      usage: {
        limit: Number,
        used: Number,
        conversionRate: Number
      }
    }]
  },
  
  // Personalization Rules
  personalization: {
    serviceRecommendations: [{
      serviceId: mongoose.Schema.Types.ObjectId,
      serviceName: String,
      priority: Number,
      reason: String,
      confidence: Number
    }],
    staffRecommendations: [{
      staffId: mongoose.Schema.Types.ObjectId,
      staffName: String,
      matchScore: Number,
      reason: String
    }],
    timeSlotPreferences: [{
      dayOfWeek: String,
      timeRange: String,
      preference: Number
    }],
    communicationRules: {
      frequency: String,
      channels: [String],
      contentTypes: [String],
      timing: {
        bestDays: [String],
        bestHours: [String],
        timezone: String
      }
    },
    pricingStrategy: {
      sensitivity: {
        type: String,
        enum: ['low', 'medium', 'high']
      },
      discountResponse: {
        type: String,
        enum: ['high', 'medium', 'low']
      },
      premiumWillingness: {
        type: String,
        enum: ['high', 'medium', 'low']
      }
    }
  },
  
  // Automation Rules
  automation: {
    triggers: [{
      event: {
        type: String,
        enum: ['appointment-booked', 'appointment-completed', 'payment-made',
               'birthday', 'anniversary', 'no-visit-period', 'review-left',
               'complaint-made', 'referral-made', 'milestone-reached']
      },
      conditions: mongoose.Schema.Types.Mixed,
      actions: [{
        type: {
          type: String,
          enum: ['send-email', 'send-sms', 'send-notification', 'apply-discount',
                 'schedule-follow-up', 'assign-staff', 'update-segment', 'create-task']
        },
        parameters: mongoose.Schema.Types.Mixed,
        delay: {
          amount: Number,
          unit: {
            type: String,
            enum: ['minutes', 'hours', 'days', 'weeks']
          }
        }
      }]
    }],
    workflows: [{
      workflowId: String,
      name: String,
      description: String,
      isActive: Boolean,
      steps: [{
        stepId: String,
        name: String,
        type: String,
        conditions: mongoose.Schema.Types.Mixed,
        actions: mongoose.Schema.Types.Mixed,
        nextStep: String
      }]
    }]
  },
  
  // Performance Tracking
  performance: {
    conversionRates: {
      emailToBooking: Number,
      smsToBooking: Number,
      callToBooking: Number,
      visitToRebooking: Number,
      offerToConversion: Number
    },
    engagementMetrics: {
      emailOpenRate: Number,
      emailClickRate: Number,
      smsResponseRate: Number,
      callAnswerRate: Number,
      socialMediaEngagement: Number
    },
    satisfactionMetrics: {
      averageRating: Number,
      npsScore: Number,
      complaintRate: Number,
      resolutionRate: Number,
      recommendationRate: Number
    },
    financialMetrics: {
      revenuePerCustomer: Number,
      profitPerCustomer: Number,
      acquisitionCost: Number,
      retentionCost: Number,
      lifetimeValue: Number,
      paybackPeriod: Number
    }
  },
  
  // Segment Management
  management: {
    isActive: {
      type: Boolean,
      default: true
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    team: [{
      userId: mongoose.Schema.Types.ObjectId,
      role: {
        type: String,
        enum: ['manager', 'analyst', 'marketer', 'viewer']
      },
      permissions: [String]
    }],
    budget: {
      allocated: Number,
      spent: Number,
      remaining: Number,
      period: {
        type: String,
        enum: ['monthly', 'quarterly', 'yearly']
      }
    },
    goals: [{
      metric: String,
      target: Number,
      current: Number,
      deadline: Date,
      status: {
        type: String,
        enum: ['on-track', 'at-risk', 'behind', 'achieved']
      }
    }]
  },
  
  // Data Quality and Validation
  dataQuality: {
    completeness: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    accuracy: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    freshness: {
      lastUpdated: Date,
      updateFrequency: {
        type: String,
        enum: ['real-time', 'hourly', 'daily', 'weekly', 'monthly']
      },
      stalenessThreshold: Number // days
    },
    validation: {
      rules: [{
        field: String,
        rule: String,
        isValid: Boolean,
        lastChecked: Date
      }],
      errors: [{
        field: String,
        error: String,
        severity: {
          type: String,
          enum: ['low', 'medium', 'high', 'critical']
        },
        timestamp: Date
      }]
    }
  },
  
  // Lifecycle Management
  lifecycle: {
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: Date,
    lastCalculated: Date,
    nextCalculation: Date,
    calculationFrequency: {
      type: String,
      enum: ['real-time', 'hourly', 'daily', 'weekly'],
      default: 'daily'
    },
    version: {
      type: String,
      default: '1.0.0'
    },
    isArchived: {
      type: Boolean,
      default: false
    },
    archivedAt: Date,
    archivedReason: String
  }
}, {
  timestamps: true,
  collection: 'customer_segmentation'
});

// Indexes for performance
customerSegmentationSchema.index({ segmentId: 1 }, { unique: true });
customerSegmentationSchema.index({ type: 1, category: 1 });
customerSegmentationSchema.index({ 'management.isActive': 1 });
customerSegmentationSchema.index({ 'management.priority': 1 });
customerSegmentationSchema.index({ 'management.owner': 1 });
customerSegmentationSchema.index({ 'lifecycle.createdAt': -1 });
customerSegmentationSchema.index({ 'lifecycle.nextCalculation': 1 });
customerSegmentationSchema.index({ 'statistics.customerCount': -1 });
customerSegmentationSchema.index({ 'statistics.totalRevenue': -1 });

// Virtual for segment health score
customerSegmentationSchema.virtual('healthScore').get(function() {
  const weights = {
    customerCount: 0.2,
    revenue: 0.3,
    engagement: 0.2,
    satisfaction: 0.15,
    growth: 0.15
  };
  
  const scores = {
    customerCount: Math.min(this.statistics.customerCount / 100, 1) * 100,
    revenue: Math.min(this.statistics.totalRevenue / 100000, 1) * 100,
    engagement: this.statistics.engagementScore || 0,
    satisfaction: this.statistics.satisfactionScore || 0,
    growth: Math.max(0, Math.min(this.statistics.growthRate + 50, 100))
  };
  
  return Object.keys(weights).reduce((total, key) => {
    return total + (scores[key] * weights[key]);
  }, 0);
});

// Virtual for ROI
customerSegmentationSchema.virtual('roi').get(function() {
  if (!this.management.budget.spent || this.management.budget.spent === 0) return 0;
  return ((this.statistics.totalRevenue - this.management.budget.spent) / this.management.budget.spent) * 100;
});

// Static methods
customerSegmentationSchema.statics.findActiveSegments = function() {
  return this.find({
    'management.isActive': true,
    'lifecycle.isArchived': false
  }).sort({ 'management.priority': -1, 'statistics.customerCount': -1 });
};

customerSegmentationSchema.statics.findByOwner = function(userId) {
  return this.find({
    $or: [
      { 'management.owner': userId },
      { 'management.team.userId': userId }
    ],
    'lifecycle.isArchived': false
  });
};

customerSegmentationSchema.statics.findDueForCalculation = function() {
  return this.find({
    'lifecycle.nextCalculation': { $lte: new Date() },
    'management.isActive': true,
    'lifecycle.isArchived': false
  });
};

customerSegmentationSchema.statics.getSegmentPerformance = function(days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.aggregate([
    {
      $match: {
        'lifecycle.createdAt': { $gte: startDate },
        'management.isActive': true
      }
    },
    {
      $group: {
        _id: {
          type: '$type',
          category: '$category'
        },
        count: { $sum: 1 },
        totalCustomers: { $sum: '$statistics.customerCount' },
        totalRevenue: { $sum: '$statistics.totalRevenue' },
        avgEngagement: { $avg: '$statistics.engagementScore' },
        avgSatisfaction: { $avg: '$statistics.satisfactionScore' }
      }
    },
    {
      $sort: { totalRevenue: -1 }
    }
  ]);
};

// Instance methods
customerSegmentationSchema.methods.calculateStatistics = async function() {
  // This would contain the actual logic to calculate segment statistics
  // based on the criteria and current customer data
  
  this.lifecycle.lastCalculated = new Date();
  this.lifecycle.nextCalculation = this.getNextCalculationTime();
  
  return this.save();
};

customerSegmentationSchema.methods.getNextCalculationTime = function() {
  const now = new Date();
  const frequency = this.lifecycle.calculationFrequency;
  
  switch (frequency) {
    case 'hourly':
      return new Date(now.getTime() + 60 * 60 * 1000);
    case 'daily':
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    case 'weekly':
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    default:
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
  }
};

customerSegmentationSchema.methods.addTeamMember = function(userId, role, permissions = []) {
  const existingMember = this.management.team.find(
    member => member.userId.toString() === userId.toString()
  );
  
  if (existingMember) {
    existingMember.role = role;
    existingMember.permissions = permissions;
  } else {
    this.management.team.push({
      userId,
      role,
      permissions
    });
  }
  
  return this.save();
};

customerSegmentationSchema.methods.removeTeamMember = function(userId) {
  this.management.team = this.management.team.filter(
    member => member.userId.toString() !== userId.toString()
  );
  return this.save();
};

customerSegmentationSchema.methods.updateBudget = function(allocated, period) {
  this.management.budget.allocated = allocated;
  this.management.budget.period = period;
  this.management.budget.remaining = allocated - this.management.budget.spent;
  return this.save();
};

customerSegmentationSchema.methods.addGoal = function(metric, target, deadline) {
  this.management.goals.push({
    metric,
    target,
    current: 0,
    deadline,
    status: 'on-track'
  });
  return this.save();
};

customerSegmentationSchema.methods.updateGoalProgress = function(goalIndex, current) {
  if (this.management.goals[goalIndex]) {
    const goal = this.management.goals[goalIndex];
    goal.current = current;
    
    const progress = (current / goal.target) * 100;
    const timeRemaining = goal.deadline - new Date();
    const timeElapsed = new Date() - this.lifecycle.createdAt;
    const expectedProgress = (timeElapsed / (goal.deadline - this.lifecycle.createdAt)) * 100;
    
    if (progress >= 100) {
      goal.status = 'achieved';
    } else if (progress >= expectedProgress * 0.9) {
      goal.status = 'on-track';
    } else if (progress >= expectedProgress * 0.7) {
      goal.status = 'at-risk';
    } else {
      goal.status = 'behind';
    }
  }
  return this.save();
};

customerSegmentationSchema.methods.archive = function(reason) {
  this.lifecycle.isArchived = true;
  this.lifecycle.archivedAt = new Date();
  this.lifecycle.archivedReason = reason;
  this.management.isActive = false;
  return this.save();
};

// Pre-save middleware
customerSegmentationSchema.pre('save', function(next) {
  this.lifecycle.updatedAt = new Date();
  
  // Auto-generate segment ID if not present
  if (!this.segmentId) {
    this.segmentId = `seg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Set next calculation time if not set
  if (!this.lifecycle.nextCalculation) {
    this.lifecycle.nextCalculation = this.getNextCalculationTime();
  }
  
  next();
});

module.exports = mongoose.model('CustomerSegmentation', customerSegmentationSchema);