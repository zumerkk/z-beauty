const mongoose = require('mongoose');

// Advanced customer analytics and business intelligence
const customerAnalyticsSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  
  // Customer Lifetime Value (CLV) Analysis
  lifetimeValue: {
    totalSpent: { type: Number, default: 0 },
    averageOrderValue: { type: Number, default: 0 },
    predictedLifetimeValue: { type: Number, default: 0 },
    clvSegment: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'VIP', 'PREMIUM'],
      default: 'LOW'
    }
  },
  
  // Visit and Booking Patterns
  visitPatterns: {
    totalVisits: { type: Number, default: 0 },
    averageVisitsPerMonth: { type: Number, default: 0 },
    lastVisitDate: Date,
    firstVisitDate: Date,
    daysSinceLastVisit: { type: Number, default: 0 },
    preferredDays: [{
      day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
      frequency: Number
    }],
    preferredTimes: [{
      timeSlot: String, // e.g., '09:00-12:00', '12:00-15:00', etc.
      frequency: Number
    }],
    seasonalTrends: [{
      season: { type: String, enum: ['Spring', 'Summer', 'Fall', 'Winter'] },
      visitCount: Number,
      averageSpending: Number
    }]
  },
  
  // Service Preferences and Behavior
  servicePreferences: {
    favoriteServices: [{
      serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
      bookingCount: Number,
      totalSpent: Number,
      lastBooked: Date
    }],
    serviceCategories: [{
      category: String,
      frequency: Number,
      averageSpending: Number
    }],
    preferredStaff: [{
      staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      bookingCount: Number,
      satisfactionScore: Number
    }]
  },
  
  // Financial Behavior
  financialBehavior: {
    paymentMethods: [{
      method: { type: String, enum: ['cash', 'card', 'online', 'bank-transfer'] },
      frequency: Number,
      totalAmount: Number
    }],
    averageSpendingPerVisit: Number,
    highestSingleTransaction: Number,
    totalRefunds: Number,
    creditScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 50
    },
    paymentReliability: {
      type: String,
      enum: ['EXCELLENT', 'GOOD', 'FAIR', 'POOR'],
      default: 'GOOD'
    }
  },
  
  // Satisfaction and Loyalty Metrics
  satisfactionMetrics: {
    averageRating: { type: Number, min: 0, max: 5, default: 0 },
    totalReviews: { type: Number, default: 0 },
    npsScore: { type: Number, min: -100, max: 100, default: 0 }, // Net Promoter Score
    loyaltyScore: { type: Number, min: 0, max: 100, default: 0 },
    churnRisk: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'LOW'
    },
    churnProbability: { type: Number, min: 0, max: 1, default: 0 }
  },
  
  // Communication and Engagement
  communicationPreferences: {
    preferredChannel: {
      type: String,
      enum: ['email', 'sms', 'phone', 'whatsapp', 'push'],
      default: 'email'
    },
    responseRate: { type: Number, min: 0, max: 1, default: 0 },
    engagementScore: { type: Number, min: 0, max: 100, default: 0 },
    marketingOptIn: { type: Boolean, default: true },
    lastCommunication: Date,
    communicationFrequency: {
      type: String,
      enum: ['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY'],
      default: 'MONTHLY'
    }
  },
  
  // Demographic and Psychographic Data
  demographics: {
    ageGroup: {
      type: String,
      enum: ['18-25', '26-35', '36-45', '46-55', '56-65', '65+']
    },
    incomeLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'PREMIUM']
    },
    lifestyle: [String], // e.g., ['health-conscious', 'luxury-seeker', 'budget-conscious']
    interests: [String],
    socialMediaActivity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'MEDIUM'
    }
  },
  
  // Referral and Social Influence
  referralData: {
    referralsGiven: { type: Number, default: 0 },
    referralsReceived: { type: Number, default: 0 },
    referralValue: { type: Number, default: 0 },
    socialInfluenceScore: { type: Number, min: 0, max: 100, default: 0 },
    isInfluencer: { type: Boolean, default: false }
  },
  
  // Predictive Analytics
  predictions: {
    nextVisitPrediction: Date,
    nextServicePrediction: String,
    spendingForecast: {
      nextMonth: Number,
      nextQuarter: Number,
      nextYear: Number
    },
    retentionProbability: { type: Number, min: 0, max: 1, default: 0.5 },
    upsellOpportunities: [{
      serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
      probability: Number,
      potentialValue: Number
    }]
  },
  
  // Segmentation
  segments: [{
    name: String,
    criteria: String,
    assignedAt: Date,
    confidence: Number
  }],
  
  // Data Quality and Completeness
  dataQuality: {
    completenessScore: { type: Number, min: 0, max: 100, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
    dataSource: [String], // e.g., ['manual', 'automated', 'imported']
    verified: { type: Boolean, default: false },
    verifiedAt: Date
  }
}, {
  timestamps: true,
  collection: 'customer_analytics'
});

// Indexes for performance
customerAnalyticsSchema.index({ customer: 1 });
customerAnalyticsSchema.index({ 'lifetimeValue.clvSegment': 1 });
customerAnalyticsSchema.index({ 'satisfactionMetrics.churnRisk': 1 });
customerAnalyticsSchema.index({ 'visitPatterns.lastVisitDate': -1 });
customerAnalyticsSchema.index({ 'lifetimeValue.totalSpent': -1 });
customerAnalyticsSchema.index({ 'satisfactionMetrics.loyaltyScore': -1 });

// Static methods for analytics
customerAnalyticsSchema.statics.getTopCustomers = function(limit = 50) {
  return this.find({})
    .sort({ 'lifetimeValue.totalSpent': -1 })
    .limit(limit)
    .populate('customer', 'firstName lastName email phone');
};

customerAnalyticsSchema.statics.getChurnRiskCustomers = function() {
  return this.find({
    'satisfactionMetrics.churnRisk': { $in: ['HIGH', 'CRITICAL'] }
  }).populate('customer', 'firstName lastName email phone');
};

customerAnalyticsSchema.statics.getSegmentAnalysis = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$lifetimeValue.clvSegment',
        count: { $sum: 1 },
        averageSpent: { $avg: '$lifetimeValue.totalSpent' },
        averageVisits: { $avg: '$visitPatterns.totalVisits' },
        averageSatisfaction: { $avg: '$satisfactionMetrics.averageRating' }
      }
    },
    {
      $sort: { averageSpent: -1 }
    }
  ]);
};

customerAnalyticsSchema.statics.getPredictiveInsights = function() {
  return this.aggregate([
    {
      $group: {
        _id: null,
        totalCustomers: { $sum: 1 },
        averageChurnRisk: { $avg: '$satisfactionMetrics.churnProbability' },
        totalPredictedRevenue: { $sum: '$predictions.spendingForecast.nextMonth' },
        highValueCustomers: {
          $sum: {
            $cond: [{ $gte: ['$lifetimeValue.totalSpent', 5000] }, 1, 0]
          }
        }
      }
    }
  ]);
};

// Instance methods
customerAnalyticsSchema.methods.updateLifetimeValue = function(newTransaction) {
  this.lifetimeValue.totalSpent += newTransaction.amount;
  this.visitPatterns.totalVisits += 1;
  this.lifetimeValue.averageOrderValue = this.lifetimeValue.totalSpent / this.visitPatterns.totalVisits;
  
  // Update CLV segment based on total spent
  if (this.lifetimeValue.totalSpent >= 10000) {
    this.lifetimeValue.clvSegment = 'PREMIUM';
  } else if (this.lifetimeValue.totalSpent >= 5000) {
    this.lifetimeValue.clvSegment = 'VIP';
  } else if (this.lifetimeValue.totalSpent >= 2000) {
    this.lifetimeValue.clvSegment = 'HIGH';
  } else if (this.lifetimeValue.totalSpent >= 500) {
    this.lifetimeValue.clvSegment = 'MEDIUM';
  }
  
  this.dataQuality.lastUpdated = new Date();
};

customerAnalyticsSchema.methods.calculateChurnRisk = function() {
  const daysSinceLastVisit = this.visitPatterns.daysSinceLastVisit;
  const averageRating = this.satisfactionMetrics.averageRating;
  const visitFrequency = this.visitPatterns.averageVisitsPerMonth;
  
  let riskScore = 0;
  
  // Days since last visit factor
  if (daysSinceLastVisit > 90) riskScore += 40;
  else if (daysSinceLastVisit > 60) riskScore += 25;
  else if (daysSinceLastVisit > 30) riskScore += 10;
  
  // Rating factor
  if (averageRating < 3) riskScore += 30;
  else if (averageRating < 4) riskScore += 15;
  
  // Visit frequency factor
  if (visitFrequency < 0.5) riskScore += 20;
  else if (visitFrequency < 1) riskScore += 10;
  
  this.satisfactionMetrics.churnProbability = Math.min(riskScore / 100, 1);
  
  if (riskScore >= 70) this.satisfactionMetrics.churnRisk = 'CRITICAL';
  else if (riskScore >= 50) this.satisfactionMetrics.churnRisk = 'HIGH';
  else if (riskScore >= 30) this.satisfactionMetrics.churnRisk = 'MEDIUM';
  else this.satisfactionMetrics.churnRisk = 'LOW';
};

module.exports = mongoose.model('CustomerAnalytics', customerAnalyticsSchema);