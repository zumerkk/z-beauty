const mongoose = require('mongoose');

// Advanced staff performance management system for enterprise-level HR analytics
const staffPerformanceSchema = new mongoose.Schema({
  // Performance Record Identification
  performanceId: {
    type: String,
    required: true,
    unique: true
  },
  
  // Staff Information
  staff: {
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    employeeId: String,
    name: String,
    position: String,
    department: String,
    hireDate: Date,
    currentSalary: Number,
    workType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'freelance'],
      default: 'full-time'
    }
  },
  
  // Performance Period
  period: {
    type: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom'],
      required: true
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    workingDays: Number,
    workingHours: Number
  },
  
  // Productivity Metrics
  productivity: {
    appointments: {
      scheduled: Number,
      completed: Number,
      cancelled: Number,
      noShow: Number,
      rescheduled: Number,
      completionRate: Number,
      averageDuration: Number, // minutes
      onTimeStart: Number,
      onTimeFinish: Number,
      punctualityScore: Number
    },
    services: {
      totalServices: Number,
      uniqueServices: Number,
      averageServiceTime: Number,
      serviceEfficiency: Number,
      setupTime: Number,
      cleanupTime: Number,
      downtimeReasons: [{
        reason: String,
        duration: Number, // minutes
        frequency: Number,
        impact: {
          type: String,
          enum: ['low', 'medium', 'high']
        }
      }]
    },
    utilization: {
      scheduledHours: Number,
      workedHours: Number,
      billableHours: Number,
      utilizationRate: Number,
      idleTime: Number,
      breakTime: Number,
      overtimeHours: Number,
      efficiency: Number
    },
    quality: {
      errorRate: Number,
      reworkRate: Number,
      qualityScore: Number,
      consistencyScore: Number,
      improvementRate: Number
    }
  },
  
  // Financial Performance
  financial: {
    revenue: {
      total: Number,
      services: Number,
      products: Number,
      tips: Number,
      commissions: Number,
      bonuses: Number,
      revenuePerHour: Number,
      revenuePerAppointment: Number,
      targetRevenue: Number,
      revenueAchievement: Number
    },
    costs: {
      salary: Number,
      benefits: Number,
      training: Number,
      equipment: Number,
      supplies: Number,
      overhead: Number,
      totalCost: Number
    },
    profitability: {
      grossProfit: Number,
      netProfit: Number,
      profitMargin: Number,
      roi: Number,
      costPerAppointment: Number,
      profitPerHour: Number
    },
    sales: {
      upsells: {
        count: Number,
        value: Number,
        rate: Number,
        averageValue: Number
      },
      crossSells: {
        count: Number,
        value: Number,
        rate: Number,
        averageValue: Number
      },
      packages: {
        sold: Number,
        value: Number,
        conversionRate: Number
      },
      products: {
        sold: Number,
        value: Number,
        margin: Number
      }
    }
  },
  
  // Customer Satisfaction
  customerSatisfaction: {
    ratings: {
      average: Number,
      count: Number,
      distribution: {
        five: Number,
        four: Number,
        three: Number,
        two: Number,
        one: Number
      },
      trend: {
        type: String,
        enum: ['improving', 'stable', 'declining']
      }
    },
    reviews: {
      total: Number,
      positive: Number,
      negative: Number,
      neutral: Number,
      responseRate: Number,
      averageResponseTime: Number, // hours
      sentiment: {
        positive: Number,
        negative: Number,
        neutral: Number
      }
    },
    complaints: {
      count: Number,
      resolved: Number,
      pending: Number,
      averageResolutionTime: Number, // hours
      resolutionRate: Number,
      escalations: Number,
      categories: [{
        category: String,
        count: Number,
        severity: {
          type: String,
          enum: ['low', 'medium', 'high', 'critical']
        }
      }]
    },
    loyalty: {
      repeatCustomers: Number,
      repeatRate: Number,
      customerRetention: Number,
      referrals: {
        given: Number,
        converted: Number,
        conversionRate: Number
      },
      npsScore: Number
    }
  },
  
  // Skills and Competencies
  skills: {
    technical: [{
      skill: String,
      level: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'expert']
      },
      score: {
        type: Number,
        min: 1,
        max: 10
      },
      certified: Boolean,
      certificationDate: Date,
      lastAssessed: Date,
      improvement: {
        type: String,
        enum: ['significant', 'moderate', 'minimal', 'none', 'declining']
      }
    }],
    soft: [{
      skill: {
        type: String,
        enum: ['communication', 'teamwork', 'leadership', 'problem-solving',
               'time-management', 'adaptability', 'creativity', 'customer-service',
               'stress-management', 'attention-to-detail']
      },
      score: {
        type: Number,
        min: 1,
        max: 10
      },
      feedback: String,
      lastAssessed: Date,
      assessedBy: mongoose.Schema.Types.ObjectId
    }],
    languages: [{
      language: String,
      proficiency: {
        type: String,
        enum: ['basic', 'conversational', 'fluent', 'native']
      },
      customerBenefit: Boolean
    }],
    specializations: [{
      area: String,
      level: {
        type: String,
        enum: ['basic', 'intermediate', 'advanced', 'specialist']
      },
      demandLevel: {
        type: String,
        enum: ['low', 'medium', 'high']
      },
      revenueImpact: Number
    }]
  },
  
  // Training and Development
  training: {
    completed: [{
      courseId: String,
      courseName: String,
      provider: String,
      completionDate: Date,
      score: Number,
      certificateUrl: String,
      cost: Number,
      duration: Number, // hours
      category: {
        type: String,
        enum: ['technical', 'soft-skills', 'safety', 'compliance', 'leadership']
      },
      impact: {
        skillImprovement: Number,
        performanceImprovement: Number,
        customerSatisfactionImprovement: Number
      }
    }],
    planned: [{
      courseId: String,
      courseName: String,
      provider: String,
      scheduledDate: Date,
      estimatedCost: Number,
      priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      },
      reason: String,
      expectedOutcome: String
    }],
    budget: {
      allocated: Number,
      spent: Number,
      remaining: Number,
      roi: Number
    },
    goals: [{
      goal: String,
      targetDate: Date,
      progress: Number,
      status: {
        type: String,
        enum: ['not-started', 'in-progress', 'completed', 'overdue']
      }
    }]
  },
  
  // Attendance and Punctuality
  attendance: {
    scheduled: {
      days: Number,
      hours: Number
    },
    actual: {
      days: Number,
      hours: Number
    },
    absences: {
      sick: Number,
      vacation: Number,
      personal: Number,
      unauthorized: Number,
      total: Number
    },
    tardiness: {
      instances: Number,
      totalMinutes: Number,
      averageDelay: Number,
      pattern: String
    },
    overtime: {
      hours: Number,
      approved: Number,
      unauthorized: Number,
      cost: Number
    },
    attendanceRate: Number,
    punctualityScore: Number,
    reliabilityScore: Number
  },
  
  // Team Collaboration
  teamwork: {
    collaboration: {
      projectsParticipated: Number,
      leadershipRoles: Number,
      mentoring: {
        mentees: Number,
        hours: Number,
        effectiveness: Number
      },
      knowledgeSharing: {
        sessions: Number,
        topics: [String],
        feedback: Number
      }
    },
    communication: {
      meetingParticipation: Number,
      contributionQuality: Number,
      conflictResolution: Number,
      feedbackGiven: Number,
      feedbackReceived: Number
    },
    support: {
      helpProvided: Number,
      helpReceived: Number,
      coverageProvided: Number,
      teamSupport: Number
    },
    teamRating: {
      byPeers: Number,
      bySubordinates: Number,
      bySupervisors: Number,
      overall: Number
    }
  },
  
  // Innovation and Improvement
  innovation: {
    suggestions: {
      submitted: Number,
      implemented: Number,
      implementationRate: Number,
      impact: [{
        suggestion: String,
        category: {
          type: String,
          enum: ['process', 'service', 'cost-saving', 'revenue', 'customer-experience']
        },
        impact: {
          type: String,
          enum: ['low', 'medium', 'high']
        },
        value: Number,
        status: {
          type: String,
          enum: ['pending', 'approved', 'implemented', 'rejected']
        }
      }]
    },
    processImprovements: {
      identified: Number,
      implemented: Number,
      timeSaved: Number, // hours
      costSaved: Number,
      qualityImprovement: Number
    },
    creativity: {
      score: Number,
      projects: Number,
      recognition: Number
    }
  },
  
  // Goals and Objectives
  goals: {
    individual: [{
      goalId: String,
      description: String,
      category: {
        type: String,
        enum: ['revenue', 'customer-satisfaction', 'skill-development',
               'efficiency', 'quality', 'teamwork', 'innovation']
      },
      target: Number,
      current: Number,
      unit: String,
      deadline: Date,
      priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      },
      status: {
        type: String,
        enum: ['not-started', 'in-progress', 'at-risk', 'completed', 'overdue']
      },
      progress: Number,
      milestones: [{
        description: String,
        targetDate: Date,
        completed: Boolean,
        completedDate: Date
      }]
    }],
    team: [{
      goalId: String,
      description: String,
      contribution: Number,
      role: String,
      status: String
    }],
    company: [{
      goalId: String,
      description: String,
      contribution: Number,
      alignment: Number
    }]
  },
  
  // Performance Reviews
  reviews: [{
    reviewId: String,
    type: {
      type: String,
      enum: ['quarterly', 'annual', 'probation', 'promotion', 'disciplinary']
    },
    reviewDate: Date,
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    scores: {
      overall: Number,
      productivity: Number,
      quality: Number,
      teamwork: Number,
      communication: Number,
      leadership: Number,
      innovation: Number,
      customerService: Number
    },
    strengths: [String],
    areasForImprovement: [String],
    actionPlan: [{
      action: String,
      deadline: Date,
      responsible: String,
      status: String
    }],
    careerDiscussion: {
      aspirations: String,
      nextRole: String,
      timeline: String,
      requiredSkills: [String],
      developmentPlan: String
    },
    rating: {
      type: String,
      enum: ['exceeds-expectations', 'meets-expectations', 'below-expectations', 'unsatisfactory']
    },
    recommendation: {
      type: String,
      enum: ['promotion', 'salary-increase', 'bonus', 'training', 'pip', 'no-action']
    }
  }],
  
  // Recognition and Rewards
  recognition: {
    awards: [{
      awardId: String,
      name: String,
      category: String,
      date: Date,
      reason: String,
      value: Number,
      giver: mongoose.Schema.Types.ObjectId
    }],
    achievements: [{
      achievement: String,
      date: Date,
      category: String,
      impact: String,
      recognition: String
    }],
    bonuses: [{
      type: {
        type: String,
        enum: ['performance', 'sales', 'customer-satisfaction', 'innovation', 'retention']
      },
      amount: Number,
      date: Date,
      reason: String,
      period: String
    }],
    promotions: [{
      fromPosition: String,
      toPosition: String,
      date: Date,
      salaryIncrease: Number,
      reason: String
    }]
  },
  
  // Development Areas
  development: {
    strengths: [{
      area: String,
      level: {
        type: String,
        enum: ['developing', 'competent', 'proficient', 'expert']
      },
      evidence: String,
      leverageOpportunities: [String]
    }],
    improvements: [{
      area: String,
      currentLevel: String,
      targetLevel: String,
      priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      },
      actionPlan: String,
      timeline: String,
      resources: [String],
      progress: Number,
      mentor: mongoose.Schema.Types.ObjectId
    }],
    careerPath: {
      currentLevel: String,
      nextLevel: String,
      timeToPromotion: Number, // months
      readinessScore: Number,
      gaps: [String],
      developmentPlan: String
    }
  },
  
  // Analytics and Insights
  analytics: {
    trends: {
      productivity: {
        type: String,
        enum: ['improving', 'stable', 'declining']
      },
      quality: {
        type: String,
        enum: ['improving', 'stable', 'declining']
      },
      customerSatisfaction: {
        type: String,
        enum: ['improving', 'stable', 'declining']
      },
      revenue: {
        type: String,
        enum: ['improving', 'stable', 'declining']
      }
    },
    predictions: {
      nextQuarterRevenue: Number,
      promotionReadiness: Number,
      retentionRisk: {
        type: String,
        enum: ['low', 'medium', 'high']
      },
      burnoutRisk: {
        type: String,
        enum: ['low', 'medium', 'high']
      }
    },
    benchmarks: {
      departmentRanking: Number,
      companyRanking: Number,
      industryComparison: String,
      peerComparison: Number
    },
    insights: [{
      category: String,
      insight: String,
      confidence: Number,
      actionable: Boolean,
      priority: String
    }]
  },
  
  // Metadata and Lifecycle
  metadata: {
    calculatedBy: {
      type: String,
      enum: ['system', 'manual', 'hybrid']
    },
    dataQuality: {
      completeness: Number,
      accuracy: Number,
      timeliness: Number
    },
    lastCalculated: Date,
    nextCalculation: Date,
    version: {
      type: String,
      default: '1.0.0'
    },
    tags: [String],
    notes: String
  },
  
  // Lifecycle Management
  lifecycle: {
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    lastReviewedAt: Date,
    lastReviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    isActive: {
      type: Boolean,
      default: true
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
  collection: 'staff_performance'
});

// Indexes for performance
staffPerformanceSchema.index({ performanceId: 1 }, { unique: true });
staffPerformanceSchema.index({ 'staff.staffId': 1, 'period.startDate': -1 });
staffPerformanceSchema.index({ 'period.type': 1, 'period.startDate': -1 });
staffPerformanceSchema.index({ 'financial.revenue.total': -1 });
staffPerformanceSchema.index({ 'customerSatisfaction.ratings.average': -1 });
staffPerformanceSchema.index({ 'productivity.utilization.utilizationRate': -1 });
staffPerformanceSchema.index({ 'lifecycle.isActive': 1, 'lifecycle.isArchived': 1 });
staffPerformanceSchema.index({ 'staff.department': 1, 'staff.position': 1 });

// Virtual for overall performance score
staffPerformanceSchema.virtual('overallScore').get(function() {
  const weights = {
    productivity: 0.25,
    financial: 0.25,
    customerSatisfaction: 0.20,
    teamwork: 0.15,
    innovation: 0.10,
    attendance: 0.05
  };
  
  const scores = {
    productivity: (this.productivity.utilization.utilizationRate || 0),
    financial: Math.min((this.financial.revenue.revenueAchievement || 0), 100),
    customerSatisfaction: (this.customerSatisfaction.ratings.average || 0) * 20,
    teamwork: (this.teamwork.teamRating.overall || 0) * 10,
    innovation: (this.innovation.creativity.score || 0) * 10,
    attendance: (this.attendance.attendanceRate || 0)
  };
  
  return Object.keys(weights).reduce((total, key) => {
    return total + (scores[key] * weights[key]);
  }, 0);
});

// Virtual for performance grade
staffPerformanceSchema.virtual('performanceGrade').get(function() {
  const score = this.overallScore;
  if (score >= 90) return 'A+';
  if (score >= 85) return 'A';
  if (score >= 80) return 'B+';
  if (score >= 75) return 'B';
  if (score >= 70) return 'C+';
  if (score >= 65) return 'C';
  if (score >= 60) return 'D';
  return 'F';
});

// Static methods
staffPerformanceSchema.statics.findByStaff = function(staffId, limit = 12) {
  return this.find({
    'staff.staffId': staffId,
    'lifecycle.isArchived': false
  })
  .sort({ 'period.startDate': -1 })
  .limit(limit);
};

staffPerformanceSchema.statics.findTopPerformers = function(period, limit = 10) {
  const query = {
    'period.type': period,
    'lifecycle.isActive': true
  };
  
  return this.find(query)
    .sort({ 'financial.revenue.total': -1 })
    .limit(limit);
};

staffPerformanceSchema.statics.getDepartmentAnalytics = function(department, startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        'staff.department': department,
        'period.startDate': { $gte: startDate },
        'period.endDate': { $lte: endDate },
        'lifecycle.isActive': true
      }
    },
    {
      $group: {
        _id: '$staff.position',
        count: { $sum: 1 },
        avgRevenue: { $avg: '$financial.revenue.total' },
        avgSatisfaction: { $avg: '$customerSatisfaction.ratings.average' },
        avgUtilization: { $avg: '$productivity.utilization.utilizationRate' },
        totalRevenue: { $sum: '$financial.revenue.total' }
      }
    },
    {
      $sort: { avgRevenue: -1 }
    }
  ]);
};

staffPerformanceSchema.statics.getPerformanceTrends = function(staffId, months = 12) {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months);
  
  return this.find({
    'staff.staffId': staffId,
    'period.startDate': { $gte: startDate },
    'lifecycle.isActive': true
  })
  .sort({ 'period.startDate': 1 })
  .select('period financial.revenue customerSatisfaction.ratings productivity.utilization');
};

// Instance methods
staffPerformanceSchema.methods.calculateOverallScore = function() {
  // This would contain more sophisticated calculation logic
  return this.overallScore;
};

staffPerformanceSchema.methods.addGoal = function(goalData) {
  this.goals.individual.push({
    goalId: `goal_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    ...goalData,
    progress: 0,
    status: 'not-started'
  });
  return this.save();
};

staffPerformanceSchema.methods.updateGoalProgress = function(goalId, progress, status) {
  const goal = this.goals.individual.find(g => g.goalId === goalId);
  if (goal) {
    goal.progress = progress;
    goal.current = (goal.target * progress) / 100;
    goal.status = status || goal.status;
    
    // Auto-update status based on progress and deadline
    if (progress >= 100) {
      goal.status = 'completed';
    } else if (new Date() > goal.deadline && progress < 100) {
      goal.status = 'overdue';
    } else if (progress < 50 && new Date() > new Date(goal.deadline.getTime() - 7 * 24 * 60 * 60 * 1000)) {
      goal.status = 'at-risk';
    }
  }
  return this.save();
};

staffPerformanceSchema.methods.addTraining = function(trainingData) {
  this.training.completed.push(trainingData);
  this.training.budget.spent += trainingData.cost || 0;
  this.training.budget.remaining = this.training.budget.allocated - this.training.budget.spent;
  return this.save();
};

staffPerformanceSchema.methods.addReview = function(reviewData) {
  this.reviews.push({
    reviewId: `rev_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    ...reviewData,
    reviewDate: new Date()
  });
  
  this.lifecycle.lastReviewedAt = new Date();
  this.lifecycle.lastReviewedBy = reviewData.reviewer;
  
  return this.save();
};

staffPerformanceSchema.methods.addRecognition = function(type, data) {
  if (type === 'award') {
    this.recognition.awards.push({
      awardId: `awd_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      ...data,
      date: new Date()
    });
  } else if (type === 'bonus') {
    this.recognition.bonuses.push({
      ...data,
      date: new Date()
    });
  } else if (type === 'achievement') {
    this.recognition.achievements.push({
      ...data,
      date: new Date()
    });
  }
  return this.save();
};

staffPerformanceSchema.methods.updateSkillLevel = function(skillType, skillName, newLevel, newScore) {
  const skillArray = this.skills[skillType];
  const skill = skillArray.find(s => s.skill === skillName);
  
  if (skill) {
    skill.level = newLevel;
    skill.score = newScore;
    skill.lastAssessed = new Date();
  } else {
    skillArray.push({
      skill: skillName,
      level: newLevel,
      score: newScore,
      lastAssessed: new Date()
    });
  }
  
  return this.save();
};

staffPerformanceSchema.methods.archive = function(reason) {
  this.lifecycle.isArchived = true;
  this.lifecycle.archivedAt = new Date();
  this.lifecycle.archivedReason = reason;
  this.lifecycle.isActive = false;
  return this.save();
};

// Pre-save middleware
staffPerformanceSchema.pre('save', function(next) {
  this.lifecycle.updatedAt = new Date();
  
  // Auto-generate performance ID if not present
  if (!this.performanceId) {
    this.performanceId = `perf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Calculate derived metrics
  if (this.productivity.appointments.scheduled > 0) {
    this.productivity.appointments.completionRate = 
      (this.productivity.appointments.completed / this.productivity.appointments.scheduled) * 100;
  }
  
  if (this.productivity.utilization.scheduledHours > 0) {
    this.productivity.utilization.utilizationRate = 
      (this.productivity.utilization.billableHours / this.productivity.utilization.scheduledHours) * 100;
  }
  
  if (this.financial.revenue.targetRevenue > 0) {
    this.financial.revenue.revenueAchievement = 
      (this.financial.revenue.total / this.financial.revenue.targetRevenue) * 100;
  }
  
  if (this.attendance.scheduled.days > 0) {
    this.attendance.attendanceRate = 
      (this.attendance.actual.days / this.attendance.scheduled.days) * 100;
  }
  
  next();
});

module.exports = mongoose.model('StaffPerformance', staffPerformanceSchema);