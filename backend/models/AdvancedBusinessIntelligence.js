const mongoose = require('mongoose');

// Advanced Business Intelligence and Decision Support System
const advancedBusinessIntelligenceSchema = new mongoose.Schema({
  // Report Identification
  reportId: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  
  // Classification and Metadata
  classification: {
    type: {
      type: String,
      enum: [
        'executive-dashboard',
        'operational-report',
        'financial-analysis',
        'customer-analytics',
        'performance-scorecard',
        'market-intelligence',
        'predictive-analysis',
        'risk-assessment',
        'compliance-report',
        'strategic-planning'
      ],
      required: true
    },
    category: {
      type: String,
      enum: [
        'daily',
        'weekly',
        'monthly',
        'quarterly',
        'annual',
        'ad-hoc',
        'real-time',
        'triggered'
      ]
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
    },
    business_unit: String,
    department: String,
    owner: {
      id: mongoose.Schema.Types.ObjectId,
      name: String,
      email: String
    }
  },
  
  // Time Scope and Context
  time_scope: {
    period: {
      start_date: Date,
      end_date: Date,
      fiscal_year: String,
      fiscal_quarter: String,
      fiscal_month: String
    },
    granularity: {
      type: String,
      enum: ['hourly', 'daily', 'weekly', 'monthly', 'quarterly', 'yearly']
    },
    comparison_periods: [{
      label: String,
      start_date: Date,
      end_date: Date,
      type: {
        type: String,
        enum: ['previous-period', 'year-over-year', 'custom']
      }
    }],
    timezone: String,
    business_calendar: {
      working_days: [String],
      holidays: [Date],
      peak_seasons: [{
        name: String,
        start_date: Date,
        end_date: Date
      }]
    }
  },
  
  // Executive Summary
  executive_summary: {
    key_findings: [{
      finding: String,
      impact: {
        type: String,
        enum: ['positive', 'negative', 'neutral']
      },
      confidence: Number, // 0-100
      supporting_data: String
    }],
    
    recommendations: [{
      recommendation: String,
      priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      },
      expected_impact: String,
      timeline: String,
      resources_required: String,
      risk_level: String,
      success_metrics: [String]
    }],
    
    risk_factors: [{
      risk: String,
      probability: Number, // 0-100
      impact: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      },
      mitigation: String,
      owner: String
    }],
    
    opportunities: [{
      opportunity: String,
      potential_value: Number,
      probability: Number,
      timeline: String,
      requirements: String,
      next_steps: String
    }],
    
    overall_health: {
      score: Number, // 0-100
      trend: {
        type: String,
        enum: ['improving', 'stable', 'declining']
      },
      key_drivers: [String]
    }
  },
  
  // Financial Intelligence
  financial_intelligence: {
    revenue_analysis: {
      total_revenue: Number,
      revenue_growth: Number,
      revenue_by_service: [{
        service_id: String,
        service_name: String,
        revenue: Number,
        percentage: Number,
        growth: Number
      }],
      revenue_by_channel: [{
        channel: String,
        revenue: Number,
        percentage: Number,
        growth: Number
      }],
      revenue_by_customer_segment: [{
        segment: String,
        revenue: Number,
        percentage: Number,
        customer_count: Number,
        avg_revenue_per_customer: Number
      }],
      seasonal_patterns: [{
        period: String,
        revenue: Number,
        variance: Number
      }],
      forecasted_revenue: [{
        period: String,
        forecast: Number,
        confidence_interval: {
          lower: Number,
          upper: Number
        }
      }]
    },
    
    profitability_analysis: {
      gross_profit: Number,
      gross_margin: Number,
      operating_profit: Number,
      operating_margin: Number,
      net_profit: Number,
      net_margin: Number,
      ebitda: Number,
      ebitda_margin: Number,
      profit_by_service: [{
        service_id: String,
        service_name: String,
        revenue: Number,
        cost: Number,
        profit: Number,
        margin: Number
      }],
      cost_structure: {
        fixed_costs: Number,
        variable_costs: Number,
        cost_of_goods_sold: Number,
        operating_expenses: Number,
        cost_breakdown: [{
          category: String,
          amount: Number,
          percentage: Number
        }]
      }
    },
    
    cash_flow_analysis: {
      operating_cash_flow: Number,
      investing_cash_flow: Number,
      financing_cash_flow: Number,
      net_cash_flow: Number,
      cash_conversion_cycle: Number,
      working_capital: Number,
      cash_runway: Number, // months
      burn_rate: Number
    },
    
    financial_ratios: {
      liquidity: {
        current_ratio: Number,
        quick_ratio: Number,
        cash_ratio: Number
      },
      efficiency: {
        asset_turnover: Number,
        inventory_turnover: Number,
        receivables_turnover: Number
      },
      profitability: {
        return_on_assets: Number,
        return_on_equity: Number,
        return_on_investment: Number
      },
      leverage: {
        debt_to_equity: Number,
        debt_to_assets: Number,
        interest_coverage: Number
      }
    }
  },
  
  // Customer Intelligence
  customer_intelligence: {
    customer_metrics: {
      total_customers: Number,
      new_customers: Number,
      active_customers: Number,
      churned_customers: Number,
      customer_growth_rate: Number,
      customer_retention_rate: Number,
      customer_churn_rate: Number,
      customer_reactivation_rate: Number
    },
    
    customer_value: {
      average_customer_value: Number,
      customer_lifetime_value: Number,
      customer_acquisition_cost: Number,
      ltv_to_cac_ratio: Number,
      payback_period: Number,
      value_distribution: [{
        segment: String,
        customer_count: Number,
        total_value: Number,
        avg_value: Number,
        percentage: Number
      }]
    },
    
    customer_behavior: {
      purchase_frequency: Number,
      average_order_value: Number,
      repeat_purchase_rate: Number,
      cross_sell_rate: Number,
      upsell_rate: Number,
      referral_rate: Number,
      satisfaction_score: Number,
      net_promoter_score: Number,
      customer_effort_score: Number
    },
    
    segmentation_analysis: [{
      segment_name: String,
      customer_count: Number,
      percentage: Number,
      avg_value: Number,
      growth_rate: Number,
      characteristics: [String],
      opportunities: [String]
    }],
    
    churn_analysis: {
      churn_rate: Number,
      churn_reasons: [{
        reason: String,
        percentage: Number,
        impact: String
      }],
      at_risk_customers: Number,
      churn_prediction_accuracy: Number,
      retention_initiatives: [{
        initiative: String,
        success_rate: Number,
        cost: Number,
        roi: Number
      }]
    }
  },
  
  // Operational Intelligence
  operational_intelligence: {
    capacity_analysis: {
      total_capacity: Number,
      utilized_capacity: Number,
      utilization_rate: Number,
      peak_utilization: Number,
      capacity_by_service: [{
        service: String,
        capacity: Number,
        utilization: Number,
        efficiency: Number
      }],
      capacity_by_staff: [{
        staff_id: String,
        staff_name: String,
        capacity: Number,
        utilization: Number,
        productivity: Number
      }],
      bottlenecks: [{
        area: String,
        impact: String,
        recommendation: String
      }]
    },
    
    service_performance: {
      total_services: Number,
      completed_services: Number,
      cancelled_services: Number,
      no_show_rate: Number,
      completion_rate: Number,
      average_service_time: Number,
      service_quality_score: Number,
      service_efficiency: [{
        service: String,
        avg_duration: Number,
        standard_duration: Number,
        efficiency_ratio: Number,
        quality_score: Number
      }]
    },
    
    staff_performance: {
      total_staff: Number,
      active_staff: Number,
      avg_productivity: Number,
      avg_utilization: Number,
      staff_satisfaction: Number,
      turnover_rate: Number,
      training_completion_rate: Number,
      performance_distribution: [{
        performance_tier: String,
        staff_count: Number,
        percentage: Number,
        avg_revenue: Number
      }]
    },
    
    quality_metrics: {
      customer_satisfaction: Number,
      service_quality: Number,
      complaint_rate: Number,
      resolution_rate: Number,
      first_call_resolution: Number,
      quality_incidents: [{
        type: String,
        count: Number,
        trend: String,
        impact: String
      }]
    },
    
    inventory_intelligence: {
      inventory_turnover: Number,
      stock_out_rate: Number,
      excess_inventory: Number,
      inventory_accuracy: Number,
      carrying_cost: Number,
      inventory_by_category: [{
        category: String,
        value: Number,
        turnover: Number,
        margin: Number
      }]
    }
  },
  
  // Market Intelligence
  market_intelligence: {
    market_analysis: {
      market_size: Number,
      market_growth: Number,
      market_share: Number,
      addressable_market: Number,
      market_penetration: Number,
      competitive_position: String
    },
    
    competitive_analysis: [{
      competitor: String,
      market_share: Number,
      strengths: [String],
      weaknesses: [String],
      pricing_strategy: String,
      service_offerings: [String],
      competitive_advantage: String
    }],
    
    industry_trends: [{
      trend: String,
      impact: {
        type: String,
        enum: ['positive', 'negative', 'neutral']
      },
      timeline: String,
      strategic_implications: String,
      recommended_actions: [String]
    }],
    
    customer_acquisition: {
      acquisition_channels: [{
        channel: String,
        customers_acquired: Number,
        cost_per_acquisition: Number,
        conversion_rate: Number,
        roi: Number
      }],
      marketing_effectiveness: {
        total_marketing_spend: Number,
        marketing_roi: Number,
        cost_per_lead: Number,
        lead_conversion_rate: Number,
        campaign_performance: [{
          campaign: String,
          spend: Number,
          leads: Number,
          conversions: Number,
          roi: Number
        }]
      }
    }
  },
  
  // Predictive Analytics
  predictive_analytics: {
    revenue_forecasting: {
      next_month: {
        forecast: Number,
        confidence: Number,
        factors: [String]
      },
      next_quarter: {
        forecast: Number,
        confidence: Number,
        factors: [String]
      },
      next_year: {
        forecast: Number,
        confidence: Number,
        factors: [String]
      },
      scenario_analysis: [{
        scenario: String,
        probability: Number,
        revenue_impact: Number,
        key_assumptions: [String]
      }]
    },
    
    demand_forecasting: {
      service_demand: [{
        service: String,
        predicted_demand: Number,
        confidence: Number,
        seasonality_factor: Number,
        trend_factor: Number
      }],
      capacity_requirements: [{
        period: String,
        required_capacity: Number,
        current_capacity: Number,
        gap: Number,
        recommendation: String
      }]
    },
    
    customer_predictions: {
      churn_predictions: [{
        customer_segment: String,
        predicted_churn_rate: Number,
        confidence: Number,
        key_factors: [String],
        intervention_recommendations: [String]
      }],
      lifetime_value_predictions: [{
        customer_segment: String,
        predicted_ltv: Number,
        confidence: Number,
        growth_potential: Number
      }]
    },
    
    risk_predictions: [{
      risk_type: String,
      probability: Number,
      potential_impact: Number,
      time_horizon: String,
      early_warning_indicators: [String],
      mitigation_strategies: [String]
    }]
  },
  
  // Performance Scorecards
  performance_scorecards: {
    balanced_scorecard: {
      financial: {
        score: Number,
        metrics: [{
          metric: String,
          actual: Number,
          target: Number,
          variance: Number,
          trend: String
        }]
      },
      customer: {
        score: Number,
        metrics: [{
          metric: String,
          actual: Number,
          target: Number,
          variance: Number,
          trend: String
        }]
      },
      internal_process: {
        score: Number,
        metrics: [{
          metric: String,
          actual: Number,
          target: Number,
          variance: Number,
          trend: String
        }]
      },
      learning_growth: {
        score: Number,
        metrics: [{
          metric: String,
          actual: Number,
          target: Number,
          variance: Number,
          trend: String
        }]
      }
    },
    
    kpi_dashboard: [{
      kpi_name: String,
      category: String,
      current_value: Number,
      target_value: Number,
      previous_value: Number,
      variance_to_target: Number,
      variance_to_previous: Number,
      trend: {
        type: String,
        enum: ['up', 'down', 'stable']
      },
      status: {
        type: String,
        enum: ['on-track', 'at-risk', 'off-track']
      },
      unit: String,
      frequency: String,
      owner: String
    }],
    
    department_scorecards: [{
      department: String,
      overall_score: Number,
      performance_areas: [{
        area: String,
        score: Number,
        metrics: [{
          metric: String,
          value: Number,
          target: Number,
          status: String
        }]
      }]
    }]
  },
  
  // Strategic Insights
  strategic_insights: {
    swot_analysis: {
      strengths: [{
        strength: String,
        impact: String,
        leverage_opportunities: [String]
      }],
      weaknesses: [{
        weakness: String,
        impact: String,
        improvement_actions: [String]
      }],
      opportunities: [{
        opportunity: String,
        potential_value: Number,
        probability: Number,
        requirements: [String],
        timeline: String
      }],
      threats: [{
        threat: String,
        potential_impact: Number,
        probability: Number,
        mitigation_strategies: [String]
      }]
    },
    
    growth_opportunities: [{
      opportunity: String,
      category: {
        type: String,
        enum: ['market-expansion', 'product-development', 'operational-efficiency', 'strategic-partnership']
      },
      potential_revenue: Number,
      investment_required: Number,
      roi_estimate: Number,
      timeline: String,
      risk_level: String,
      success_factors: [String],
      next_steps: [String]
    }],
    
    competitive_positioning: {
      market_position: String,
      competitive_advantages: [String],
      differentiation_factors: [String],
      areas_for_improvement: [String],
      strategic_recommendations: [String]
    },
    
    innovation_insights: [{
      innovation_area: String,
      current_state: String,
      future_vision: String,
      gap_analysis: [String],
      innovation_opportunities: [String],
      investment_priorities: [String]
    }]
  },
  
  // Data Quality and Validation
  data_quality: {
    data_sources: [{
      source: String,
      last_updated: Date,
      reliability_score: Number,
      completeness: Number,
      accuracy: Number
    }],
    validation_checks: [{
      check_name: String,
      status: {
        type: String,
        enum: ['passed', 'failed', 'warning']
      },
      details: String,
      impact: String
    }],
    data_freshness: {
      last_refresh: Date,
      refresh_frequency: String,
      next_refresh: Date,
      data_lag: Number // hours
    },
    confidence_score: Number // Overall confidence in the report data
  },
  
  // Visualizations and Charts
  visualizations: [{
    chart_id: String,
    title: String,
    type: {
      type: String,
      enum: [
        'line-chart',
        'bar-chart',
        'pie-chart',
        'scatter-plot',
        'heatmap',
        'gauge',
        'table',
        'treemap',
        'funnel',
        'waterfall'
      ]
    },
    data_source: String,
    configuration: mongoose.Schema.Types.Mixed,
    insights: [String],
    drill_down_available: Boolean,
    export_formats: [String]
  }],
  
  // Alerts and Notifications
  alerts: [{
    alert_id: String,
    type: {
      type: String,
      enum: ['threshold', 'anomaly', 'trend', 'forecast']
    },
    severity: {
      type: String,
      enum: ['info', 'warning', 'critical']
    },
    metric: String,
    condition: String,
    current_value: Number,
    threshold_value: Number,
    message: String,
    triggered_at: Date,
    acknowledged: Boolean,
    acknowledged_by: String,
    acknowledged_at: Date,
    action_taken: String,
    resolution_notes: String
  }],
  
  // Sharing and Distribution
  sharing: {
    access_control: {
      public: Boolean,
      authorized_users: [{
        user_id: mongoose.Schema.Types.ObjectId,
        user_name: String,
        access_level: {
          type: String,
          enum: ['view', 'comment', 'edit', 'admin']
        },
        granted_by: String,
        granted_at: Date
      }],
      authorized_roles: [{
        role: String,
        access_level: String
      }],
      departments: [String],
      expiry_date: Date
    },
    
    distribution: {
      email_recipients: [{
        email: String,
        name: String,
        frequency: String,
        format: String
      }],
      scheduled_delivery: {
        enabled: Boolean,
        frequency: String,
        time: String,
        timezone: String,
        format: String,
        recipients: [String]
      },
      export_history: [{
        exported_by: String,
        export_date: Date,
        format: String,
        recipient: String
      }]
    },
    
    collaboration: {
      comments: [{
        comment_id: String,
        user_id: mongoose.Schema.Types.ObjectId,
        user_name: String,
        comment: String,
        timestamp: Date,
        replies: [{
          user_id: mongoose.Schema.Types.ObjectId,
          user_name: String,
          reply: String,
          timestamp: Date
        }]
      }],
      annotations: [{
        annotation_id: String,
        user_id: mongoose.Schema.Types.ObjectId,
        user_name: String,
        chart_id: String,
        position: {
          x: Number,
          y: Number
        },
        note: String,
        timestamp: Date
      }]
    }
  },
  
  // Metadata and System Information
  metadata: {
    version: {
      type: String,
      default: '1.0.0'
    },
    generation_time: Number, // seconds
    data_processing_time: Number, // seconds
    report_size: Number, // bytes
    complexity_score: Number,
    automation_level: {
      type: String,
      enum: ['manual', 'semi-automated', 'fully-automated']
    },
    dependencies: [String],
    tags: [String],
    custom_fields: mongoose.Schema.Types.Mixed
  },
  
  // Lifecycle Management
  lifecycle: {
    status: {
      type: String,
      enum: ['draft', 'generating', 'ready', 'published', 'archived', 'error'],
      default: 'draft'
    },
    created_at: {
      type: Date,
      default: Date.now
    },
    updated_at: Date,
    published_at: Date,
    archived_at: Date,
    next_refresh: Date,
    auto_refresh: Boolean,
    refresh_frequency: String,
    retention_period: Number, // days
    is_active: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true,
  collection: 'advanced_business_intelligence'
});

// Indexes for performance
advancedBusinessIntelligenceSchema.index({ reportId: 1 }, { unique: true });
advancedBusinessIntelligenceSchema.index({ 'classification.type': 1 });
advancedBusinessIntelligenceSchema.index({ 'classification.category': 1 });
advancedBusinessIntelligenceSchema.index({ 'classification.owner.id': 1 });
advancedBusinessIntelligenceSchema.index({ 'time_scope.period.start_date': 1, 'time_scope.period.end_date': 1 });
advancedBusinessIntelligenceSchema.index({ 'lifecycle.status': 1, 'lifecycle.is_active': 1 });
advancedBusinessIntelligenceSchema.index({ 'lifecycle.next_refresh': 1 });
advancedBusinessIntelligenceSchema.index({ 'data_quality.confidence_score': -1 });
advancedBusinessIntelligenceSchema.index({ 'executive_summary.overall_health.score': -1 });

// Virtual for overall health assessment
advancedBusinessIntelligenceSchema.virtual('healthAssessment').get(function() {
  const healthScore = this.executive_summary?.overall_health?.score || 50;
  
  if (healthScore >= 90) return 'excellent';
  if (healthScore >= 80) return 'good';
  if (healthScore >= 70) return 'fair';
  if (healthScore >= 60) return 'poor';
  return 'critical';
});

// Virtual for data freshness indicator
advancedBusinessIntelligenceSchema.virtual('dataFreshness').get(function() {
  if (!this.data_quality?.data_freshness?.last_refresh) return 'unknown';
  
  const hoursSinceRefresh = (new Date() - this.data_quality.data_freshness.last_refresh) / (1000 * 60 * 60);
  
  if (hoursSinceRefresh <= 1) return 'very-fresh';
  if (hoursSinceRefresh <= 6) return 'fresh';
  if (hoursSinceRefresh <= 24) return 'acceptable';
  if (hoursSinceRefresh <= 72) return 'stale';
  return 'very-stale';
});

// Static methods
advancedBusinessIntelligenceSchema.statics.findByOwner = function(ownerId, options = {}) {
  const query = {
    'classification.owner.id': ownerId,
    'lifecycle.is_active': true
  };
  
  if (options.type) query['classification.type'] = options.type;
  if (options.category) query['classification.category'] = options.category;
  
  return this.find(query)
    .sort({ 'lifecycle.updated_at': -1 })
    .limit(options.limit || 20);
};

advancedBusinessIntelligenceSchema.statics.findDueForRefresh = function() {
  return this.find({
    'lifecycle.auto_refresh': true,
    'lifecycle.next_refresh': { $lte: new Date() },
    'lifecycle.status': { $in: ['ready', 'published'] },
    'lifecycle.is_active': true
  }).sort({ 'lifecycle.next_refresh': 1 });
};

advancedBusinessIntelligenceSchema.statics.getExecutiveSummary = function(timeframe = 'monthly') {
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
        'lifecycle.status': 'published',
        'time_scope.period.start_date': { $gte: startDate }
      }
    },
    {
      $group: {
        _id: '$classification.type',
        count: { $sum: 1 },
        avgHealthScore: { $avg: '$executive_summary.overall_health.score' },
        avgConfidence: { $avg: '$data_quality.confidence_score' },
        criticalAlerts: {
          $sum: {
            $size: {
              $filter: {
                input: '$alerts',
                cond: { $eq: ['$$this.severity', 'critical'] }
              }
            }
          }
        },
        totalRecommendations: {
          $sum: { $size: '$executive_summary.recommendations' }
        }
      }
    }
  ]);
};

advancedBusinessIntelligenceSchema.statics.findByHealthScore = function(minScore = 70) {
  return this.find({
    'executive_summary.overall_health.score': { $gte: minScore },
    'lifecycle.is_active': true,
    'lifecycle.status': 'published'
  }).sort({ 'executive_summary.overall_health.score': -1 });
};

advancedBusinessIntelligenceSchema.statics.getPerformanceTrends = function(reportType, periods = 6) {
  return this.aggregate([
    {
      $match: {
        'classification.type': reportType,
        'lifecycle.is_active': true,
        'lifecycle.status': 'published'
      }
    },
    {
      $sort: { 'time_scope.period.start_date': -1 }
    },
    {
      $limit: periods
    },
    {
      $project: {
        period: '$time_scope.period',
        healthScore: '$executive_summary.overall_health.score',
        keyMetrics: '$performance_scorecards.kpi_dashboard',
        recommendations: { $size: '$executive_summary.recommendations' },
        risks: { $size: '$executive_summary.risk_factors' }
      }
    }
  ]);
};

// Instance methods
advancedBusinessIntelligenceSchema.methods.generateInsights = function() {
  const insights = [];
  
  // Analyze financial performance
  if (this.financial_intelligence?.revenue_analysis?.revenue_growth) {
    const growth = this.financial_intelligence.revenue_analysis.revenue_growth;
    if (growth > 10) {
      insights.push({
        type: 'positive',
        category: 'financial',
        insight: `Strong revenue growth of ${growth.toFixed(1)}% indicates healthy business expansion`,
        confidence: 85
      });
    } else if (growth < -5) {
      insights.push({
        type: 'negative',
        category: 'financial',
        insight: `Revenue decline of ${Math.abs(growth).toFixed(1)}% requires immediate attention`,
        confidence: 90
      });
    }
  }
  
  // Analyze customer metrics
  if (this.customer_intelligence?.customer_metrics?.customer_churn_rate) {
    const churnRate = this.customer_intelligence.customer_metrics.customer_churn_rate;
    if (churnRate > 15) {
      insights.push({
        type: 'warning',
        category: 'customer',
        insight: `High churn rate of ${churnRate.toFixed(1)}% indicates customer retention issues`,
        confidence: 80
      });
    }
  }
  
  // Analyze operational efficiency
  if (this.operational_intelligence?.capacity_analysis?.utilization_rate) {
    const utilization = this.operational_intelligence.capacity_analysis.utilization_rate;
    if (utilization > 90) {
      insights.push({
        type: 'warning',
        category: 'operational',
        insight: `High utilization rate of ${utilization.toFixed(1)}% may indicate capacity constraints`,
        confidence: 75
      });
    } else if (utilization < 60) {
      insights.push({
        type: 'opportunity',
        category: 'operational',
        insight: `Low utilization rate of ${utilization.toFixed(1)}% presents opportunity for efficiency improvements`,
        confidence: 70
      });
    }
  }
  
  return insights;
};

advancedBusinessIntelligenceSchema.methods.calculateNextRefresh = function() {
  if (!this.lifecycle.auto_refresh || !this.lifecycle.refresh_frequency) {
    return null;
  }
  
  const now = new Date();
  const frequency = this.lifecycle.refresh_frequency;
  
  switch (frequency) {
    case 'hourly':
      return new Date(now.getTime() + 60 * 60 * 1000);
    case 'daily':
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    case 'weekly':
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    case 'monthly':
      const nextMonth = new Date(now);
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      return nextMonth;
    default:
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
  }
};

advancedBusinessIntelligenceSchema.methods.addAlert = function(alertData) {
  this.alerts.push({
    alert_id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    triggered_at: new Date(),
    acknowledged: false,
    ...alertData
  });
  return this.save();
};

advancedBusinessIntelligenceSchema.methods.addVisualization = function(vizData) {
  this.visualizations.push({
    chart_id: `chart_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    ...vizData
  });
  return this.save();
};

advancedBusinessIntelligenceSchema.methods.updateAccessControl = function(userId, accessLevel, grantedBy) {
  const existingAccess = this.sharing.access_control.authorized_users.find(
    user => user.user_id.toString() === userId.toString()
  );
  
  if (existingAccess) {
    existingAccess.access_level = accessLevel;
    existingAccess.granted_by = grantedBy;
    existingAccess.granted_at = new Date();
  } else {
    this.sharing.access_control.authorized_users.push({
      user_id: userId,
      access_level: accessLevel,
      granted_by: grantedBy,
      granted_at: new Date()
    });
  }
  
  return this.save();
};

advancedBusinessIntelligenceSchema.methods.publish = function() {
  this.lifecycle.status = 'published';
  this.lifecycle.published_at = new Date();
  this.lifecycle.next_refresh = this.calculateNextRefresh();
  return this.save();
};

advancedBusinessIntelligenceSchema.methods.archive = function(reason) {
  this.lifecycle.status = 'archived';
  this.lifecycle.archived_at = new Date();
  this.lifecycle.is_active = false;
  if (reason) {
    this.metadata.custom_fields = this.metadata.custom_fields || {};
    this.metadata.custom_fields.archive_reason = reason;
  }
  return this.save();
};

// Pre-save middleware
advancedBusinessIntelligenceSchema.pre('save', function(next) {
  this.lifecycle.updated_at = new Date();
  
  // Auto-generate report ID if not present
  if (!this.reportId) {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 6);
    this.reportId = `bi_${timestamp}_${random}`;
  }
  
  // Update metadata
  this.metadata.version = this.metadata.version || '1.0.0';
  
  // Calculate data quality confidence score
  if (this.data_quality?.data_sources?.length > 0) {
    const avgReliability = this.data_quality.data_sources.reduce(
      (sum, source) => sum + (source.reliability_score || 50), 0
    ) / this.data_quality.data_sources.length;
    
    const avgCompleteness = this.data_quality.data_sources.reduce(
      (sum, source) => sum + (source.completeness || 50), 0
    ) / this.data_quality.data_sources.length;
    
    this.data_quality.confidence_score = (avgReliability + avgCompleteness) / 2;
  }
  
  next();
});

module.exports = mongoose.model('AdvancedBusinessIntelligence', advancedBusinessIntelligenceSchema);