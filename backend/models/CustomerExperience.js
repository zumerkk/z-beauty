const mongoose = require('mongoose');

// Advanced customer experience management system for enterprise-level CX analytics
const customerExperienceSchema = new mongoose.Schema({
  // Experience Identification
  experienceId: {
    type: String,
    required: true,
    unique: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Journey Mapping
  journey: {
    stage: {
      type: String,
      required: true,
      enum: [
        'awareness',
        'consideration',
        'booking',
        'pre-visit',
        'arrival',
        'service',
        'payment',
        'departure',
        'post-visit',
        'retention',
        'advocacy'
      ]
    },
    touchpoints: [{
      id: String,
      name: String,
      type: {
        type: String,
        enum: ['digital', 'physical', 'human', 'automated']
      },
      channel: {
        type: String,
        enum: ['website', 'mobile-app', 'phone', 'email', 'sms', 'social-media', 'in-person', 'whatsapp']
      },
      timestamp: Date,
      duration: Number, // seconds
      outcome: {
        type: String,
        enum: ['positive', 'neutral', 'negative']
      },
      satisfaction: {
        type: Number,
        min: 1,
        max: 10
      },
      effort: {
        type: Number,
        min: 1,
        max: 10
      },
      emotion: {
        type: String,
        enum: ['delighted', 'satisfied', 'neutral', 'frustrated', 'angry']
      },
      feedback: String,
      issues: [{
        type: String,
        description: String,
        severity: {
          type: String,
          enum: ['low', 'medium', 'high', 'critical']
        },
        resolved: Boolean,
        resolutionTime: Number // minutes
      }],
      staff: {
        id: mongoose.Schema.Types.ObjectId,
        name: String,
        performance: Number
      }
    }],
    totalDuration: Number, // minutes
    completionRate: Number, // percentage
    dropoffPoints: [{
      stage: String,
      reason: String,
      frequency: Number
    }]
  },
  
  // Experience Metrics
  metrics: {
    satisfaction: {
      overall: {
        score: {
          type: Number,
          min: 1,
          max: 10
        },
        trend: {
          type: String,
          enum: ['improving', 'stable', 'declining']
        },
        benchmark: Number
      },
      dimensions: {
        service_quality: Number,
        staff_friendliness: Number,
        facility_cleanliness: Number,
        wait_time: Number,
        value_for_money: Number,
        booking_ease: Number,
        communication: Number,
        problem_resolution: Number
      },
      drivers: [{
        factor: String,
        impact: Number,
        importance: Number
      }]
    },
    effort: {
      score: {
        type: Number,
        min: 1,
        max: 10
      },
      factors: [{
        factor: String,
        effort: Number,
        improvement: String
      }],
      friction_points: [{
        point: String,
        severity: String,
        frequency: Number,
        solution: String
      }]
    },
    emotion: {
      primary: {
        type: String,
        enum: ['joy', 'trust', 'surprise', 'sadness', 'disgust', 'anger', 'fear', 'anticipation']
      },
      intensity: {
        type: Number,
        min: 1,
        max: 10
      },
      journey_emotions: [{
        stage: String,
        emotion: String,
        intensity: Number,
        triggers: [String]
      }],
      sentiment_analysis: {
        positive: Number,
        neutral: Number,
        negative: Number,
        confidence: Number
      }
    },
    loyalty: {
      nps: {
        score: {
          type: Number,
          min: -100,
          max: 100
        },
        category: {
          type: String,
          enum: ['promoter', 'passive', 'detractor']
        },
        likelihood_to_recommend: Number
      },
      retention: {
        probability: Number,
        factors: [String],
        risk_level: {
          type: String,
          enum: ['low', 'medium', 'high']
        }
      },
      advocacy: {
        willingness: Number,
        channels: [String],
        influence: Number
      }
    }
  },
  
  // Interaction History
  interactions: [{
    id: String,
    type: {
      type: String,
      enum: ['appointment', 'inquiry', 'complaint', 'compliment', 'support', 'feedback']
    },
    channel: String,
    timestamp: Date,
    duration: Number,
    staff: {
      id: mongoose.Schema.Types.ObjectId,
      name: String
    },
    content: {
      summary: String,
      details: String,
      sentiment: String,
      topics: [String],
      keywords: [String]
    },
    outcome: {
      resolution: String,
      satisfaction: Number,
      follow_up_required: Boolean,
      follow_up_date: Date
    },
    context: {
      previous_interactions: Number,
      customer_mood: String,
      urgency: String,
      complexity: String
    }
  }],
  
  // Feedback and Voice of Customer
  feedback: {
    surveys: [{
      id: String,
      type: {
        type: String,
        enum: ['post-service', 'periodic', 'exit', 'onboarding', 'transactional']
      },
      timestamp: Date,
      responses: [{
        question: String,
        answer: mongoose.Schema.Types.Mixed,
        score: Number
      }],
      overall_score: Number,
      completion_rate: Number,
      time_to_complete: Number
    }],
    reviews: [{
      platform: String,
      rating: Number,
      title: String,
      content: String,
      timestamp: Date,
      verified: Boolean,
      response: {
        content: String,
        timestamp: Date,
        staff: String
      },
      sentiment: {
        score: Number,
        confidence: Number,
        aspects: [{
          aspect: String,
          sentiment: String,
          confidence: Number
        }]
      },
      topics: [String],
      helpfulness: Number
    }],
    complaints: [{
      id: String,
      category: String,
      severity: String,
      description: String,
      timestamp: Date,
      resolution: {
        status: {
          type: String,
          enum: ['open', 'in-progress', 'resolved', 'closed']
        },
        time_to_resolve: Number,
        satisfaction_with_resolution: Number,
        compensation: {
          type: String,
          value: Number
        }
      },
      escalation: {
        escalated: Boolean,
        level: Number,
        reason: String
      },
      root_cause: String,
      prevention_measures: [String]
    }],
    suggestions: [{
      category: String,
      description: String,
      timestamp: Date,
      feasibility: String,
      implementation: {
        status: String,
        timeline: String,
        impact: String
      },
      votes: Number
    }]
  },
  
  // Personalization
  personalization: {
    preferences: {
      services: [{
        serviceId: mongoose.Schema.Types.ObjectId,
        preference_score: Number,
        frequency: Number
      }],
      staff: [{
        staffId: mongoose.Schema.Types.ObjectId,
        preference_score: Number,
        reasons: [String]
      }],
      timing: {
        preferred_days: [String],
        preferred_times: [String],
        advance_booking: Number // days
      },
      communication: {
        channels: [String],
        frequency: String,
        content_types: [String]
      },
      environment: {
        music: String,
        lighting: String,
        temperature: String,
        privacy_level: String
      }
    },
    segments: [{
      name: String,
      criteria: mongoose.Schema.Types.Mixed,
      value: Number,
      behavior: String,
      needs: [String],
      pain_points: [String]
    }],
    recommendations: [{
      type: String,
      content: String,
      relevance: Number,
      timestamp: Date,
      accepted: Boolean,
      feedback: String
    }],
    customizations: [{
      area: String,
      customization: String,
      effectiveness: Number
    }]
  },
  
  // Behavioral Analytics
  behavior: {
    patterns: {
      visit_frequency: {
        average: Number,
        trend: String,
        seasonality: [{
          period: String,
          factor: Number
        }]
      },
      booking_behavior: {
        advance_time: Number,
        cancellation_rate: Number,
        reschedule_rate: Number,
        no_show_rate: Number,
        preferred_channels: [String]
      },
      spending_behavior: {
        average_ticket: Number,
        trend: String,
        price_sensitivity: Number,
        upsell_acceptance: Number,
        payment_preferences: [String]
      },
      engagement: {
        digital_engagement: Number,
        social_media_activity: Number,
        email_engagement: Number,
        loyalty_program_usage: Number
      }
    },
    lifecycle: {
      stage: {
        type: String,
        enum: ['new', 'developing', 'established', 'loyal', 'at-risk', 'dormant', 'lost']
      },
      tenure: Number, // months
      value: {
        current: Number,
        potential: Number,
        lifetime: Number
      },
      health_score: {
        score: Number,
        factors: [{
          factor: String,
          weight: Number,
          value: Number
        }],
        trend: String
      },
      next_best_action: {
        action: String,
        priority: String,
        expected_outcome: String,
        timeline: String
      }
    },
    predictive: {
      churn_risk: {
        probability: Number,
        factors: [String],
        prevention_actions: [String]
      },
      lifetime_value: {
        predicted: Number,
        confidence: Number,
        factors: [String]
      },
      next_purchase: {
        probability: Number,
        timeline: String,
        likely_services: [String]
      },
      satisfaction_forecast: {
        predicted_score: Number,
        confidence: Number,
        influencing_factors: [String]
      }
    }
  },
  
  // Experience Optimization
  optimization: {
    opportunities: [{
      area: String,
      description: String,
      impact: {
        type: String,
        enum: ['low', 'medium', 'high']
      },
      effort: {
        type: String,
        enum: ['low', 'medium', 'high']
      },
      priority: Number,
      expected_improvement: Number,
      implementation: {
        status: String,
        timeline: String,
        resources: String
      }
    }],
    experiments: [{
      id: String,
      name: String,
      hypothesis: String,
      variant: String,
      start_date: Date,
      end_date: Date,
      metrics: [{
        metric: String,
        baseline: Number,
        target: Number,
        actual: Number
      }],
      results: {
        significant: Boolean,
        confidence: Number,
        recommendation: String
      }
    }],
    interventions: [{
      trigger: String,
      action: String,
      timing: String,
      channel: String,
      effectiveness: Number,
      cost: Number,
      roi: Number
    }]
  },
  
  // Real-time Monitoring
  monitoring: {
    alerts: [{
      type: String,
      severity: String,
      message: String,
      timestamp: Date,
      acknowledged: Boolean,
      action_taken: String
    }],
    thresholds: [{
      metric: String,
      threshold: Number,
      direction: String, // above/below
      action: String
    }],
    real_time_score: {
      satisfaction: Number,
      effort: Number,
      emotion: Number,
      last_updated: Date
    }
  },
  
  // Integration Data
  integration: {
    external_systems: [{
      system: String,
      customer_id: String,
      data: mongoose.Schema.Types.Mixed,
      last_sync: Date
    }],
    social_media: {
      profiles: [{
        platform: String,
        handle: String,
        followers: Number,
        engagement: Number,
        sentiment: Number
      }],
      mentions: [{
        platform: String,
        content: String,
        sentiment: String,
        reach: Number,
        timestamp: Date
      }]
    },
    third_party_reviews: [{
      platform: String,
      rating: Number,
      review: String,
      timestamp: Date,
      verified: Boolean
    }]
  },
  
  // Compliance and Privacy
  compliance: {
    data_consent: {
      given: Boolean,
      timestamp: Date,
      scope: [String],
      expiry: Date
    },
    privacy_preferences: {
      data_sharing: Boolean,
      marketing_communications: Boolean,
      analytics_tracking: Boolean,
      personalization: Boolean
    },
    data_retention: {
      policy: String,
      retention_period: Number, // days
      deletion_date: Date
    },
    audit_trail: [{
      action: String,
      timestamp: Date,
      user: String,
      details: String
    }]
  },
  
  // Metadata
  metadata: {
    version: {
      type: String,
      default: '1.0.0'
    },
    source: String,
    quality_score: Number,
    completeness: Number,
    last_updated: Date,
    update_frequency: String,
    tags: [String],
    notes: String
  },
  
  // Lifecycle
  lifecycle: {
    created_at: {
      type: Date,
      default: Date.now
    },
    updated_at: Date,
    status: {
      type: String,
      enum: ['active', 'inactive', 'archived'],
      default: 'active'
    },
    is_active: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true,
  collection: 'customer_experiences'
});

// Indexes for performance
customerExperienceSchema.index({ experienceId: 1 }, { unique: true });
customerExperienceSchema.index({ customerId: 1 });
customerExperienceSchema.index({ 'journey.stage': 1 });
customerExperienceSchema.index({ 'metrics.satisfaction.overall.score': -1 });
customerExperienceSchema.index({ 'metrics.loyalty.nps.score': -1 });
customerExperienceSchema.index({ 'behavior.lifecycle.stage': 1 });
customerExperienceSchema.index({ 'behavior.predictive.churn_risk.probability': -1 });
customerExperienceSchema.index({ 'lifecycle.created_at': -1 });
customerExperienceSchema.index({ 'lifecycle.status': 1, 'lifecycle.is_active': 1 });

// Virtual for overall experience score
customerExperienceSchema.virtual('overallExperienceScore').get(function() {
  const weights = {
    satisfaction: 0.4,
    effort: 0.2,
    emotion: 0.2,
    loyalty: 0.2
  };
  
  const satisfaction = this.metrics.satisfaction.overall.score || 0;
  const effort = 10 - (this.metrics.effort.score || 5); // Invert effort score
  const emotion = this.metrics.emotion.intensity || 5;
  const loyalty = ((this.metrics.loyalty.nps.score || 0) + 100) / 20; // Convert NPS to 0-10 scale
  
  return (
    satisfaction * weights.satisfaction +
    effort * weights.effort +
    emotion * weights.emotion +
    loyalty * weights.loyalty
  );
});

// Virtual for experience health
customerExperienceSchema.virtual('experienceHealth').get(function() {
  const score = this.overallExperienceScore;
  if (score >= 8) return 'excellent';
  if (score >= 6) return 'good';
  if (score >= 4) return 'fair';
  return 'poor';
});

// Static methods
customerExperienceSchema.statics.findByCustomer = function(customerId, options = {}) {
  const query = {
    customerId: customerId,
    'lifecycle.is_active': true
  };
  
  if (options.stage) query['journey.stage'] = options.stage;
  if (options.dateFrom) query['lifecycle.created_at'] = { $gte: options.dateFrom };
  
  return this.find(query)
    .sort({ 'lifecycle.created_at': -1 })
    .limit(options.limit || 50);
};

customerExperienceSchema.statics.getExperienceAnalytics = function(timeframe = 'monthly') {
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
        'lifecycle.created_at': { $gte: startDate },
        'lifecycle.is_active': true
      }
    },
    {
      $group: {
        _id: null,
        avgSatisfaction: { $avg: '$metrics.satisfaction.overall.score' },
        avgEffort: { $avg: '$metrics.effort.score' },
        avgNPS: { $avg: '$metrics.loyalty.nps.score' },
        totalExperiences: { $sum: 1 },
        promoters: {
          $sum: {
            $cond: [{ $eq: ['$metrics.loyalty.nps.category', 'promoter'] }, 1, 0]
          }
        },
        detractors: {
          $sum: {
            $cond: [{ $eq: ['$metrics.loyalty.nps.category', 'detractor'] }, 1, 0]
          }
        }
      }
    }
  ]);
};

customerExperienceSchema.statics.findAtRiskCustomers = function() {
  return this.find({
    $or: [
      { 'behavior.predictive.churn_risk.probability': { $gte: 0.7 } },
      { 'metrics.satisfaction.overall.score': { $lte: 5 } },
      { 'behavior.lifecycle.health_score.score': { $lte: 40 } }
    ],
    'lifecycle.is_active': true
  }).sort({ 'behavior.predictive.churn_risk.probability': -1 });
};

customerExperienceSchema.statics.getJourneyAnalytics = function() {
  return this.aggregate([
    {
      $match: {
        'lifecycle.is_active': true
      }
    },
    {
      $unwind: '$journey.touchpoints'
    },
    {
      $group: {
        _id: {
          stage: '$journey.stage',
          touchpoint: '$journey.touchpoints.name'
        },
        avgSatisfaction: { $avg: '$journey.touchpoints.satisfaction' },
        avgEffort: { $avg: '$journey.touchpoints.effort' },
        count: { $sum: 1 },
        issues: { $sum: { $size: '$journey.touchpoints.issues' } }
      }
    },
    {
      $sort: { '_id.stage': 1, 'avgSatisfaction': -1 }
    }
  ]);
};

// Instance methods
customerExperienceSchema.methods.addTouchpoint = function(touchpointData) {
  this.journey.touchpoints.push({
    id: `tp_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date(),
    ...touchpointData
  });
  
  this.updateJourneyMetrics();
  return this.save();
};

customerExperienceSchema.methods.updateJourneyMetrics = function() {
  const touchpoints = this.journey.touchpoints;
  if (touchpoints.length > 0) {
    this.journey.totalDuration = touchpoints.reduce((sum, tp) => sum + (tp.duration || 0), 0) / 60; // Convert to minutes
    
    const avgSatisfaction = touchpoints.reduce((sum, tp) => sum + (tp.satisfaction || 0), 0) / touchpoints.length;
    const avgEffort = touchpoints.reduce((sum, tp) => sum + (tp.effort || 0), 0) / touchpoints.length;
    
    this.metrics.satisfaction.overall.score = avgSatisfaction;
    this.metrics.effort.score = avgEffort;
  }
};

customerExperienceSchema.methods.addFeedback = function(feedbackType, feedbackData) {
  if (!this.feedback[feedbackType]) {
    this.feedback[feedbackType] = [];
  }
  
  this.feedback[feedbackType].push({
    id: `fb_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date(),
    ...feedbackData
  });
  
  return this.save();
};

customerExperienceSchema.methods.updateBehaviorMetrics = function() {
  // Calculate health score based on various factors
  const factors = [
    { factor: 'satisfaction', weight: 0.3, value: this.metrics.satisfaction.overall.score || 0 },
    { factor: 'engagement', weight: 0.2, value: this.behavior.patterns.engagement.digital_engagement || 0 },
    { factor: 'loyalty', weight: 0.25, value: ((this.metrics.loyalty.nps.score || 0) + 100) / 20 },
    { factor: 'frequency', weight: 0.15, value: Math.min(this.behavior.patterns.visit_frequency.average || 0, 10) },
    { factor: 'value', weight: 0.1, value: Math.min((this.behavior.patterns.spending_behavior.average_ticket || 0) / 100, 10) }
  ];
  
  const healthScore = factors.reduce((sum, factor) => {
    return sum + (factor.value * factor.weight);
  }, 0) * 10; // Scale to 0-100
  
  this.behavior.lifecycle.health_score = {
    score: healthScore,
    factors: factors,
    trend: this.calculateTrend(healthScore)
  };
  
  // Update lifecycle stage based on health score and other factors
  this.updateLifecycleStage();
  
  return this.save();
};

customerExperienceSchema.methods.updateLifecycleStage = function() {
  const healthScore = this.behavior.lifecycle.health_score.score || 0;
  const tenure = this.behavior.lifecycle.tenure || 0;
  const churnRisk = this.behavior.predictive.churn_risk.probability || 0;
  
  if (churnRisk > 0.8) {
    this.behavior.lifecycle.stage = 'at-risk';
  } else if (churnRisk > 0.6) {
    this.behavior.lifecycle.stage = 'dormant';
  } else if (healthScore >= 80 && tenure >= 12) {
    this.behavior.lifecycle.stage = 'loyal';
  } else if (healthScore >= 60 && tenure >= 6) {
    this.behavior.lifecycle.stage = 'established';
  } else if (tenure >= 3) {
    this.behavior.lifecycle.stage = 'developing';
  } else {
    this.behavior.lifecycle.stage = 'new';
  }
};

customerExperienceSchema.methods.calculateTrend = function(currentValue) {
  // This would compare with historical values
  // Placeholder implementation
  return 'stable';
};

customerExperienceSchema.methods.addAlert = function(alertData) {
  this.monitoring.alerts.push({
    timestamp: new Date(),
    acknowledged: false,
    ...alertData
  });
  return this.save();
};

customerExperienceSchema.methods.updateRealTimeScore = function() {
  this.monitoring.real_time_score = {
    satisfaction: this.metrics.satisfaction.overall.score || 0,
    effort: this.metrics.effort.score || 0,
    emotion: this.metrics.emotion.intensity || 0,
    last_updated: new Date()
  };
  return this.save();
};

// Pre-save middleware
customerExperienceSchema.pre('save', function(next) {
  this.lifecycle.updated_at = new Date();
  
  // Auto-generate experience ID if not present
  if (!this.experienceId) {
    this.experienceId = `exp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Update metadata
  this.metadata.last_updated = new Date();
  
  next();
});

module.exports = mongoose.model('CustomerExperience', customerExperienceSchema);