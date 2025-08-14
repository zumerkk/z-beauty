const mongoose = require('mongoose');

// Advanced Customer Relationship Management system for enterprise-level customer management
const advancedCRMSchema = new mongoose.Schema({
  // CRM Record Identification
  crmId: {
    type: String,
    required: true,
    unique: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Customer Profile and Demographics
  profile: {
    personal: {
      title: String,
      first_name: String,
      last_name: String,
      middle_name: String,
      preferred_name: String,
      date_of_birth: Date,
      gender: String,
      marital_status: String,
      occupation: String,
      employer: String,
      income_range: String,
      education_level: String,
      nationality: String,
      languages: [String]
    },
    
    contact: {
      primary_email: String,
      secondary_email: String,
      primary_phone: String,
      secondary_phone: String,
      whatsapp: String,
      preferred_contact_method: {
        type: String,
        enum: ['email', 'phone', 'sms', 'whatsapp', 'in-person']
      },
      preferred_contact_time: String,
      do_not_contact: Boolean,
      marketing_consent: {
        email: Boolean,
        sms: Boolean,
        phone: Boolean,
        postal: Boolean,
        consent_date: Date,
        consent_source: String
      }
    },
    
    address: {
      home: {
        street: String,
        city: String,
        state: String,
        postal_code: String,
        country: String,
        is_primary: Boolean
      },
      work: {
        company: String,
        street: String,
        city: String,
        state: String,
        postal_code: String,
        country: String
      },
      billing: {
        street: String,
        city: String,
        state: String,
        postal_code: String,
        country: String,
        same_as_home: Boolean
      }
    },
    
    social_media: {
      facebook: String,
      instagram: String,
      twitter: String,
      linkedin: String,
      tiktok: String,
      youtube: String,
      influence_score: Number,
      follower_count: Number
    }
  },
  
  // Customer Lifecycle and Status
  lifecycle: {
    stage: {
      type: String,
      enum: [
        'prospect',
        'lead',
        'qualified-lead',
        'opportunity',
        'first-time-customer',
        'repeat-customer',
        'loyal-customer',
        'vip-customer',
        'at-risk',
        'dormant',
        'lost',
        'win-back'
      ],
      default: 'prospect'
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended', 'blacklisted'],
      default: 'active'
    },
    acquisition: {
      source: String,
      channel: String,
      campaign: String,
      referrer: String,
      first_touch_date: Date,
      conversion_date: Date,
      acquisition_cost: Number
    },
    milestones: [{
      milestone: String,
      date: Date,
      value: Number,
      notes: String
    }],
    lifecycle_value: {
      current: Number,
      predicted: Number,
      total_spent: Number,
      average_order_value: Number,
      frequency: Number,
      recency: Number
    }
  },
  
  // Relationship Management
  relationships: {
    account_manager: {
      id: mongoose.Schema.Types.ObjectId,
      name: String,
      email: String,
      phone: String,
      assigned_date: Date
    },
    
    family_members: [{
      name: String,
      relationship: String,
      date_of_birth: Date,
      contact: String,
      services_interested: [String],
      notes: String
    }],
    
    referrals: {
      referred_by: [{
        customer_id: mongoose.Schema.Types.ObjectId,
        name: String,
        date: Date,
        incentive_given: String
      }],
      referred_to: [{
        customer_id: mongoose.Schema.Types.ObjectId,
        name: String,
        date: Date,
        status: String,
        conversion_date: Date,
        incentive_earned: String
      }]
    },
    
    emergency_contact: {
      name: String,
      relationship: String,
      phone: String,
      email: String
    }
  },
  
  // Preferences and Behavior
  preferences: {
    services: [{
      service_id: mongoose.Schema.Types.ObjectId,
      service_name: String,
      preference_level: {
        type: String,
        enum: ['love', 'like', 'neutral', 'dislike', 'never']
      },
      frequency: String,
      last_booked: Date,
      notes: String
    }],
    
    staff: [{
      staff_id: mongoose.Schema.Types.ObjectId,
      staff_name: String,
      preference_level: String,
      reasons: [String],
      last_appointment: Date
    }],
    
    scheduling: {
      preferred_days: [String],
      preferred_times: [String],
      advance_booking_preference: Number, // days
      reminder_preferences: {
        email: Boolean,
        sms: Boolean,
        phone: Boolean,
        timing: [String] // e.g., '24h', '2h', '30min'
      }
    },
    
    environment: {
      music_preference: String,
      lighting_preference: String,
      temperature_preference: String,
      privacy_level: String,
      special_accommodations: [String]
    },
    
    communication: {
      language: String,
      tone_preference: String,
      information_detail_level: String,
      marketing_frequency: String,
      content_interests: [String]
    }
  },
  
  // Interaction History
  interactions: [{
    id: String,
    type: {
      type: String,
      enum: [
        'appointment',
        'consultation',
        'phone-call',
        'email',
        'sms',
        'in-person',
        'social-media',
        'website-visit',
        'complaint',
        'compliment',
        'inquiry',
        'support'
      ]
    },
    date: Date,
    duration: Number, // minutes
    channel: String,
    staff_member: {
      id: mongoose.Schema.Types.ObjectId,
      name: String
    },
    subject: String,
    summary: String,
    details: String,
    outcome: String,
    sentiment: {
      type: String,
      enum: ['very-positive', 'positive', 'neutral', 'negative', 'very-negative']
    },
    satisfaction_score: Number,
    follow_up_required: Boolean,
    follow_up_date: Date,
    follow_up_notes: String,
    tags: [String],
    attachments: [{
      name: String,
      url: String,
      type: String
    }]
  }],
  
  // Sales and Opportunities
  sales: {
    opportunities: [{
      id: String,
      name: String,
      description: String,
      stage: {
        type: String,
        enum: ['prospecting', 'qualification', 'proposal', 'negotiation', 'closed-won', 'closed-lost']
      },
      value: Number,
      probability: Number,
      expected_close_date: Date,
      actual_close_date: Date,
      source: String,
      owner: {
        id: mongoose.Schema.Types.ObjectId,
        name: String
      },
      products_services: [{
        id: String,
        name: String,
        quantity: Number,
        price: Number
      }],
      competitors: [String],
      decision_makers: [String],
      next_steps: String,
      notes: String,
      created_date: Date,
      last_activity: Date
    }],
    
    quotes: [{
      id: String,
      date: Date,
      valid_until: Date,
      total_amount: Number,
      discount: Number,
      tax: Number,
      status: {
        type: String,
        enum: ['draft', 'sent', 'viewed', 'accepted', 'rejected', 'expired']
      },
      items: [{
        service_id: String,
        service_name: String,
        quantity: Number,
        unit_price: Number,
        total_price: Number,
        description: String
      }],
      terms_conditions: String,
      notes: String
    }],
    
    purchase_history: [{
      transaction_id: String,
      date: Date,
      amount: Number,
      payment_method: String,
      services: [{
        service_id: String,
        service_name: String,
        price: Number,
        staff_member: String
      }],
      discount_applied: Number,
      tip_amount: Number,
      satisfaction_rating: Number,
      notes: String
    }],
    
    loyalty_program: {
      member_since: Date,
      tier: String,
      points_balance: Number,
      points_earned: Number,
      points_redeemed: Number,
      rewards_claimed: [{
        reward: String,
        date: Date,
        value: Number
      }],
      tier_benefits: [String],
      next_tier_requirements: String
    }
  },
  
  // Marketing and Campaigns
  marketing: {
    segments: [{
      segment_name: String,
      criteria: mongoose.Schema.Types.Mixed,
      added_date: Date,
      status: String
    }],
    
    campaigns: [{
      campaign_id: String,
      campaign_name: String,
      type: String,
      channel: String,
      start_date: Date,
      end_date: Date,
      status: String,
      response: {
        opened: Boolean,
        clicked: Boolean,
        converted: Boolean,
        unsubscribed: Boolean,
        bounced: Boolean,
        response_date: Date
      },
      roi: Number
    }],
    
    email_marketing: {
      subscription_status: String,
      subscription_date: Date,
      unsubscribe_date: Date,
      unsubscribe_reason: String,
      email_frequency: String,
      open_rate: Number,
      click_rate: Number,
      last_opened: Date,
      last_clicked: Date,
      preferences: [String]
    },
    
    social_media_engagement: {
      follows_us: [String], // platforms
      engagement_level: String,
      last_interaction: Date,
      user_generated_content: [{
        platform: String,
        content_type: String,
        url: String,
        date: Date,
        engagement: Number
      }]
    }
  },
  
  // Customer Service and Support
  support: {
    tickets: [{
      ticket_id: String,
      date_created: Date,
      category: String,
      priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent']
      },
      status: {
        type: String,
        enum: ['open', 'in-progress', 'pending', 'resolved', 'closed']
      },
      subject: String,
      description: String,
      assigned_to: {
        id: mongoose.Schema.Types.ObjectId,
        name: String
      },
      resolution: String,
      resolution_date: Date,
      satisfaction_rating: Number,
      escalated: Boolean,
      escalation_reason: String,
      time_to_resolve: Number, // hours
      follow_up_required: Boolean
    }],
    
    complaints: [{
      complaint_id: String,
      date: Date,
      category: String,
      severity: String,
      description: String,
      staff_involved: [String],
      investigation_notes: String,
      resolution: String,
      compensation: {
        type: String,
        value: Number,
        description: String
      },
      satisfaction_with_resolution: Number,
      follow_up_actions: [String],
      status: String
    }],
    
    feedback: [{
      date: Date,
      type: {
        type: String,
        enum: ['compliment', 'suggestion', 'general-feedback', 'testimonial']
      },
      category: String,
      feedback: String,
      rating: Number,
      staff_mentioned: [String],
      public_permission: Boolean,
      response: String,
      action_taken: String
    }]
  },
  
  // Health and Beauty Profile
  beauty_profile: {
    skin_type: String,
    skin_concerns: [String],
    hair_type: String,
    hair_concerns: [String],
    allergies: [String],
    sensitivities: [String],
    medical_conditions: [String],
    medications: [String],
    previous_treatments: [{
      treatment: String,
      date: Date,
      provider: String,
      outcome: String,
      notes: String
    }],
    contraindications: [String],
    goals: [String],
    budget_range: String,
    maintenance_commitment: String
  },
  
  // Analytics and Insights
  analytics: {
    customer_score: {
      overall: Number,
      satisfaction: Number,
      loyalty: Number,
      value: Number,
      engagement: Number,
      last_calculated: Date
    },
    
    behavioral_insights: {
      booking_patterns: {
        frequency: String,
        seasonality: [String],
        preferred_times: [String],
        advance_booking: Number,
        cancellation_rate: Number
      },
      spending_patterns: {
        average_spend: Number,
        spending_trend: String,
        price_sensitivity: String,
        upsell_receptivity: Number,
        seasonal_variations: [String]
      },
      engagement_patterns: {
        communication_responsiveness: Number,
        digital_engagement: Number,
        referral_activity: Number,
        social_sharing: Number
      }
    },
    
    predictive: {
      churn_risk: {
        score: Number,
        factors: [String],
        next_action: String,
        confidence: Number
      },
      lifetime_value: {
        predicted: Number,
        confidence: Number,
        factors: [String],
        time_horizon: String
      },
      next_purchase: {
        probability: Number,
        predicted_date: Date,
        likely_services: [String],
        estimated_value: Number
      },
      upsell_opportunities: [{
        service: String,
        probability: Number,
        estimated_value: Number,
        reasoning: String
      }]
    },
    
    satisfaction_trends: [{
      period: String,
      score: Number,
      trend: String,
      factors: [String]
    }]
  },
  
  // Privacy and Compliance
  privacy: {
    data_consent: {
      marketing: {
        given: Boolean,
        date: Date,
        source: String,
        expiry: Date
      },
      analytics: {
        given: Boolean,
        date: Date,
        source: String
      },
      third_party_sharing: {
        given: Boolean,
        date: Date,
        partners: [String]
      }
    },
    
    data_requests: [{
      type: {
        type: String,
        enum: ['access', 'portability', 'deletion', 'rectification']
      },
      date: Date,
      status: String,
      completed_date: Date,
      notes: String
    }],
    
    retention_policy: {
      category: String,
      retention_period: Number, // days
      deletion_date: Date,
      legal_hold: Boolean,
      legal_hold_reason: String
    }
  },
  
  // Integration and External Data
  integrations: {
    external_ids: [{
      system: String,
      id: String,
      last_sync: Date
    }],
    
    social_profiles: [{
      platform: String,
      profile_id: String,
      profile_url: String,
      verified: Boolean,
      last_updated: Date
    }],
    
    third_party_data: {
      credit_score: Number,
      income_estimate: Number,
      lifestyle_segments: [String],
      interests: [String],
      purchase_behavior: mongoose.Schema.Types.Mixed,
      last_updated: Date,
      source: String
    }
  },
  
  // Notes and Documentation
  notes: [{
    id: String,
    date: Date,
    author: {
      id: mongoose.Schema.Types.ObjectId,
      name: String
    },
    category: String,
    visibility: {
      type: String,
      enum: ['public', 'internal', 'private']
    },
    content: String,
    tags: [String],
    attachments: [{
      name: String,
      url: String,
      type: String
    }]
  }],
  
  // Tasks and Reminders
  tasks: [{
    id: String,
    title: String,
    description: String,
    type: {
      type: String,
      enum: ['follow-up', 'reminder', 'action-item', 'appointment']
    },
    priority: String,
    assigned_to: {
      id: mongoose.Schema.Types.ObjectId,
      name: String
    },
    due_date: Date,
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed', 'cancelled']
    },
    completion_date: Date,
    notes: String,
    created_by: {
      id: mongoose.Schema.Types.ObjectId,
      name: String
    },
    created_date: Date
  }],
  
  // Metadata and System Info
  metadata: {
    version: {
      type: String,
      default: '1.0.0'
    },
    data_quality: {
      completeness: Number,
      accuracy: Number,
      consistency: Number,
      timeliness: Number,
      overall_score: Number
    },
    last_updated: Date,
    updated_by: {
      id: mongoose.Schema.Types.ObjectId,
      name: String
    },
    data_sources: [String],
    tags: [String],
    custom_fields: mongoose.Schema.Types.Mixed
  },
  
  // Lifecycle Management
  lifecycle_management: {
    created_at: {
      type: Date,
      default: Date.now
    },
    updated_at: Date,
    last_activity: Date,
    status: {
      type: String,
      enum: ['active', 'inactive', 'archived', 'merged', 'duplicate'],
      default: 'active'
    },
    is_active: {
      type: Boolean,
      default: true
    },
    merged_with: {
      customer_id: mongoose.Schema.Types.ObjectId,
      date: Date,
      reason: String
    },
    archive_reason: String,
    archive_date: Date
  }
}, {
  timestamps: true,
  collection: 'advanced_crm'
});

// Indexes for performance
advancedCRMSchema.index({ crmId: 1 }, { unique: true });
advancedCRMSchema.index({ customerId: 1 }, { unique: true });
advancedCRMSchema.index({ 'profile.contact.primary_email': 1 });
advancedCRMSchema.index({ 'profile.contact.primary_phone': 1 });
advancedCRMSchema.index({ 'lifecycle.stage': 1 });
advancedCRMSchema.index({ 'lifecycle.status': 1 });
advancedCRMSchema.index({ 'analytics.customer_score.overall': -1 });
advancedCRMSchema.index({ 'analytics.predictive.churn_risk.score': -1 });
advancedCRMSchema.index({ 'sales.loyalty_program.tier': 1 });
advancedCRMSchema.index({ 'lifecycle_management.status': 1, 'lifecycle_management.is_active': 1 });
advancedCRMSchema.index({ 'lifecycle_management.last_activity': -1 });

// Virtual for customer health score
advancedCRMSchema.virtual('healthScore').get(function() {
  const weights = {
    satisfaction: 0.3,
    engagement: 0.25,
    value: 0.25,
    loyalty: 0.2
  };
  
  const satisfaction = this.analytics.customer_score.satisfaction || 50;
  const engagement = this.analytics.customer_score.engagement || 50;
  const value = this.analytics.customer_score.value || 50;
  const loyalty = this.analytics.customer_score.loyalty || 50;
  
  return (
    satisfaction * weights.satisfaction +
    engagement * weights.engagement +
    value * weights.value +
    loyalty * weights.loyalty
  );
});

// Virtual for customer tier
advancedCRMSchema.virtual('customerTier').get(function() {
  const score = this.healthScore;
  const ltv = this.analytics.predictive.lifetime_value.predicted || 0;
  
  if (score >= 90 && ltv >= 10000) return 'platinum';
  if (score >= 80 && ltv >= 5000) return 'gold';
  if (score >= 70 && ltv >= 2000) return 'silver';
  if (score >= 50) return 'bronze';
  return 'basic';
});

// Static methods
advancedCRMSchema.statics.findByStage = function(stage, options = {}) {
  const query = {
    'lifecycle.stage': stage,
    'lifecycle_management.is_active': true
  };
  
  if (options.tier) query['sales.loyalty_program.tier'] = options.tier;
  if (options.minValue) query['analytics.predictive.lifetime_value.predicted'] = { $gte: options.minValue };
  
  return this.find(query)
    .sort({ 'analytics.customer_score.overall': -1 })
    .limit(options.limit || 50);
};

advancedCRMSchema.statics.getCustomerAnalytics = function(timeframe = 'monthly') {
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
        'lifecycle_management.is_active': true
      }
    },
    {
      $group: {
        _id: null,
        totalCustomers: { $sum: 1 },
        avgHealthScore: { $avg: '$healthScore' },
        avgLifetimeValue: { $avg: '$analytics.predictive.lifetime_value.predicted' },
        highValueCustomers: {
          $sum: {
            $cond: [{ $gte: ['$analytics.predictive.lifetime_value.predicted', 5000] }, 1, 0]
          }
        },
        atRiskCustomers: {
          $sum: {
            $cond: [{ $gte: ['$analytics.predictive.churn_risk.score', 70] }, 1, 0]
          }
        },
        avgSatisfaction: { $avg: '$analytics.customer_score.satisfaction' },
        loyaltyMembers: {
          $sum: {
            $cond: [{ $ne: ['$sales.loyalty_program.tier', null] }, 1, 0]
          }
        }
      }
    }
  ]);
};

advancedCRMSchema.statics.findHighValueCustomers = function(threshold = 5000) {
  return this.find({
    'analytics.predictive.lifetime_value.predicted': { $gte: threshold },
    'lifecycle_management.is_active': true
  }).sort({ 'analytics.predictive.lifetime_value.predicted': -1 });
};

advancedCRMSchema.statics.findAtRiskCustomers = function() {
  return this.find({
    'analytics.predictive.churn_risk.score': { $gte: 70 },
    'lifecycle_management.is_active': true
  }).sort({ 'analytics.predictive.churn_risk.score': -1 });
};

advancedCRMSchema.statics.findBySegment = function(segmentName) {
  return this.find({
    'marketing.segments.segment_name': segmentName,
    'marketing.segments.status': 'active',
    'lifecycle_management.is_active': true
  });
};

// Instance methods
advancedCRMSchema.methods.addInteraction = function(interactionData) {
  this.interactions.push({
    id: `int_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    date: new Date(),
    ...interactionData
  });
  
  this.lifecycle_management.last_activity = new Date();
  this.updateCustomerScore();
  return this.save();
};

advancedCRMSchema.methods.updateCustomerScore = function() {
  // Calculate satisfaction score based on recent interactions
  const recentInteractions = this.interactions
    .filter(i => i.date >= new Date(Date.now() - 90 * 24 * 60 * 60 * 1000))
    .slice(-10);
  
  const avgSatisfaction = recentInteractions.length > 0 ?
    recentInteractions.reduce((sum, i) => sum + (i.satisfaction_score || 5), 0) / recentInteractions.length * 10 : 50;
  
  // Calculate engagement score
  const engagementFactors = [
    this.marketing.email_marketing.open_rate || 0,
    this.marketing.social_media_engagement.engagement_level === 'high' ? 80 : 40,
    this.interactions.length > 10 ? 80 : 40
  ];
  const avgEngagement = engagementFactors.reduce((sum, f) => sum + f, 0) / engagementFactors.length;
  
  // Calculate value score based on spending
  const totalSpent = this.sales.purchase_history.reduce((sum, p) => sum + p.amount, 0);
  const valueScore = Math.min(totalSpent / 100, 100); // Scale to 0-100
  
  // Calculate loyalty score
  const loyaltyFactors = [
    this.sales.loyalty_program.tier ? 80 : 40,
    this.relationships.referrals.referred_to.length * 20,
    this.lifecycle.stage === 'loyal-customer' ? 90 : 50
  ];
  const avgLoyalty = Math.min(loyaltyFactors.reduce((sum, f) => sum + f, 0) / loyaltyFactors.length, 100);
  
  this.analytics.customer_score = {
    overall: (avgSatisfaction + avgEngagement + valueScore + avgLoyalty) / 4,
    satisfaction: avgSatisfaction,
    loyalty: avgLoyalty,
    value: valueScore,
    engagement: avgEngagement,
    last_calculated: new Date()
  };
  
  this.updateChurnRisk();
  this.updateLifecycleStage();
};

advancedCRMSchema.methods.updateChurnRisk = function() {
  const factors = [];
  let riskScore = 0;
  
  // Analyze various risk factors
  const daysSinceLastActivity = Math.floor((new Date() - this.lifecycle_management.last_activity) / (1000 * 60 * 60 * 24));
  if (daysSinceLastActivity > 90) {
    factors.push('No recent activity');
    riskScore += 30;
  }
  
  if (this.analytics.customer_score.satisfaction < 60) {
    factors.push('Low satisfaction');
    riskScore += 25;
  }
  
  if (this.support.complaints.length > 2) {
    factors.push('Multiple complaints');
    riskScore += 20;
  }
  
  if (this.marketing.email_marketing.open_rate < 20) {
    factors.push('Low email engagement');
    riskScore += 15;
  }
  
  const recentCancellations = this.interactions.filter(i => 
    i.type === 'appointment' && 
    i.outcome === 'cancelled' && 
    i.date >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  ).length;
  
  if (recentCancellations > 1) {
    factors.push('Recent cancellations');
    riskScore += 20;
  }
  
  this.analytics.predictive.churn_risk = {
    score: Math.min(riskScore, 100),
    factors: factors,
    next_action: this.generateRetentionAction(riskScore),
    confidence: factors.length > 2 ? 85 : 65
  };
};

advancedCRMSchema.methods.generateRetentionAction = function(riskScore) {
  if (riskScore >= 80) return 'Immediate intervention required - schedule personal call';
  if (riskScore >= 60) return 'Send personalized retention offer';
  if (riskScore >= 40) return 'Increase engagement with targeted content';
  return 'Monitor closely and maintain regular communication';
};

advancedCRMSchema.methods.updateLifecycleStage = function() {
  const totalSpent = this.sales.purchase_history.reduce((sum, p) => sum + p.amount, 0);
  const appointmentCount = this.sales.purchase_history.length;
  const daysSinceFirst = Math.floor((new Date() - this.lifecycle.acquisition.first_touch_date) / (1000 * 60 * 60 * 24));
  const churnRisk = this.analytics.predictive.churn_risk.score;
  
  if (churnRisk >= 80) {
    this.lifecycle.stage = 'at-risk';
  } else if (totalSpent >= 10000 && appointmentCount >= 20) {
    this.lifecycle.stage = 'vip-customer';
  } else if (totalSpent >= 5000 && appointmentCount >= 10) {
    this.lifecycle.stage = 'loyal-customer';
  } else if (appointmentCount >= 3) {
    this.lifecycle.stage = 'repeat-customer';
  } else if (appointmentCount >= 1) {
    this.lifecycle.stage = 'first-time-customer';
  } else if (daysSinceFirst > 180) {
    this.lifecycle.stage = 'dormant';
  }
};

advancedCRMSchema.methods.addOpportunity = function(opportunityData) {
  this.sales.opportunities.push({
    id: `opp_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    created_date: new Date(),
    last_activity: new Date(),
    ...opportunityData
  });
  return this.save();
};

advancedCRMSchema.methods.addNote = function(noteData, authorId, authorName) {
  this.notes.push({
    id: `note_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    date: new Date(),
    author: {
      id: authorId,
      name: authorName
    },
    ...noteData
  });
  return this.save();
};

advancedCRMSchema.methods.addTask = function(taskData, createdById, createdByName) {
  this.tasks.push({
    id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    created_date: new Date(),
    created_by: {
      id: createdById,
      name: createdByName
    },
    status: 'pending',
    ...taskData
  });
  return this.save();
};

advancedCRMSchema.methods.updateDataQuality = function() {
  const requiredFields = [
    'profile.personal.first_name',
    'profile.personal.last_name',
    'profile.contact.primary_email',
    'profile.contact.primary_phone'
  ];
  
  let completeness = 0;
  requiredFields.forEach(field => {
    if (this.get(field)) completeness += 25;
  });
  
  this.metadata.data_quality = {
    completeness: completeness,
    accuracy: 85, // Would be calculated based on validation
    consistency: 90, // Would be calculated based on cross-field validation
    timeliness: 95, // Would be calculated based on last update
    overall_score: (completeness + 85 + 90 + 95) / 4
  };
  
  return this.save();
};

// Pre-save middleware
advancedCRMSchema.pre('save', function(next) {
  this.lifecycle_management.updated_at = new Date();
  
  // Auto-generate CRM ID if not present
  if (!this.crmId) {
    this.crmId = `crm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Update metadata
  this.metadata.last_updated = new Date();
  
  next();
});

module.exports = mongoose.model('AdvancedCRM', advancedCRMSchema);