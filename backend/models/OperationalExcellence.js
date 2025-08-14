const mongoose = require('mongoose');

// Advanced operational excellence and process management system for enterprise-level operations
const operationalExcellenceSchema = new mongoose.Schema({
  // Operation Identification
  operationId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    maxlength: [200, 'Operation name cannot exceed 200 characters']
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  
  // Process Management
  processes: [{
    processId: String,
    name: String,
    category: {
      type: String,
      enum: ['core', 'support', 'management', 'customer-facing', 'back-office']
    },
    owner: {
      userId: mongoose.Schema.Types.ObjectId,
      name: String,
      role: String
    },
    description: String,
    objectives: [String],
    
    // Process Steps
    steps: [{
      stepId: String,
      name: String,
      description: String,
      sequence: Number,
      type: {
        type: String,
        enum: ['manual', 'automated', 'hybrid', 'decision-point', 'checkpoint']
      },
      duration: {
        planned: Number, // minutes
        actual: Number,
        variance: Number
      },
      resources: [{
        type: String,
        name: String,
        quantity: Number,
        cost: Number
      }],
      inputs: [{
        name: String,
        source: String,
        quality_criteria: String
      }],
      outputs: [{
        name: String,
        destination: String,
        quality_criteria: String
      }],
      controls: [{
        type: String,
        description: String,
        frequency: String
      }],
      risks: [{
        risk: String,
        probability: String,
        impact: String,
        mitigation: String
      }],
      performance: {
        efficiency: Number,
        quality: Number,
        compliance: Number,
        customer_satisfaction: Number
      },
      automation: {
        level: {
          type: String,
          enum: ['none', 'partial', 'full']
        },
        tools: [String],
        roi: Number,
        implementation_date: Date
      }
    }],
    
    // Process Metrics
    metrics: {
      efficiency: {
        cycle_time: Number,
        throughput: Number,
        capacity_utilization: Number,
        resource_efficiency: Number,
        cost_per_unit: Number
      },
      quality: {
        defect_rate: Number,
        rework_rate: Number,
        first_pass_yield: Number,
        customer_satisfaction: Number,
        compliance_score: Number
      },
      flexibility: {
        setup_time: Number,
        changeover_time: Number,
        scalability: Number,
        adaptability: Number
      },
      innovation: {
        improvement_suggestions: Number,
        implemented_improvements: Number,
        innovation_rate: Number,
        technology_adoption: Number
      }
    },
    
    // Process Status
    status: {
      current: {
        type: String,
        enum: ['active', 'inactive', 'under-review', 'being-improved', 'deprecated']
      },
      maturity: {
        type: String,
        enum: ['initial', 'managed', 'defined', 'quantitatively-managed', 'optimizing']
      },
      health: {
        score: Number,
        status: String,
        issues: [String],
        recommendations: [String]
      }
    },
    
    // Continuous Improvement
    improvement: {
      initiatives: [{
        id: String,
        name: String,
        description: String,
        type: {
          type: String,
          enum: ['kaizen', 'six-sigma', 'lean', 'automation', 'digitization']
        },
        status: String,
        start_date: Date,
        target_date: Date,
        completion_date: Date,
        owner: String,
        team: [String],
        objectives: [String],
        metrics: [{
          metric: String,
          baseline: Number,
          target: Number,
          current: Number
        }],
        benefits: {
          cost_savings: Number,
          time_savings: Number,
          quality_improvement: Number,
          customer_satisfaction: Number
        },
        investment: {
          cost: Number,
          resources: String,
          timeline: String
        },
        roi: Number,
        lessons_learned: [String]
      }],
      suggestions: [{
        id: String,
        source: String,
        description: String,
        category: String,
        priority: String,
        feasibility: String,
        impact: String,
        status: String,
        evaluation: {
          score: Number,
          comments: String,
          evaluator: String,
          date: Date
        },
        implementation: {
          plan: String,
          timeline: String,
          resources: String,
          status: String
        }
      }]
    }
  }],
  
  // Quality Management
  quality: {
    standards: [{
      standard: String,
      version: String,
      compliance_level: Number,
      certification_date: Date,
      expiry_date: Date,
      audits: [{
        date: Date,
        auditor: String,
        score: Number,
        findings: [String],
        corrective_actions: [String],
        status: String
      }]
    }],
    
    quality_control: {
      checkpoints: [{
        name: String,
        frequency: String,
        criteria: [String],
        pass_rate: Number,
        trends: [{
          period: String,
          value: Number
        }]
      }],
      defects: [{
        type: String,
        frequency: Number,
        impact: String,
        root_cause: String,
        prevention: String,
        cost: Number
      }],
      corrective_actions: [{
        id: String,
        issue: String,
        action: String,
        owner: String,
        due_date: Date,
        status: String,
        effectiveness: Number
      }]
    },
    
    customer_quality: {
      satisfaction_score: Number,
      complaint_rate: Number,
      return_rate: Number,
      warranty_claims: Number,
      quality_perception: Number,
      feedback: [{
        source: String,
        feedback: String,
        category: String,
        action_taken: String
      }]
    }
  },
  
  // Performance Management
  performance: {
    kpis: [{
      name: String,
      category: String,
      description: String,
      unit: String,
      target: Number,
      current: Number,
      previous: Number,
      trend: String,
      frequency: String,
      owner: String,
      data_source: String,
      calculation: String,
      thresholds: {
        excellent: Number,
        good: Number,
        acceptable: Number,
        poor: Number
      },
      history: [{
        period: String,
        value: Number,
        target: Number
      }]
    }],
    
    dashboards: [{
      name: String,
      audience: String,
      metrics: [String],
      refresh_frequency: String,
      access_level: String,
      visualizations: [{
        type: String,
        config: mongoose.Schema.Types.Mixed
      }]
    }],
    
    benchmarking: {
      internal: [{
        metric: String,
        department: String,
        value: Number,
        rank: Number
      }],
      external: [{
        metric: String,
        industry: String,
        benchmark: Number,
        source: String,
        gap: Number
      }],
      best_practices: [{
        practice: String,
        source: String,
        applicability: String,
        implementation_plan: String
      }]
    }
  },
  
  // Resource Optimization
  resources: {
    capacity: {
      planning: {
        current_capacity: Number,
        utilized_capacity: Number,
        available_capacity: Number,
        planned_capacity: Number,
        capacity_gaps: [{
          resource: String,
          gap: Number,
          timeline: String,
          solution: String
        }]
      },
      
      utilization: [{
        resource_type: String,
        resource_name: String,
        planned_utilization: Number,
        actual_utilization: Number,
        efficiency: Number,
        bottlenecks: [String],
        optimization_opportunities: [String]
      }],
      
      forecasting: [{
        period: String,
        demand_forecast: Number,
        capacity_requirement: Number,
        gap_analysis: String,
        action_plan: String
      }]
    },
    
    allocation: {
      staff: [{
        department: String,
        role: String,
        allocated: Number,
        required: Number,
        efficiency: Number,
        skills_gap: [String],
        training_needs: [String]
      }],
      
      equipment: [{
        equipment_type: String,
        quantity: Number,
        utilization: Number,
        maintenance_schedule: String,
        replacement_plan: String,
        roi: Number
      }],
      
      budget: [{
        category: String,
        allocated: Number,
        spent: Number,
        remaining: Number,
        variance: Number,
        forecast: Number
      }]
    }
  },
  
  // Risk Management
  risks: {
    operational: [{
      id: String,
      risk: String,
      category: String,
      probability: {
        type: String,
        enum: ['very-low', 'low', 'medium', 'high', 'very-high']
      },
      impact: {
        type: String,
        enum: ['very-low', 'low', 'medium', 'high', 'very-high']
      },
      risk_score: Number,
      owner: String,
      mitigation: {
        strategy: String,
        actions: [String],
        timeline: String,
        cost: Number,
        effectiveness: Number
      },
      monitoring: {
        indicators: [String],
        frequency: String,
        thresholds: [String]
      },
      contingency: {
        plan: String,
        triggers: [String],
        resources: String,
        timeline: String
      },
      status: String,
      last_review: Date,
      next_review: Date
    }],
    
    business_continuity: {
      plans: [{
        scenario: String,
        impact: String,
        response_plan: String,
        recovery_time: Number,
        recovery_point: Number,
        resources_required: [String],
        communication_plan: String,
        testing: {
          last_test: Date,
          next_test: Date,
          results: String,
          improvements: [String]
        }
      }],
      
      crisis_management: {
        team: [{
          role: String,
          person: String,
          contact: String,
          backup: String
        }],
        procedures: [String],
        communication_channels: [String],
        escalation_matrix: mongoose.Schema.Types.Mixed
      }
    }
  },
  
  // Innovation and Technology
  innovation: {
    initiatives: [{
      id: String,
      name: String,
      description: String,
      type: {
        type: String,
        enum: ['process', 'product', 'service', 'technology', 'business-model']
      },
      stage: {
        type: String,
        enum: ['idea', 'concept', 'development', 'pilot', 'implementation', 'scaling']
      },
      investment: Number,
      expected_roi: Number,
      timeline: String,
      team: [String],
      milestones: [{
        milestone: String,
        date: Date,
        status: String,
        deliverables: [String]
      }],
      risks: [String],
      success_criteria: [String],
      lessons_learned: [String]
    }],
    
    technology: {
      adoption: [{
        technology: String,
        category: String,
        adoption_stage: String,
        business_value: String,
        implementation_complexity: String,
        timeline: String,
        investment: Number,
        roi: Number
      }],
      
      digital_transformation: {
        maturity_level: String,
        roadmap: [{
          phase: String,
          objectives: [String],
          timeline: String,
          investment: Number,
          expected_benefits: [String]
        }],
        capabilities: [{
          capability: String,
          current_level: String,
          target_level: String,
          gap: String,
          action_plan: String
        }]
      }
    },
    
    intellectual_property: [{
      type: String,
      name: String,
      description: String,
      value: Number,
      protection_status: String,
      commercialization: String,
      licensing: [{
        licensee: String,
        terms: String,
        revenue: Number
      }]
    }]
  },
  
  // Sustainability and CSR
  sustainability: {
    environmental: {
      carbon_footprint: {
        current: Number,
        target: Number,
        reduction_plan: String,
        initiatives: [String]
      },
      waste_management: {
        waste_generated: Number,
        waste_recycled: Number,
        waste_reduction: Number,
        circular_economy: [String]
      },
      energy_efficiency: {
        consumption: Number,
        renewable_percentage: Number,
        efficiency_improvements: [String],
        cost_savings: Number
      },
      water_usage: {
        consumption: Number,
        conservation_measures: [String],
        recycling: Number
      }
    },
    
    social: {
      employee_wellbeing: {
        satisfaction_score: Number,
        safety_incidents: Number,
        training_hours: Number,
        diversity_metrics: mongoose.Schema.Types.Mixed
      },
      community_impact: {
        local_employment: Number,
        community_investments: Number,
        volunteer_hours: Number,
        partnerships: [String]
      },
      customer_impact: {
        accessibility: String,
        inclusive_design: String,
        social_value: String
      }
    },
    
    governance: {
      ethics: {
        code_of_conduct: String,
        training_completion: Number,
        violations: Number,
        whistleblower_reports: Number
      },
      compliance: {
        regulatory_compliance: Number,
        audit_findings: Number,
        corrective_actions: Number,
        fines_penalties: Number
      },
      transparency: {
        reporting_frequency: String,
        stakeholder_engagement: String,
        public_disclosures: [String]
      }
    }
  },
  
  // Analytics and Intelligence
  analytics: {
    predictive: [{
      model: String,
      prediction: String,
      confidence: Number,
      factors: [String],
      timeline: String,
      action_recommendations: [String]
    }],
    
    prescriptive: [{
      scenario: String,
      recommendations: [String],
      expected_outcomes: [String],
      implementation_plan: String,
      resource_requirements: String
    }],
    
    real_time: {
      monitoring: [{
        metric: String,
        current_value: Number,
        threshold: Number,
        status: String,
        alerts: [{
          timestamp: Date,
          message: String,
          severity: String,
          action_taken: String
        }]
      }],
      
      automation: [{
        trigger: String,
        condition: String,
        action: String,
        frequency: Number,
        success_rate: Number
      }]
    }
  },
  
  // Collaboration and Knowledge Management
  collaboration: {
    teams: [{
      name: String,
      purpose: String,
      members: [{
        userId: mongoose.Schema.Types.ObjectId,
        role: String,
        contribution: String
      }],
      projects: [String],
      performance: {
        efficiency: Number,
        quality: Number,
        innovation: Number,
        collaboration_score: Number
      }
    }],
    
    knowledge_sharing: {
      best_practices: [{
        practice: String,
        description: String,
        benefits: String,
        implementation: String,
        success_stories: [String]
      }],
      lessons_learned: [{
        project: String,
        lesson: String,
        category: String,
        applicability: String,
        recommendations: String
      }],
      expertise_mapping: [{
        area: String,
        experts: [String],
        knowledge_gaps: [String],
        development_plan: String
      }]
    },
    
    external_partnerships: [{
      partner: String,
      type: String,
      objectives: [String],
      value_created: String,
      performance: Number,
      renewal_date: Date
    }]
  },
  
  // Metadata and Lifecycle
  metadata: {
    version: {
      type: String,
      default: '1.0.0'
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    team: [{
      userId: mongoose.Schema.Types.ObjectId,
      role: String,
      responsibilities: [String]
    }],
    tags: [String],
    category: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    last_review: Date,
    next_review: Date,
    review_frequency: String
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
      enum: ['active', 'inactive', 'under-review', 'archived'],
      default: 'active'
    },
    is_active: {
      type: Boolean,
      default: true
    },
    maturity_level: {
      type: String,
      enum: ['initial', 'developing', 'defined', 'managed', 'optimizing'],
      default: 'initial'
    }
  }
}, {
  timestamps: true,
  collection: 'operational_excellence'
});

// Indexes for performance
operationalExcellenceSchema.index({ operationId: 1 }, { unique: true });
operationalExcellenceSchema.index({ 'metadata.owner': 1 });
operationalExcellenceSchema.index({ 'lifecycle.status': 1, 'lifecycle.is_active': 1 });
operationalExcellenceSchema.index({ 'metadata.category': 1 });
operationalExcellenceSchema.index({ 'metadata.priority': 1 });
operationalExcellenceSchema.index({ 'processes.category': 1 });
operationalExcellenceSchema.index({ 'processes.status.current': 1 });
operationalExcellenceSchema.index({ 'lifecycle.maturity_level': 1 });

// Virtual for overall excellence score
operationalExcellenceSchema.virtual('excellenceScore').get(function() {
  const weights = {
    process_efficiency: 0.25,
    quality: 0.25,
    innovation: 0.2,
    sustainability: 0.15,
    collaboration: 0.15
  };
  
  // Calculate scores for each dimension
  const processScore = this.processes.reduce((sum, process) => {
    return sum + (process.metrics.efficiency.resource_efficiency || 0);
  }, 0) / (this.processes.length || 1);
  
  const qualityScore = this.quality.customer_quality.satisfaction_score || 0;
  const innovationScore = this.innovation.initiatives.length * 10; // Simple metric
  const sustainabilityScore = (this.sustainability.environmental.carbon_footprint.current || 0) > 0 ? 70 : 50;
  const collaborationScore = this.collaboration.teams.reduce((sum, team) => {
    return sum + (team.performance.collaboration_score || 0);
  }, 0) / (this.collaboration.teams.length || 1);
  
  return (
    processScore * weights.process_efficiency +
    qualityScore * weights.quality +
    Math.min(innovationScore, 100) * weights.innovation +
    sustainabilityScore * weights.sustainability +
    collaborationScore * weights.collaboration
  );
});

// Virtual for maturity assessment
operationalExcellenceSchema.virtual('maturityAssessment').get(function() {
  const score = this.excellenceScore;
  if (score >= 90) return 'optimizing';
  if (score >= 75) return 'managed';
  if (score >= 60) return 'defined';
  if (score >= 45) return 'developing';
  return 'initial';
});

// Static methods
operationalExcellenceSchema.statics.findByOwner = function(userId, options = {}) {
  const query = {
    $or: [
      { 'metadata.owner': userId },
      { 'metadata.team.userId': userId }
    ],
    'lifecycle.is_active': true
  };
  
  if (options.category) query['metadata.category'] = options.category;
  if (options.priority) query['metadata.priority'] = options.priority;
  
  return this.find(query)
    .sort({ 'lifecycle.updated_at': -1 })
    .limit(options.limit || 50);
};

operationalExcellenceSchema.statics.getPerformanceSummary = function(timeframe = 'monthly') {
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
        'lifecycle.updated_at': { $gte: startDate },
        'lifecycle.is_active': true
      }
    },
    {
      $group: {
        _id: null,
        avgExcellenceScore: { $avg: '$excellenceScore' },
        totalProcesses: { $sum: { $size: '$processes' } },
        activeInitiatives: {
          $sum: {
            $size: {
              $filter: {
                input: '$innovation.initiatives',
                cond: { $in: ['$$this.stage', ['development', 'pilot', 'implementation']] }
              }
            }
          }
        },
        avgQualityScore: { $avg: '$quality.customer_quality.satisfaction_score' },
        operationCount: { $sum: 1 }
      }
    }
  ]);
};

operationalExcellenceSchema.statics.findImprovementOpportunities = function() {
  return this.aggregate([
    {
      $match: {
        'lifecycle.is_active': true
      }
    },
    {
      $unwind: '$processes'
    },
    {
      $match: {
        'processes.metrics.efficiency.resource_efficiency': { $lt: 70 }
      }
    },
    {
      $project: {
        operationId: 1,
        name: 1,
        processName: '$processes.name',
        efficiency: '$processes.metrics.efficiency.resource_efficiency',
        improvementPotential: { $subtract: [100, '$processes.metrics.efficiency.resource_efficiency'] }
      }
    },
    {
      $sort: { improvementPotential: -1 }
    }
  ]);
};

// Instance methods
operationalExcellenceSchema.methods.addProcess = function(processData) {
  this.processes.push({
    processId: `proc_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    ...processData
  });
  return this.save();
};

operationalExcellenceSchema.methods.updateProcessMetrics = function(processId, metrics) {
  const process = this.processes.find(p => p.processId === processId);
  if (process) {
    Object.assign(process.metrics, metrics);
    this.updateProcessHealth(process);
  }
  return this.save();
};

operationalExcellenceSchema.methods.updateProcessHealth = function(process) {
  const weights = {
    efficiency: 0.3,
    quality: 0.3,
    flexibility: 0.2,
    innovation: 0.2
  };
  
  const scores = {
    efficiency: (process.metrics.efficiency.resource_efficiency || 0),
    quality: (process.metrics.quality.compliance_score || 0),
    flexibility: (process.metrics.flexibility.adaptability || 0),
    innovation: (process.metrics.innovation.innovation_rate || 0)
  };
  
  const healthScore = Object.keys(weights).reduce((total, key) => {
    return total + (scores[key] * weights[key]);
  }, 0);
  
  process.status.health = {
    score: healthScore,
    status: healthScore >= 80 ? 'excellent' : healthScore >= 60 ? 'good' : healthScore >= 40 ? 'fair' : 'poor',
    issues: [],
    recommendations: []
  };
  
  // Add specific recommendations based on low scores
  if (scores.efficiency < 60) {
    process.status.health.issues.push('Low efficiency');
    process.status.health.recommendations.push('Review resource allocation and process steps');
  }
  if (scores.quality < 60) {
    process.status.health.issues.push('Quality concerns');
    process.status.health.recommendations.push('Implement additional quality controls');
  }
};

operationalExcellenceSchema.methods.addImprovementInitiative = function(processId, initiativeData) {
  const process = this.processes.find(p => p.processId === processId);
  if (process) {
    process.improvement.initiatives.push({
      id: `init_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      ...initiativeData
    });
  }
  return this.save();
};

operationalExcellenceSchema.methods.addRisk = function(riskData) {
  this.risks.operational.push({
    id: `risk_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    status: 'active',
    last_review: new Date(),
    next_review: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    ...riskData
  });
  return this.save();
};

operationalExcellenceSchema.methods.updateMaturityLevel = function() {
  this.lifecycle.maturity_level = this.maturityAssessment;
  return this.save();
};

operationalExcellenceSchema.methods.generateInsights = function() {
  const insights = {
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: [],
    recommendations: []
  };
  
  // Analyze processes for insights
  this.processes.forEach(process => {
    if (process.metrics.efficiency.resource_efficiency > 80) {
      insights.strengths.push(`High efficiency in ${process.name}`);
    } else if (process.metrics.efficiency.resource_efficiency < 50) {
      insights.weaknesses.push(`Low efficiency in ${process.name}`);
      insights.recommendations.push(`Optimize ${process.name} process`);
    }
    
    if (process.improvement.initiatives.length > 0) {
      insights.opportunities.push(`Active improvement initiatives in ${process.name}`);
    }
  });
  
  // Analyze risks
  const highRisks = this.risks.operational.filter(risk => 
    risk.probability === 'high' && risk.impact === 'high'
  );
  if (highRisks.length > 0) {
    insights.threats.push(`${highRisks.length} high-priority risks identified`);
    insights.recommendations.push('Address high-priority risks immediately');
  }
  
  return insights;
};

// Pre-save middleware
operationalExcellenceSchema.pre('save', function(next) {
  this.lifecycle.updated_at = new Date();
  
  // Auto-generate operation ID if not present
  if (!this.operationId) {
    this.operationId = `op_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Update maturity level based on excellence score
  this.updateMaturityLevel();
  
  next();
});

module.exports = mongoose.model('OperationalExcellence', operationalExcellenceSchema);