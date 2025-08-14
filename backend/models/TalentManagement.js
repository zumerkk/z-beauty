const mongoose = require('mongoose');

// Advanced talent management and human capital development system for enterprise-level HR
const talentManagementSchema = new mongoose.Schema({
  // Talent Profile Identification
  talentId: {
    type: String,
    required: true,
    unique: true
  },
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Personal and Professional Profile
  profile: {
    personal: {
      full_name: String,
      employee_number: String,
      hire_date: Date,
      department: String,
      position: String,
      level: {
        type: String,
        enum: ['entry', 'junior', 'mid', 'senior', 'lead', 'manager', 'director', 'executive']
      },
      employment_type: {
        type: String,
        enum: ['full-time', 'part-time', 'contract', 'intern', 'consultant']
      },
      location: String,
      manager: {
        id: mongoose.Schema.Types.ObjectId,
        name: String,
        email: String
      },
      direct_reports: [{
        id: mongoose.Schema.Types.ObjectId,
        name: String,
        position: String
      }]
    },
    
    demographics: {
      age_group: String,
      gender: String,
      education: [{
        degree: String,
        field: String,
        institution: String,
        graduation_year: Number,
        gpa: Number
      }],
      certifications: [{
        name: String,
        issuer: String,
        issue_date: Date,
        expiry_date: Date,
        credential_id: String,
        status: String
      }],
      languages: [{
        language: String,
        proficiency: {
          type: String,
          enum: ['basic', 'intermediate', 'advanced', 'native']
        },
        certified: Boolean
      }]
    },
    
    contact: {
      email: String,
      phone: String,
      emergency_contact: {
        name: String,
        relationship: String,
        phone: String
      }
    }
  },
  
  // Skills and Competencies
  skills: {
    technical: [{
      skill: String,
      category: String,
      level: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'expert']
      },
      proficiency_score: {
        type: Number,
        min: 0,
        max: 100
      },
      last_assessed: Date,
      assessor: String,
      evidence: [String],
      development_plan: String,
      target_level: String,
      target_date: Date,
      learning_resources: [String]
    }],
    
    soft_skills: [{
      skill: String,
      level: String,
      proficiency_score: Number,
      last_assessed: Date,
      assessor: String,
      behavioral_indicators: [String],
      development_areas: [String],
      improvement_plan: String
    }],
    
    leadership: [{
      competency: String,
      level: String,
      proficiency_score: Number,
      last_assessed: Date,
      assessor: String,
      examples: [String],
      development_needs: [String],
      coaching_plan: String
    }],
    
    domain_expertise: [{
      domain: String,
      specialization: String,
      level: String,
      proficiency_score: Number,
      years_experience: Number,
      certifications: [String],
      projects: [String],
      recognition: [String]
    }],
    
    skill_gaps: [{
      skill: String,
      current_level: String,
      required_level: String,
      gap_score: Number,
      priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      },
      development_plan: String,
      timeline: String,
      resources: [String],
      mentor: String
    }]
  },
  
  // Performance Management
  performance: {
    current_period: {
      period: String,
      start_date: Date,
      end_date: Date,
      status: {
        type: String,
        enum: ['planning', 'in-progress', 'review', 'completed']
      }
    },
    
    goals: [{
      id: String,
      title: String,
      description: String,
      category: {
        type: String,
        enum: ['performance', 'development', 'behavioral', 'strategic']
      },
      priority: String,
      weight: Number,
      target_date: Date,
      status: String,
      progress: Number,
      metrics: [{
        metric: String,
        target: Number,
        current: Number,
        unit: String
      }],
      milestones: [{
        milestone: String,
        date: Date,
        status: String,
        notes: String
      }],
      manager_notes: String,
      employee_notes: String,
      final_rating: Number,
      achievement_level: String
    }],
    
    reviews: [{
      period: String,
      type: {
        type: String,
        enum: ['annual', 'mid-year', 'quarterly', 'project-based', '360-degree']
      },
      review_date: Date,
      reviewer: {
        id: mongoose.Schema.Types.ObjectId,
        name: String,
        role: String
      },
      overall_rating: Number,
      category_ratings: [{
        category: String,
        rating: Number,
        comments: String
      }],
      strengths: [String],
      development_areas: [String],
      achievements: [String],
      feedback: {
        manager_feedback: String,
        peer_feedback: [String],
        subordinate_feedback: [String],
        customer_feedback: [String]
      },
      development_plan: String,
      career_discussion: String,
      next_steps: [String],
      employee_comments: String,
      status: String
    }],
    
    feedback: [{
      date: Date,
      type: {
        type: String,
        enum: ['formal', 'informal', 'peer', 'upward', 'customer']
      },
      source: {
        id: mongoose.Schema.Types.ObjectId,
        name: String,
        role: String
      },
      category: String,
      feedback: String,
      rating: Number,
      action_items: [String],
      follow_up_date: Date,
      status: String
    }],
    
    recognition: [{
      date: Date,
      type: {
        type: String,
        enum: ['peer-nomination', 'manager-recognition', 'customer-appreciation', 'achievement-award']
      },
      title: String,
      description: String,
      nominator: String,
      category: String,
      impact: String,
      visibility: String,
      reward: {
        type: String,
        value: Number,
        description: String
      }
    }]
  },
  
  // Career Development
  career: {
    aspirations: {
      short_term: [String],
      long_term: [String],
      preferred_roles: [String],
      preferred_departments: [String],
      geographic_preferences: [String],
      work_style_preferences: [String]
    },
    
    career_path: {
      current_track: String,
      possible_tracks: [String],
      next_roles: [{
        role: String,
        department: String,
        level: String,
        readiness: String,
        timeline: String,
        requirements: [String],
        development_needs: [String]
      }],
      lateral_opportunities: [String],
      stretch_assignments: [String]
    },
    
    succession_planning: {
      is_successor: Boolean,
      successor_for: [{
        position: String,
        readiness: String,
        development_plan: String,
        timeline: String
      }],
      has_successors: Boolean,
      successors: [{
        employee_id: mongoose.Schema.Types.ObjectId,
        name: String,
        readiness: String,
        development_plan: String
      }],
      key_person_risk: String,
      knowledge_transfer_plan: String
    },
    
    mobility: {
      internal_moves: [{
        date: Date,
        from_position: String,
        to_position: String,
        from_department: String,
        to_department: String,
        reason: String,
        success_rating: Number
      }],
      willingness_to_relocate: Boolean,
      preferred_locations: [String],
      international_assignment: {
        interested: Boolean,
        experience: [String],
        preferences: [String]
      }
    }
  },
  
  // Learning and Development
  learning: {
    learning_style: {
      preferred_methods: [String],
      pace: String,
      environment: String,
      motivation: [String]
    },
    
    training_history: [{
      program: String,
      provider: String,
      type: {
        type: String,
        enum: ['internal', 'external', 'online', 'certification', 'conference', 'workshop']
      },
      start_date: Date,
      end_date: Date,
      duration: Number, // hours
      cost: Number,
      completion_status: String,
      score: Number,
      feedback: String,
      application: String,
      roi_assessment: String
    }],
    
    current_learning: [{
      program: String,
      type: String,
      start_date: Date,
      expected_completion: Date,
      progress: Number,
      time_invested: Number,
      challenges: [String],
      support_needed: [String]
    }],
    
    development_plan: {
      objectives: [String],
      timeline: String,
      activities: [{
        activity: String,
        type: String,
        timeline: String,
        resources: String,
        success_criteria: String,
        status: String,
        completion_date: Date,
        outcome: String
      }],
      mentoring: {
        has_mentor: Boolean,
        mentor: {
          id: mongoose.Schema.Types.ObjectId,
          name: String,
          expertise: [String]
        },
        is_mentor: Boolean,
        mentees: [{
          id: mongoose.Schema.Types.ObjectId,
          name: String,
          focus_areas: [String]
        }],
        mentoring_goals: [String],
        meeting_frequency: String
      },
      coaching: {
        has_coach: Boolean,
        coach: {
          name: String,
          type: String,
          specialization: [String]
        },
        coaching_goals: [String],
        sessions_completed: Number,
        progress: String
      }
    },
    
    learning_budget: {
      annual_budget: Number,
      spent: Number,
      remaining: Number,
      planned_expenses: [{
        item: String,
        cost: Number,
        timeline: String,
        approval_status: String
      }]
    }
  },
  
  // Engagement and Retention
  engagement: {
    satisfaction: {
      overall_score: Number,
      last_survey_date: Date,
      dimensions: [{
        dimension: String,
        score: Number,
        benchmark: Number,
        trend: String
      }],
      comments: String,
      action_items: [String]
    },
    
    motivation: {
      drivers: [String],
      demotivators: [String],
      engagement_level: String,
      energy_level: String,
      commitment_level: String
    },
    
    retention: {
      flight_risk: {
        level: {
          type: String,
          enum: ['low', 'medium', 'high', 'critical']
        },
        factors: [String],
        indicators: [String],
        mitigation_plan: String,
        last_assessment: Date
      },
      retention_factors: [String],
      stay_interview: {
        last_date: Date,
        key_insights: [String],
        action_items: [String],
        next_date: Date
      }
    },
    
    work_life_balance: {
      satisfaction_score: Number,
      flexibility_needs: [String],
      stress_level: String,
      support_needed: [String],
      wellness_participation: [String]
    }
  },
  
  // Compensation and Benefits
  compensation: {
    current: {
      base_salary: Number,
      currency: String,
      pay_grade: String,
      pay_range: {
        min: Number,
        mid: Number,
        max: Number
      },
      position_in_range: Number,
      last_increase: {
        date: Date,
        amount: Number,
        percentage: Number,
        reason: String
      }
    },
    
    variable_pay: {
      bonus_target: Number,
      commission_rate: Number,
      incentive_plans: [String],
      last_payout: {
        period: String,
        amount: Number,
        achievement: Number
      }
    },
    
    equity: {
      stock_options: Number,
      vesting_schedule: String,
      vested_amount: Number,
      unvested_amount: Number,
      exercise_price: Number
    },
    
    benefits: {
      health_insurance: String,
      retirement_plan: String,
      vacation_days: Number,
      sick_days: Number,
      other_benefits: [String],
      benefit_value: Number
    },
    
    market_analysis: {
      market_position: String,
      benchmark_salary: Number,
      pay_equity: String,
      next_review_date: Date,
      adjustment_recommendation: String
    }
  },
  
  // Analytics and Insights
  analytics: {
    potential_assessment: {
      overall_potential: String,
      leadership_potential: String,
      technical_potential: String,
      growth_trajectory: String,
      readiness_for_promotion: String,
      development_priority: String
    },
    
    performance_trends: [{
      period: String,
      rating: Number,
      trend: String,
      factors: [String]
    }],
    
    skill_development: {
      learning_velocity: Number,
      skill_acquisition_rate: Number,
      application_success: Number,
      development_roi: Number
    },
    
    predictive: {
      promotion_probability: Number,
      retention_probability: Number,
      performance_forecast: Number,
      development_success: Number,
      leadership_readiness: Number
    },
    
    benchmarking: {
      peer_comparison: [{
        metric: String,
        employee_value: Number,
        peer_average: Number,
        percentile: Number
      }],
      industry_comparison: [{
        metric: String,
        employee_value: Number,
        industry_average: Number,
        percentile: Number
      }]
    }
  },
  
  // Diversity and Inclusion
  diversity: {
    demographics: {
      gender: String,
      ethnicity: String,
      age_group: String,
      disability_status: String,
      veteran_status: String,
      sexual_orientation: String,
      gender_identity: String
    },
    
    inclusion_metrics: {
      belonging_score: Number,
      psychological_safety: Number,
      voice_and_influence: Number,
      career_advancement: Number,
      bias_experiences: [String]
    },
    
    participation: {
      erg_membership: [String], // Employee Resource Groups
      diversity_training: [String],
      mentoring_programs: [String],
      leadership_programs: [String]
    }
  },
  
  // Compliance and Legal
  compliance: {
    background_check: {
      completed: Boolean,
      date: Date,
      status: String,
      expiry: Date
    },
    
    certifications_required: [{
      certification: String,
      status: String,
      expiry_date: Date,
      renewal_required: Boolean
    }],
    
    training_compliance: [{
      training: String,
      required: Boolean,
      completed: Boolean,
      completion_date: Date,
      expiry_date: Date,
      status: String
    }],
    
    policy_acknowledgments: [{
      policy: String,
      version: String,
      acknowledged: Boolean,
      date: Date
    }]
  },
  
  // Metadata and Lifecycle
  metadata: {
    version: {
      type: String,
      default: '1.0.0'
    },
    data_quality: {
      completeness: Number,
      accuracy: Number,
      timeliness: Number,
      consistency: Number
    },
    last_updated: Date,
    updated_by: String,
    data_sources: [String],
    tags: [String],
    notes: String
  },
  
  // Lifecycle Management
  lifecycle: {
    created_at: {
      type: Date,
      default: Date.now
    },
    updated_at: Date,
    status: {
      type: String,
      enum: ['active', 'inactive', 'terminated', 'on-leave'],
      default: 'active'
    },
    is_active: {
      type: Boolean,
      default: true
    },
    termination: {
      date: Date,
      reason: String,
      type: String,
      exit_interview: {
        completed: Boolean,
        feedback: String,
        recommendations: [String]
      }
    }
  }
}, {
  timestamps: true,
  collection: 'talent_management'
});

// Indexes for performance
talentManagementSchema.index({ talentId: 1 }, { unique: true });
talentManagementSchema.index({ employeeId: 1 }, { unique: true });
talentManagementSchema.index({ 'profile.personal.department': 1 });
talentManagementSchema.index({ 'profile.personal.position': 1 });
talentManagementSchema.index({ 'profile.personal.level': 1 });
talentManagementSchema.index({ 'performance.reviews.overall_rating': -1 });
talentManagementSchema.index({ 'analytics.potential_assessment.overall_potential': 1 });
talentManagementSchema.index({ 'engagement.retention.flight_risk.level': 1 });
talentManagementSchema.index({ 'lifecycle.status': 1, 'lifecycle.is_active': 1 });

// Virtual for overall talent score
talentManagementSchema.virtual('talentScore').get(function() {
  const weights = {
    performance: 0.3,
    potential: 0.25,
    engagement: 0.2,
    skills: 0.15,
    leadership: 0.1
  };
  
  // Calculate component scores
  const performanceScore = this.performance.reviews.length > 0 ? 
    this.performance.reviews[this.performance.reviews.length - 1].overall_rating * 10 : 50;
  
  const potentialScore = this.analytics.potential_assessment.overall_potential === 'high' ? 90 :
    this.analytics.potential_assessment.overall_potential === 'medium' ? 70 : 50;
  
  const engagementScore = this.engagement.satisfaction.overall_score || 50;
  
  const skillsScore = this.skills.technical.reduce((sum, skill) => {
    return sum + skill.proficiency_score;
  }, 0) / (this.skills.technical.length || 1);
  
  const leadershipScore = this.skills.leadership.reduce((sum, comp) => {
    return sum + comp.proficiency_score;
  }, 0) / (this.skills.leadership.length || 1);
  
  return (
    performanceScore * weights.performance +
    potentialScore * weights.potential +
    engagementScore * weights.engagement +
    skillsScore * weights.skills +
    leadershipScore * weights.leadership
  );
});

// Virtual for talent category
talentManagementSchema.virtual('talentCategory').get(function() {
  const score = this.talentScore;
  const potential = this.analytics.potential_assessment.overall_potential;
  
  if (score >= 80 && potential === 'high') return 'top-talent';
  if (score >= 70 && potential === 'high') return 'high-potential';
  if (score >= 70) return 'high-performer';
  if (score >= 50) return 'solid-performer';
  return 'developing-talent';
});

// Static methods
talentManagementSchema.statics.findByDepartment = function(department, options = {}) {
  const query = {
    'profile.personal.department': department,
    'lifecycle.is_active': true
  };
  
  if (options.level) query['profile.personal.level'] = options.level;
  if (options.position) query['profile.personal.position'] = options.position;
  
  return this.find(query)
    .sort({ 'performance.reviews.overall_rating': -1 })
    .limit(options.limit || 50);
};

talentManagementSchema.statics.getTalentAnalytics = function(timeframe = 'quarterly') {
  const startDate = new Date();
  if (timeframe === 'monthly') {
    startDate.setMonth(startDate.getMonth() - 1);
  } else if (timeframe === 'quarterly') {
    startDate.setMonth(startDate.getMonth() - 3);
  } else if (timeframe === 'yearly') {
    startDate.setFullYear(startDate.getFullYear() - 1);
  }
  
  return this.aggregate([
    {
      $match: {
        'lifecycle.is_active': true
      }
    },
    {
      $group: {
        _id: null,
        totalEmployees: { $sum: 1 },
        avgTalentScore: { $avg: '$talentScore' },
        avgEngagement: { $avg: '$engagement.satisfaction.overall_score' },
        highPotential: {
          $sum: {
            $cond: [{ $eq: ['$analytics.potential_assessment.overall_potential', 'high'] }, 1, 0]
          }
        },
        flightRisk: {
          $sum: {
            $cond: [{ $in: ['$engagement.retention.flight_risk.level', ['high', 'critical']] }, 1, 0]
          }
        },
        avgPerformance: {
          $avg: {
            $arrayElemAt: ['$performance.reviews.overall_rating', -1]
          }
        }
      }
    }
  ]);
};

talentManagementSchema.statics.findSuccessionCandidates = function(position) {
  return this.find({
    'career.succession_planning.successor_for.position': position,
    'lifecycle.is_active': true
  }).sort({ 'career.succession_planning.successor_for.readiness': -1 });
};

talentManagementSchema.statics.findHighPotentialTalent = function() {
  return this.find({
    'analytics.potential_assessment.overall_potential': 'high',
    'lifecycle.is_active': true
  }).sort({ talentScore: -1 });
};

talentManagementSchema.statics.findAtRiskTalent = function() {
  return this.find({
    'engagement.retention.flight_risk.level': { $in: ['high', 'critical'] },
    'lifecycle.is_active': true
  }).sort({ 'engagement.retention.flight_risk.level': -1 });
};

// Instance methods
talentManagementSchema.methods.addPerformanceReview = function(reviewData) {
  this.performance.reviews.push({
    ...reviewData,
    review_date: new Date()
  });
  
  this.updatePotentialAssessment();
  return this.save();
};

talentManagementSchema.methods.updateSkillProficiency = function(skillType, skillName, newScore, assessor) {
  const skillArray = this.skills[skillType];
  const skill = skillArray.find(s => s.skill === skillName);
  
  if (skill) {
    skill.proficiency_score = newScore;
    skill.last_assessed = new Date();
    skill.assessor = assessor;
    
    // Update level based on score
    if (newScore >= 90) skill.level = 'expert';
    else if (newScore >= 75) skill.level = 'advanced';
    else if (newScore >= 50) skill.level = 'intermediate';
    else skill.level = 'beginner';
  }
  
  return this.save();
};

talentManagementSchema.methods.updatePotentialAssessment = function() {
  const latestReview = this.performance.reviews[this.performance.reviews.length - 1];
  const avgSkillScore = this.skills.technical.reduce((sum, skill) => {
    return sum + skill.proficiency_score;
  }, 0) / (this.skills.technical.length || 1);
  
  const leadershipScore = this.skills.leadership.reduce((sum, comp) => {
    return sum + comp.proficiency_score;
  }, 0) / (this.skills.leadership.length || 1);
  
  const performanceScore = latestReview ? latestReview.overall_rating : 3;
  const engagementScore = this.engagement.satisfaction.overall_score || 50;
  
  // Simple potential calculation
  const potentialScore = (
    performanceScore * 0.3 +
    (avgSkillScore / 10) * 0.25 +
    (leadershipScore / 10) * 0.25 +
    (engagementScore / 10) * 0.2
  );
  
  if (potentialScore >= 4) {
    this.analytics.potential_assessment.overall_potential = 'high';
  } else if (potentialScore >= 3) {
    this.analytics.potential_assessment.overall_potential = 'medium';
  } else {
    this.analytics.potential_assessment.overall_potential = 'low';
  }
  
  return this.save();
};

talentManagementSchema.methods.addTraining = function(trainingData) {
  this.learning.training_history.push({
    ...trainingData,
    start_date: new Date()
  });
  
  // Update learning budget
  if (trainingData.cost) {
    this.learning.learning_budget.spent += trainingData.cost;
    this.learning.learning_budget.remaining -= trainingData.cost;
  }
  
  return this.save();
};

talentManagementSchema.methods.updateFlightRisk = function() {
  const factors = [];
  let riskScore = 0;
  
  // Analyze various factors
  if (this.engagement.satisfaction.overall_score < 60) {
    factors.push('Low engagement');
    riskScore += 30;
  }
  
  if (this.performance.reviews.length > 0) {
    const latestRating = this.performance.reviews[this.performance.reviews.length - 1].overall_rating;
    if (latestRating < 3) {
      factors.push('Low performance rating');
      riskScore += 20;
    }
  }
  
  if (this.compensation.market_analysis.market_position === 'below') {
    factors.push('Below market compensation');
    riskScore += 25;
  }
  
  if (this.career.aspirations.short_term.length === 0) {
    factors.push('Unclear career path');
    riskScore += 15;
  }
  
  // Determine risk level
  let riskLevel = 'low';
  if (riskScore >= 70) riskLevel = 'critical';
  else if (riskScore >= 50) riskLevel = 'high';
  else if (riskScore >= 30) riskLevel = 'medium';
  
  this.engagement.retention.flight_risk = {
    level: riskLevel,
    factors: factors,
    indicators: [],
    mitigation_plan: this.generateMitigationPlan(factors),
    last_assessment: new Date()
  };
  
  return this.save();
};

talentManagementSchema.methods.generateMitigationPlan = function(riskFactors) {
  const plans = [];
  
  if (riskFactors.includes('Low engagement')) {
    plans.push('Schedule stay interview and career discussion');
  }
  if (riskFactors.includes('Below market compensation')) {
    plans.push('Review compensation and consider adjustment');
  }
  if (riskFactors.includes('Unclear career path')) {
    plans.push('Develop clear career development plan');
  }
  
  return plans.join('; ');
};

talentManagementSchema.methods.addGoal = function(goalData) {
  this.performance.goals.push({
    id: `goal_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    status: 'active',
    progress: 0,
    ...goalData
  });
  return this.save();
};

talentManagementSchema.methods.updateGoalProgress = function(goalId, progress, notes) {
  const goal = this.performance.goals.find(g => g.id === goalId);
  if (goal) {
    goal.progress = progress;
    if (notes) goal.employee_notes = notes;
    
    if (progress >= 100) {
      goal.status = 'completed';
    } else if (progress > 0) {
      goal.status = 'in-progress';
    }
  }
  return this.save();
};

// Pre-save middleware
talentManagementSchema.pre('save', function(next) {
  this.lifecycle.updated_at = new Date();
  
  // Auto-generate talent ID if not present
  if (!this.talentId) {
    this.talentId = `tal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Update metadata
  this.metadata.last_updated = new Date();
  
  next();
});

module.exports = mongoose.model('TalentManagement', talentManagementSchema);