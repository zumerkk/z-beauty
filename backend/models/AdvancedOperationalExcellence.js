const mongoose = require('mongoose');

// Advanced Operational Excellence and Process Management System
const advancedOperationalExcellenceSchema = new mongoose.Schema({
  // Operation Identification
  operationId: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  
  // Classification and Scope
  classification: {
    type: {
      type: String,
      enum: [
        'process-optimization',
        'quality-management',
        'performance-improvement',
        'resource-optimization',
        'customer-experience',
        'operational-efficiency',
        'cost-reduction',
        'innovation-initiative',
        'digital-transformation',
        'sustainability-program'
      ],
      required: true
    },
    category: {
      type: String,
      enum: [
        'strategic',
        'operational',
        'tactical',
        'continuous-improvement',
        'breakthrough-improvement',
        'maintenance'
      ]
    },
    scope: {
      type: String,
      enum: ['department', 'cross-functional', 'enterprise-wide', 'customer-facing', 'internal']
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    business_impact: {
      type: String,
      enum: ['low', 'medium', 'high', 'transformational']
    },
    owner: {
      id: mongoose.Schema.Types.ObjectId,
      name: String,
      email: String,
      department: String
    },
    stakeholders: [{
      id: mongoose.Schema.Types.ObjectId,
      name: String,
      role: String,
      department: String,
      involvement_level: {
        type: String,
        enum: ['sponsor', 'champion', 'participant', 'informed']
      }
    }]
  },
  
  // Process Management
  process_management: {
    current_state: {
      process_map: {
        steps: [{
          step_id: String,
          name: String,
          description: String,
          type: {
            type: String,
            enum: ['input', 'process', 'decision', 'output', 'delay', 'inspection']
          },
          duration: Number, // minutes
          cost: Number,
          quality_score: Number,
          automation_level: {
            type: String,
            enum: ['manual', 'semi-automated', 'automated']
          },
          responsible_role: String,
          inputs: [String],
          outputs: [String],
          tools_systems: [String],
          pain_points: [String],
          improvement_opportunities: [String]
        }],
        total_cycle_time: Number,
        total_cost: Number,
        quality_gates: [{
          gate_name: String,
          criteria: [String],
          pass_rate: Number
        }],
        bottlenecks: [{
          step_id: String,
          description: String,
          impact: String,
          frequency: String
        }]
      },
      
      performance_metrics: {
        efficiency: {
          cycle_time: Number,
          throughput: Number,
          capacity_utilization: Number,
          first_pass_yield: Number,
          rework_rate: Number
        },
        quality: {
          defect_rate: Number,
          customer_satisfaction: Number,
          compliance_score: Number,
          error_rate: Number,
          quality_cost: Number
        },
        cost: {
          process_cost: Number,
          cost_per_unit: Number,
          labor_cost: Number,
          material_cost: Number,
          overhead_cost: Number
        },
        delivery: {
          on_time_delivery: Number,
          lead_time: Number,
          schedule_adherence: Number,
          customer_wait_time: Number
        }
      },
      
      waste_analysis: [{
        waste_type: {
          type: String,
          enum: [
            'overproduction',
            'waiting',
            'transportation',
            'over-processing',
            'inventory',
            'motion',
            'defects',
            'unused-talent'
          ]
        },
        description: String,
        frequency: String,
        impact: {
          time: Number,
          cost: Number,
          quality: Number
        },
        root_causes: [String],
        elimination_ideas: [String]
      }]
    },
    
    future_state: {
      vision: String,
      objectives: [{
        objective: String,
        target_value: Number,
        current_value: Number,
        measurement_unit: String,
        target_date: Date
      }],
      
      improved_process_map: {
        steps: [{
          step_id: String,
          name: String,
          description: String,
          type: String,
          duration: Number,
          cost: Number,
          automation_level: String,
          responsible_role: String,
          improvements: [String],
          technology_enablers: [String]
        }],
        expected_cycle_time: Number,
        expected_cost: Number,
        expected_quality_improvement: Number
      },
      
      expected_benefits: {
        cost_savings: Number,
        time_savings: Number,
        quality_improvement: Number,
        customer_satisfaction_improvement: Number,
        revenue_impact: Number,
        roi_estimate: Number,
        payback_period: Number // months
      }
    },
    
    improvement_initiatives: [{
      initiative_id: String,
      name: String,
      description: String,
      type: {
        type: String,
        enum: [
          'lean-six-sigma',
          'kaizen',
          'automation',
          'digitization',
          'process-redesign',
          'technology-upgrade',
          'training-development',
          'policy-change'
        ]
      },
      status: {
        type: String,
        enum: ['planned', 'in-progress', 'testing', 'implemented', 'closed', 'cancelled']
      },
      priority: String,
      start_date: Date,
      target_completion: Date,
      actual_completion: Date,
      budget: Number,
      actual_cost: Number,
      owner: {
        id: mongoose.Schema.Types.ObjectId,
        name: String
      },
      team_members: [{
        id: mongoose.Schema.Types.ObjectId,
        name: String,
        role: String
      }],
      milestones: [{
        milestone: String,
        target_date: Date,
        actual_date: Date,
        status: String,
        deliverables: [String]
      }],
      risks: [{
        risk: String,
        probability: Number,
        impact: String,
        mitigation: String,
        owner: String
      }],
      success_metrics: [{
        metric: String,
        baseline: Number,
        target: Number,
        current: Number,
        unit: String
      }],
      lessons_learned: [String],
      next_steps: [String]
    }]
  },
  
  // Quality Management
  quality_management: {
    quality_standards: [{
      standard_name: String,
      description: String,
      category: {
        type: String,
        enum: ['iso', 'industry-specific', 'internal', 'regulatory', 'customer-specific']
      },
      compliance_level: Number, // percentage
      last_audit: Date,
      next_audit: Date,
      audit_findings: [{
        finding: String,
        severity: String,
        corrective_action: String,
        responsible: String,
        due_date: Date,
        status: String
      }],
      certification_status: String,
      certification_expiry: Date
    }],
    
    quality_control: {
      inspection_points: [{
        point_name: String,
        location: String,
        frequency: String,
        criteria: [String],
        pass_rate: Number,
        defect_types: [{
          defect: String,
          frequency: Number,
          impact: String,
          root_cause: String,
          corrective_action: String
        }]
      }],
      
      quality_metrics: {
        overall_quality_score: Number,
        defect_rate: Number,
        first_pass_yield: Number,
        customer_complaints: Number,
        quality_cost: {
          prevention: Number,
          appraisal: Number,
          internal_failure: Number,
          external_failure: Number,
          total: Number
        },
        quality_trends: [{
          period: String,
          score: Number,
          trend: String,
          key_drivers: [String]
        }]
      },
      
      corrective_actions: [{
        action_id: String,
        issue_description: String,
        root_cause_analysis: {
          method: String, // 5-why, fishbone, etc.
          findings: [String],
          root_causes: [String]
        },
        corrective_action: String,
        preventive_action: String,
        responsible: String,
        due_date: Date,
        completion_date: Date,
        effectiveness_review: {
          date: Date,
          effective: Boolean,
          notes: String,
          follow_up_required: Boolean
        }
      }]
    },
    
    customer_quality: {
      customer_satisfaction: {
        overall_score: Number,
        service_quality: Number,
        product_quality: Number,
        delivery_quality: Number,
        support_quality: Number,
        nps_score: Number,
        customer_effort_score: Number
      },
      
      customer_feedback: [{
        feedback_id: String,
        customer_id: String,
        date: Date,
        channel: String,
        category: String,
        feedback: String,
        sentiment: String,
        priority: String,
        response_required: Boolean,
        response: String,
        response_date: Date,
        follow_up_actions: [String],
        resolution_status: String
      }],
      
      voice_of_customer: {
        key_requirements: [{
          requirement: String,
          importance: Number,
          current_performance: Number,
          gap: Number,
          improvement_priority: String
        }],
        customer_journey_quality: [{
          touchpoint: String,
          quality_score: Number,
          pain_points: [String],
          improvement_opportunities: [String]
        }]
      }
    }
  },
  
  // Performance Management
  performance_management: {
    kpis: [{
      kpi_name: String,
      category: {
        type: String,
        enum: ['financial', 'customer', 'process', 'learning-growth']
      },
      description: String,
      measurement_unit: String,
      target_value: Number,
      current_value: Number,
      previous_value: Number,
      benchmark_value: Number,
      frequency: String,
      data_source: String,
      owner: String,
      trend: {
        type: String,
        enum: ['improving', 'stable', 'declining']
      },
      status: {
        type: String,
        enum: ['on-target', 'at-risk', 'off-target']
      },
      action_required: Boolean,
      action_plan: String,
      historical_data: [{
        period: String,
        value: Number,
        notes: String
      }]
    }],
    
    dashboards: [{
      dashboard_name: String,
      audience: [String],
      refresh_frequency: String,
      metrics: [{
        metric_name: String,
        visualization_type: String,
        position: {
          row: Number,
          column: Number
        },
        drill_down_available: Boolean
      }],
      alerts: [{
        metric: String,
        condition: String,
        threshold: Number,
        recipients: [String]
      }]
    }],
    
    benchmarking: {
      internal_benchmarks: [{
        benchmark_name: String,
        category: String,
        best_practice_value: Number,
        current_value: Number,
        gap: Number,
        best_practice_source: String,
        improvement_potential: String
      }],
      
      external_benchmarks: [{
        benchmark_name: String,
        industry_average: Number,
        best_in_class: Number,
        current_value: Number,
        percentile_ranking: Number,
        data_source: String,
        last_updated: Date
      }]
    }
  },
  
  // Resource Optimization
  resource_optimization: {
    capacity_management: {
      current_capacity: {
        total_capacity: Number,
        utilized_capacity: Number,
        available_capacity: Number,
        utilization_rate: Number,
        peak_utilization: Number,
        capacity_by_resource: [{
          resource_type: String,
          resource_name: String,
          capacity: Number,
          utilization: Number,
          efficiency: Number,
          bottleneck_indicator: Boolean
        }]
      },
      
      capacity_planning: {
        demand_forecast: [{
          period: String,
          forecasted_demand: Number,
          confidence_level: Number,
          assumptions: [String]
        }],
        capacity_requirements: [{
          period: String,
          required_capacity: Number,
          current_capacity: Number,
          gap: Number,
          investment_needed: Number,
          options: [{
            option: String,
            cost: Number,
            timeline: String,
            pros: [String],
            cons: [String]
          }]
        }]
      }
    },
    
    resource_allocation: {
      staff_allocation: [{
        department: String,
        role: String,
        allocated_hours: Number,
        utilized_hours: Number,
        efficiency: Number,
        skill_utilization: Number,
        reallocation_opportunities: [String]
      }],
      
      equipment_allocation: [{
        equipment_type: String,
        equipment_id: String,
        allocated_time: Number,
        utilized_time: Number,
        maintenance_time: Number,
        downtime: Number,
        efficiency: Number,
        optimization_opportunities: [String]
      }],
      
      space_allocation: [{
        area_name: String,
        total_space: Number,
        utilized_space: Number,
        utilization_rate: Number,
        cost_per_unit: Number,
        optimization_potential: String
      }]
    }
  },
  
  // Risk Management
  risk_management: {
    operational_risks: [{
      risk_id: String,
      risk_name: String,
      category: {
        type: String,
        enum: [
          'process-risk',
          'technology-risk',
          'human-risk',
          'supplier-risk',
          'regulatory-risk',
          'financial-risk',
          'reputation-risk',
          'environmental-risk'
        ]
      },
      description: String,
      probability: {
        type: String,
        enum: ['very-low', 'low', 'medium', 'high', 'very-high']
      },
      impact: {
        type: String,
        enum: ['very-low', 'low', 'medium', 'high', 'very-high']
      },
      risk_score: Number,
      current_controls: [String],
      control_effectiveness: String,
      residual_risk: String,
      mitigation_strategies: [{
        strategy: String,
        cost: Number,
        timeline: String,
        effectiveness: String,
        owner: String,
        status: String
      }],
      monitoring_indicators: [String],
      last_assessment: Date,
      next_assessment: Date,
      owner: String
    }],
    
    business_continuity: {
      critical_processes: [{
        process_name: String,
        criticality_level: String,
        maximum_tolerable_downtime: Number, // hours
        recovery_time_objective: Number, // hours
        recovery_point_objective: Number, // hours
        dependencies: [String],
        backup_procedures: [String],
        alternative_resources: [String],
        testing_frequency: String,
        last_test: Date,
        test_results: String
      }],
      
      contingency_plans: [{
        scenario: String,
        trigger_conditions: [String],
        response_procedures: [String],
        resource_requirements: [String],
        communication_plan: String,
        recovery_procedures: [String],
        responsible_team: [String],
        last_updated: Date,
        testing_schedule: String
      }]
    },
    
    crisis_management: {
      crisis_types: [{
        crisis_type: String,
        probability: String,
        potential_impact: String,
        early_warning_signs: [String],
        response_team: [{
          role: String,
          name: String,
          contact: String,
          backup: String
        }],
        communication_strategy: String,
        escalation_procedures: [String],
        recovery_actions: [String]
      }],
      
      crisis_history: [{
        crisis_date: Date,
        crisis_type: String,
        description: String,
        impact: {
          financial: Number,
          operational: String,
          reputational: String,
          customer: String
        },
        response_time: Number, // hours
        resolution_time: Number, // hours
        lessons_learned: [String],
        improvements_implemented: [String]
      }]
    }
  },
  
  // Innovation and Technology
  innovation_technology: {
    innovation_initiatives: [{
      initiative_id: String,
      name: String,
      description: String,
      type: {
        type: String,
        enum: [
          'process-innovation',
          'product-innovation',
          'service-innovation',
          'technology-innovation',
          'business-model-innovation'
        ]
      },
      stage: {
        type: String,
        enum: ['ideation', 'concept', 'development', 'testing', 'implementation', 'scaling']
      },
      innovation_source: {
        type: String,
        enum: ['internal', 'customer', 'partner', 'supplier', 'external']
      },
      potential_impact: {
        revenue: Number,
        cost_savings: Number,
        efficiency_gain: Number,
        customer_satisfaction: Number,
        competitive_advantage: String
      },
      investment_required: Number,
      timeline: String,
      success_probability: Number,
      risks: [String],
      success_metrics: [String],
      team: [{
        id: mongoose.Schema.Types.ObjectId,
        name: String,
        role: String
      }],
      status: String,
      progress: Number, // percentage
      milestones: [{
        milestone: String,
        target_date: Date,
        actual_date: Date,
        status: String
      }]
    }],
    
    digital_transformation: {
      maturity_assessment: {
        overall_score: Number,
        dimensions: [{
          dimension: String,
          current_score: Number,
          target_score: Number,
          gap: Number,
          improvement_actions: [String]
        }]
      },
      
      technology_roadmap: [{
        technology: String,
        current_state: String,
        target_state: String,
        implementation_timeline: String,
        investment_required: Number,
        expected_benefits: [String],
        risks: [String],
        dependencies: [String]
      }],
      
      automation_opportunities: [{
        process: String,
        automation_potential: Number, // percentage
        complexity: String,
        investment_required: Number,
        expected_savings: Number,
        implementation_timeline: String,
        technology_required: [String],
        roi_estimate: Number
      }]
    },
    
    intellectual_property: [{
      ip_type: {
        type: String,
        enum: ['patent', 'trademark', 'copyright', 'trade-secret', 'know-how']
      },
      name: String,
      description: String,
      registration_number: String,
      registration_date: Date,
      expiry_date: Date,
      value_estimate: Number,
      commercialization_status: String,
      licensing_opportunities: [String],
      protection_measures: [String]
    }]
  },
  
  // Sustainability and CSR
  sustainability_csr: {
    environmental_impact: {
      carbon_footprint: {
        total_emissions: Number, // tons CO2
        emissions_by_source: [{
          source: String,
          emissions: Number,
          percentage: Number
        }],
        reduction_targets: [{
          target: String,
          baseline: Number,
          target_value: Number,
          target_date: Date,
          current_progress: Number
        }],
        initiatives: [{
          initiative: String,
          expected_reduction: Number,
          investment: Number,
          timeline: String,
          status: String
        }]
      },
      
      resource_consumption: {
        energy: {
          total_consumption: Number,
          renewable_percentage: Number,
          efficiency_improvements: [String],
          cost_savings: Number
        },
        water: {
          total_consumption: Number,
          conservation_measures: [String],
          recycling_rate: Number
        },
        waste: {
          total_waste: Number,
          recycling_rate: Number,
          waste_reduction_initiatives: [String],
          circular_economy_practices: [String]
        }
      }
    },
    
    social_responsibility: {
      community_engagement: [{
        program: String,
        description: String,
        beneficiaries: Number,
        investment: Number,
        impact_metrics: [{
          metric: String,
          value: Number,
          unit: String
        }],
        partnerships: [String]
      }],
      
      employee_wellbeing: {
        satisfaction_score: Number,
        engagement_score: Number,
        diversity_metrics: [{
          dimension: String,
          percentage: Number,
          target: Number
        }],
        training_hours: Number,
        safety_incidents: Number,
        wellness_programs: [String]
      },
      
      ethical_practices: {
        code_of_conduct: {
          last_updated: Date,
          training_completion: Number,
          violations: Number,
          corrective_actions: [String]
        },
        supplier_standards: [{
          standard: String,
          compliance_rate: Number,
          audit_frequency: String,
          non_compliance_actions: [String]
        }]
      }
    },
    
    governance: {
      board_composition: {
        total_members: Number,
        independent_members: Number,
        diversity_score: Number,
        expertise_areas: [String]
      },
      
      transparency_reporting: {
        sustainability_report: {
          published: Boolean,
          last_published: Date,
          next_due: Date,
          external_verification: Boolean
        },
        stakeholder_engagement: [{
          stakeholder_group: String,
          engagement_frequency: String,
          feedback_mechanisms: [String],
          key_concerns: [String],
          response_actions: [String]
        }]
      }
    }
  },
  
  // Analytics and Intelligence
  analytics_intelligence: {
    predictive_analytics: {
      demand_forecasting: {
        accuracy: Number,
        forecast_horizon: String,
        key_variables: [String],
        model_performance: {
          mae: Number, // Mean Absolute Error
          mape: Number, // Mean Absolute Percentage Error
          rmse: Number // Root Mean Square Error
        }
      },
      
      maintenance_prediction: [{
        equipment: String,
        predicted_failure_date: Date,
        confidence: Number,
        recommended_action: String,
        cost_avoidance: Number
      }],
      
      performance_prediction: [{
        metric: String,
        predicted_value: Number,
        prediction_date: Date,
        confidence_interval: {
          lower: Number,
          upper: Number
        },
        influencing_factors: [String]
      }]
    },
    
    prescriptive_analytics: {
      optimization_recommendations: [{
        area: String,
        current_state: String,
        recommended_action: String,
        expected_improvement: Number,
        implementation_effort: String,
        roi_estimate: Number,
        priority_score: Number
      }],
      
      resource_optimization: [{
        resource_type: String,
        current_allocation: mongoose.Schema.Types.Mixed,
        optimal_allocation: mongoose.Schema.Types.Mixed,
        improvement_potential: Number,
        constraints: [String]
      }]
    },
    
    real_time_monitoring: {
      live_metrics: [{
        metric: String,
        current_value: Number,
        threshold: Number,
        status: String,
        last_updated: Date
      }],
      
      alerts: [{
        alert_type: String,
        severity: String,
        message: String,
        triggered_at: Date,
        acknowledged: Boolean,
        resolved: Boolean,
        resolution_time: Number
      }],
      
      anomaly_detection: [{
        metric: String,
        anomaly_detected: Date,
        severity: String,
        description: String,
        potential_causes: [String],
        investigation_status: String,
        resolution: String
      }]
    }
  },
  
  // Collaboration and Knowledge Management
  collaboration_knowledge: {
    teams: [{
      team_name: String,
      purpose: String,
      members: [{
        id: mongoose.Schema.Types.ObjectId,
        name: String,
        role: String,
        expertise: [String]
      }],
      charter: String,
      objectives: [String],
      success_metrics: [String],
      meeting_frequency: String,
      communication_channels: [String],
      deliverables: [{
        deliverable: String,
        due_date: Date,
        status: String,
        owner: String
      }]
    }],
    
    knowledge_sharing: {
      best_practices: [{
        practice_name: String,
        description: String,
        category: String,
        source: String,
        benefits: [String],
        implementation_guide: String,
        success_stories: [String],
        lessons_learned: [String],
        applicability: [String]
      }],
      
      knowledge_base: [{
        document_id: String,
        title: String,
        type: String,
        category: String,
        content: String,
        author: String,
        created_date: Date,
        last_updated: Date,
        version: String,
        access_level: String,
        tags: [String],
        usage_statistics: {
          views: Number,
          downloads: Number,
          ratings: Number
        }
      }],
      
      communities_of_practice: [{
        community_name: String,
        focus_area: String,
        members: [String],
        activities: [String],
        knowledge_artifacts: [String],
        impact_metrics: [{
          metric: String,
          value: Number
        }]
      }]
    },
    
    external_partnerships: [{
      partner_name: String,
      partnership_type: String,
      focus_areas: [String],
      start_date: Date,
      duration: String,
      objectives: [String],
      success_metrics: [String],
      value_exchange: String,
      governance_structure: String,
      performance_review: {
        last_review: Date,
        next_review: Date,
        satisfaction_score: Number,
        improvement_areas: [String]
      }
    }]
  },
  
  // Metadata and System Information
  metadata: {
    version: {
      type: String,
      default: '1.0.0'
    },
    data_sources: [String],
    last_updated: Date,
    updated_by: {
      id: mongoose.Schema.Types.ObjectId,
      name: String
    },
    tags: [String],
    custom_fields: mongoose.Schema.Types.Mixed,
    attachments: [{
      name: String,
      url: String,
      type: String,
      size: Number,
      uploaded_by: String,
      uploaded_at: Date
    }]
  },
  
  // Lifecycle Management
  lifecycle: {
    status: {
      type: String,
      enum: ['planning', 'active', 'on-hold', 'completed', 'cancelled', 'archived'],
      default: 'planning'
    },
    created_at: {
      type: Date,
      default: Date.now
    },
    updated_at: Date,
    start_date: Date,
    target_completion: Date,
    actual_completion: Date,
    next_review: Date,
    review_frequency: String,
    is_active: {
      type: Boolean,
      default: true
    },
    archive_reason: String,
    archive_date: Date
  }
}, {
  timestamps: true,
  collection: 'advanced_operational_excellence'
});

// Indexes for performance
advancedOperationalExcellenceSchema.index({ operationId: 1 }, { unique: true });
advancedOperationalExcellenceSchema.index({ 'classification.type': 1 });
advancedOperationalExcellenceSchema.index({ 'classification.owner.id': 1 });
advancedOperationalExcellenceSchema.index({ 'classification.priority': 1 });
advancedOperationalExcellenceSchema.index({ 'lifecycle.status': 1, 'lifecycle.is_active': 1 });
advancedOperationalExcellenceSchema.index({ 'lifecycle.next_review': 1 });
advancedOperationalExcellenceSchema.index({ 'process_management.improvement_initiatives.status': 1 });
advancedOperationalExcellenceSchema.index({ 'quality_management.quality_control.quality_metrics.overall_quality_score': -1 });

// Virtual for overall excellence score
advancedOperationalExcellenceSchema.virtual('excellenceScore').get(function() {
  const weights = {
    quality: 0.3,
    efficiency: 0.25,
    innovation: 0.2,
    sustainability: 0.15,
    collaboration: 0.1
  };
  
  const qualityScore = this.quality_management?.quality_control?.quality_metrics?.overall_quality_score || 50;
  const efficiencyScore = this.process_management?.current_state?.performance_metrics?.efficiency?.capacity_utilization || 50;
  const innovationScore = this.innovation_technology?.digital_transformation?.maturity_assessment?.overall_score || 50;
  const sustainabilityScore = 70; // Would be calculated from sustainability metrics
  const collaborationScore = 75; // Would be calculated from collaboration metrics
  
  return (
    qualityScore * weights.quality +
    efficiencyScore * weights.efficiency +
    innovationScore * weights.innovation +
    sustainabilityScore * weights.sustainability +
    collaborationScore * weights.collaboration
  );
});

// Virtual for maturity assessment
advancedOperationalExcellenceSchema.virtual('maturityLevel').get(function() {
  const score = this.excellenceScore;
  
  if (score >= 90) return 'world-class';
  if (score >= 80) return 'advanced';
  if (score >= 70) return 'mature';
  if (score >= 60) return 'developing';
  return 'basic';
});

// Static methods
advancedOperationalExcellenceSchema.statics.findByOwner = function(ownerId, options = {}) {
  const query = {
    'classification.owner.id': ownerId,
    'lifecycle.is_active': true
  };
  
  if (options.type) query['classification.type'] = options.type;
  if (options.status) query['lifecycle.status'] = options.status;
  
  return this.find(query)
    .sort({ 'lifecycle.updated_at': -1 })
    .limit(options.limit || 20);
};

advancedOperationalExcellenceSchema.statics.getPerformanceSummary = function(timeframe = 'monthly') {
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
        'lifecycle.is_active': true,
        'lifecycle.updated_at': { $gte: startDate }
      }
    },
    {
      $group: {
        _id: '$classification.type',
        count: { $sum: 1 },
        avgExcellenceScore: { $avg: '$excellenceScore' },
        activeInitiatives: {
          $sum: {
            $size: {
              $filter: {
                input: '$process_management.improvement_initiatives',
                cond: { $eq: ['$$this.status', 'in-progress'] }
              }
            }
          }
        },
        completedInitiatives: {
          $sum: {
            $size: {
              $filter: {
                input: '$process_management.improvement_initiatives',
                cond: { $eq: ['$$this.status', 'implemented'] }
              }
            }
          }
        },
        totalBenefits: {
          $sum: '$process_management.future_state.expected_benefits.cost_savings'
        }
      }
    }
  ]);
};

advancedOperationalExcellenceSchema.statics.findImprovementOpportunities = function(minImpact = 'medium') {
  const impactOrder = { 'low': 1, 'medium': 2, 'high': 3, 'transformational': 4 };
  
  return this.find({
    'classification.business_impact': { $in: Object.keys(impactOrder).filter(key => impactOrder[key] >= impactOrder[minImpact]) },
    'lifecycle.is_active': true,
    'lifecycle.status': { $in: ['planning', 'active'] }
  }).sort({ 'classification.priority': 1, 'process_management.future_state.expected_benefits.roi_estimate': -1 });
};

advancedOperationalExcellenceSchema.statics.getRiskAssessment = function() {
  return this.aggregate([
    {
      $match: {
        'lifecycle.is_active': true
      }
    },
    {
      $unwind: '$risk_management.operational_risks'
    },
    {
      $group: {
        _id: '$risk_management.operational_risks.category',
        totalRisks: { $sum: 1 },
        avgRiskScore: { $avg: '$risk_management.operational_risks.risk_score' },
        highRisks: {
          $sum: {
            $cond: [{ $gte: ['$risk_management.operational_risks.risk_score', 80] }, 1, 0]
          }
        },
        unmitigatedRisks: {
          $sum: {
            $cond: [{ $eq: ['$risk_management.operational_risks.residual_risk', 'high'] }, 1, 0]
          }
        }
      }
    }
  ]);
};

// Instance methods
advancedOperationalExcellenceSchema.methods.addProcess = function(processData) {
  if (!this.process_management.current_state.process_map.steps) {
    this.process_management.current_state.process_map.steps = [];
  }
  
  this.process_management.current_state.process_map.steps.push({
    step_id: `step_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    ...processData
  });
  
  this.calculateProcessMetrics();
  return this.save();
};

advancedOperationalExcellenceSchema.methods.addImprovementInitiative = function(initiativeData) {
  this.process_management.improvement_initiatives.push({
    initiative_id: `init_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    status: 'planned',
    ...initiativeData
  });
  return this.save();
};

advancedOperationalExcellenceSchema.methods.updateInitiativeStatus = function(initiativeId, status, notes) {
  const initiative = this.process_management.improvement_initiatives.find(
    init => init.initiative_id === initiativeId
  );
  
  if (initiative) {
    initiative.status = status;
    if (status === 'implemented') {
      initiative.actual_completion = new Date();
    }
    if (notes) {
      initiative.lessons_learned = initiative.lessons_learned || [];
      initiative.lessons_learned.push(notes);
    }
  }
  
  return this.save();
};

advancedOperationalExcellenceSchema.methods.addRisk = function(riskData) {
  this.risk_management.operational_risks.push({
    risk_id: `risk_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    last_assessment: new Date(),
    next_assessment: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
    ...riskData
  });
  return this.save();
};

advancedOperationalExcellenceSchema.methods.calculateProcessMetrics = function() {
  const steps = this.process_management.current_state.process_map.steps || [];
  
  if (steps.length > 0) {
    const totalCycleTime = steps.reduce((sum, step) => sum + (step.duration || 0), 0);
    const totalCost = steps.reduce((sum, step) => sum + (step.cost || 0), 0);
    const avgQuality = steps.reduce((sum, step) => sum + (step.quality_score || 0), 0) / steps.length;
    
    this.process_management.current_state.process_map.total_cycle_time = totalCycleTime;
    this.process_management.current_state.process_map.total_cost = totalCost;
    
    // Update performance metrics
    if (!this.process_management.current_state.performance_metrics) {
      this.process_management.current_state.performance_metrics = {};
    }
    
    this.process_management.current_state.performance_metrics.efficiency = {
      cycle_time: totalCycleTime,
      ...this.process_management.current_state.performance_metrics.efficiency
    };
    
    this.process_management.current_state.performance_metrics.quality = {
      quality_score: avgQuality,
      ...this.process_management.current_state.performance_metrics.quality
    };
  }
};

advancedOperationalExcellenceSchema.methods.generateInsights = function() {
  const insights = [];
  
  // Analyze process efficiency
  const utilizationRate = this.resource_optimization?.capacity_management?.current_capacity?.utilization_rate;
  if (utilizationRate) {
    if (utilizationRate > 95) {
      insights.push({
        type: 'warning',
        category: 'capacity',
        insight: `Utilization rate of ${utilizationRate.toFixed(1)}% indicates potential capacity constraints`,
        recommendation: 'Consider capacity expansion or demand management'
      });
    } else if (utilizationRate < 60) {
      insights.push({
        type: 'opportunity',
        category: 'efficiency',
        insight: `Low utilization rate of ${utilizationRate.toFixed(1)}% presents efficiency improvement opportunity`,
        recommendation: 'Analyze demand patterns and optimize resource allocation'
      });
    }
  }
  
  // Analyze quality metrics
  const qualityScore = this.quality_management?.quality_control?.quality_metrics?.overall_quality_score;
  if (qualityScore && qualityScore < 80) {
    insights.push({
      type: 'concern',
      category: 'quality',
      insight: `Quality score of ${qualityScore.toFixed(1)} is below target`,
      recommendation: 'Implement quality improvement initiatives and root cause analysis'
    });
  }
  
  // Analyze innovation pipeline
  const activeInnovations = this.innovation_technology?.innovation_initiatives?.filter(
    init => init.status === 'development' || init.status === 'testing'
  ).length || 0;
  
  if (activeInnovations === 0) {
    insights.push({
      type: 'opportunity',
      category: 'innovation',
      insight: 'No active innovation initiatives detected',
      recommendation: 'Consider launching innovation projects to maintain competitive advantage'
    });
  }
  
  return insights;
};

// Pre-save middleware
advancedOperationalExcellenceSchema.pre('save', function(next) {
  this.lifecycle.updated_at = new Date();
  
  // Auto-generate operation ID if not present
  if (!this.operationId) {
    this.operationId = `op_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Update metadata
  this.metadata.last_updated = new Date();
  
  // Calculate next review date if not set
  if (!this.lifecycle.next_review && this.lifecycle.review_frequency) {
    const now = new Date();
    switch (this.lifecycle.review_frequency) {
      case 'weekly':
        this.lifecycle.next_review = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        break;
      case 'monthly':
        this.lifecycle.next_review = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        break;
      case 'quarterly':
        this.lifecycle.next_review = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        this.lifecycle.next_review = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    }
  }
  
  next();
});

module.exports = mongoose.model('AdvancedOperationalExcellence', advancedOperationalExcellenceSchema);