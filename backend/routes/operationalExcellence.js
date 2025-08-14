const express = require('express');
const router = express.Router();
const OperationalExcellence = require('../models/OperationalExcellence');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validation');
const { body, param, query } = require('express-validator');

// Get all operational excellence records with filtering and pagination
router.get('/', authenticateToken, requireRole(['admin', 'manager', 'operations']), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      priority,
      status,
      department,
      search,
      sortBy = 'updated_at',
      sortOrder = 'desc'
    } = req.query;

    const query = { 'lifecycle_management.is_active': true };
    
    // Apply filters
    if (category) query['classification.category'] = category;
    if (priority) query['classification.priority'] = priority;
    if (status) query['classification.status'] = status;
    if (department) query['classification.department'] = department;
    
    // Search functionality
    if (search) {
      query.$or = [
        { 'identification.name': { $regex: search, $options: 'i' } },
        { 'identification.description': { $regex: search, $options: 'i' } },
        { 'classification.operationId': { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [operations, total] = await Promise.all([
      OperationalExcellence.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('classification.owner.id', 'name email')
        .select('-process_management.current_state.detailed_steps -analytics.historical_data'), // Exclude large arrays for list view
      OperationalExcellence.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: operations,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching operational excellence records:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get operational excellence record by ID
router.get('/:id', authenticateToken, requireRole(['admin', 'manager', 'operations']), async (req, res) => {
  try {
    const operation = await OperationalExcellence.findById(req.params.id)
      .populate('classification.owner.id', 'name email phone')
      .populate('process_management.improvement_initiatives.owner.id', 'name email')
      .populate('collaboration.internal_teams.members.id', 'name email')
      .populate('risk_management.operational_risks.owner.id', 'name email');

    if (!operation) {
      return res.status(404).json({ success: false, message: 'Operational excellence record not found' });
    }

    res.json({ success: true, data: operation });
  } catch (error) {
    console.error('Error fetching operational excellence record:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create new operational excellence record
router.post('/', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  [
    body('identification.name').notEmpty().withMessage('Operation name is required'),
    body('identification.description').notEmpty().withMessage('Description is required'),
    body('classification.category').isIn([
      'process-improvement', 'quality-management', 'performance-optimization',
      'resource-management', 'risk-mitigation', 'innovation', 'sustainability',
      'compliance', 'customer-experience', 'operational-efficiency'
    ]).withMessage('Valid category is required'),
    body('classification.priority').isIn(['low', 'medium', 'high', 'critical']).withMessage('Valid priority is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const operation = new OperationalExcellence({
        ...req.body,
        classification: {
          ...req.body.classification,
          owner: {
            id: req.user.id,
            name: req.user.name,
            email: req.user.email
          }
        }
      });

      await operation.save();

      res.status(201).json({ success: true, data: operation });
    } catch (error) {
      console.error('Error creating operational excellence record:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Update operational excellence record
router.put('/:id', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'operations']),
  async (req, res) => {
    try {
      const operation = await OperationalExcellence.findById(req.params.id);
      if (!operation) {
        return res.status(404).json({ success: false, message: 'Operational excellence record not found' });
      }

      // Update fields
      Object.keys(req.body).forEach(key => {
        if (key !== '_id' && key !== 'operationId') {
          operation[key] = req.body[key];
        }
      });

      operation.metadata.updated_by = {
        id: req.user.id,
        name: req.user.name
      };

      await operation.save();

      res.json({ success: true, data: operation });
    } catch (error) {
      console.error('Error updating operational excellence record:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add process
router.post('/:id/processes', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'operations']),
  [
    body('name').notEmpty().withMessage('Process name is required'),
    body('type').isIn(['core', 'support', 'management']).withMessage('Valid process type is required'),
    body('description').notEmpty().withMessage('Process description is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const operation = await OperationalExcellence.findById(req.params.id);
      if (!operation) {
        return res.status(404).json({ success: false, message: 'Operational excellence record not found' });
      }

      const processData = {
        ...req.body,
        owner: {
          id: req.user.id,
          name: req.user.name
        }
      };

      await operation.addProcess(processData);

      res.json({ success: true, message: 'Process added successfully' });
    } catch (error) {
      console.error('Error adding process:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add improvement initiative
router.post('/:id/initiatives', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'operations']),
  [
    body('name').notEmpty().withMessage('Initiative name is required'),
    body('type').isIn(['lean', 'six-sigma', 'kaizen', 'automation', 'digitalization', 'other']).withMessage('Valid initiative type is required'),
    body('expected_benefits').notEmpty().withMessage('Expected benefits are required'),
    body('target_completion').isISO8601().withMessage('Valid target completion date is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const operation = await OperationalExcellence.findById(req.params.id);
      if (!operation) {
        return res.status(404).json({ success: false, message: 'Operational excellence record not found' });
      }

      const initiativeData = {
        ...req.body,
        owner: {
          id: req.user.id,
          name: req.user.name
        }
      };

      await operation.addImprovementInitiative(initiativeData);

      res.json({ success: true, message: 'Improvement initiative added successfully' });
    } catch (error) {
      console.error('Error adding improvement initiative:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Update initiative status
router.put('/:id/initiatives/:initiativeId/status', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'operations']),
  [
    body('status').isIn(['planning', 'in-progress', 'on-hold', 'completed', 'cancelled']).withMessage('Valid status is required'),
    body('progress_percentage').isFloat({ min: 0, max: 100 }).withMessage('Progress must be between 0 and 100')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const operation = await OperationalExcellence.findById(req.params.id);
      if (!operation) {
        return res.status(404).json({ success: false, message: 'Operational excellence record not found' });
      }

      await operation.updateInitiativeStatus(
        req.params.initiativeId,
        req.body.status,
        req.body.progress_percentage,
        req.body.notes
      );

      res.json({ success: true, message: 'Initiative status updated successfully' });
    } catch (error) {
      console.error('Error updating initiative status:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add risk
router.post('/:id/risks', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'operations']),
  [
    body('name').notEmpty().withMessage('Risk name is required'),
    body('category').isIn(['operational', 'financial', 'strategic', 'compliance', 'reputational', 'technology']).withMessage('Valid risk category is required'),
    body('probability').isIn(['very-low', 'low', 'medium', 'high', 'very-high']).withMessage('Valid probability is required'),
    body('impact').isIn(['very-low', 'low', 'medium', 'high', 'very-high']).withMessage('Valid impact is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const operation = await OperationalExcellence.findById(req.params.id);
      if (!operation) {
        return res.status(404).json({ success: false, message: 'Operational excellence record not found' });
      }

      const riskData = {
        ...req.body,
        owner: {
          id: req.user.id,
          name: req.user.name
        }
      };

      await operation.addRisk(riskData);

      res.json({ success: true, message: 'Risk added successfully' });
    } catch (error) {
      console.error('Error adding risk:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Calculate process metrics
router.post('/:id/calculate-metrics', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'operations']),
  async (req, res) => {
    try {
      const operation = await OperationalExcellence.findById(req.params.id);
      if (!operation) {
        return res.status(404).json({ success: false, message: 'Operational excellence record not found' });
      }

      const metrics = await operation.calculateProcessMetrics();

      res.json({ 
        success: true, 
        message: 'Process metrics calculated successfully',
        data: metrics
      });
    } catch (error) {
      console.error('Error calculating process metrics:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Generate insights
router.post('/:id/generate-insights', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'operations']),
  async (req, res) => {
    try {
      const operation = await OperationalExcellence.findById(req.params.id);
      if (!operation) {
        return res.status(404).json({ success: false, message: 'Operational excellence record not found' });
      }

      const insights = await operation.generateInsights();

      res.json({ 
        success: true, 
        message: 'Insights generated successfully',
        data: insights
      });
    } catch (error) {
      console.error('Error generating insights:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get operations by owner
router.get('/analytics/by-owner/:ownerId', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { ownerId } = req.params;
      const { status, category } = req.query;
      
      const options = {};
      if (status) options.status = status;
      if (category) options.category = category;
      
      const operations = await OperationalExcellence.findByOwner(ownerId, options);
      
      res.json({ success: true, data: operations });
    } catch (error) {
      console.error('Error fetching operations by owner:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get performance summary
router.get('/analytics/performance-summary', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { timeframe = 'monthly' } = req.query;
      const summary = await OperationalExcellence.getPerformanceSummary(timeframe);
      
      res.json({ success: true, data: summary });
    } catch (error) {
      console.error('Error fetching performance summary:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get improvement opportunities
router.get('/analytics/improvement-opportunities', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { category, priority } = req.query;
      
      const options = {};
      if (category) options.category = category;
      if (priority) options.priority = priority;
      
      const opportunities = await OperationalExcellence.findImprovementOpportunities(options);
      
      res.json({ success: true, data: opportunities });
    } catch (error) {
      console.error('Error fetching improvement opportunities:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get risk assessment
router.get('/analytics/risk-assessment', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { riskLevel = 'medium' } = req.query;
      const assessment = await OperationalExcellence.getRiskAssessment(riskLevel);
      
      res.json({ success: true, data: assessment });
    } catch (error) {
      console.error('Error fetching risk assessment:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get operational excellence dashboard data
router.get('/analytics/dashboard', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'operations']),
  async (req, res) => {
    try {
      const [totalOperations, activeInitiatives, highRisks, performanceSummary] = await Promise.all([
        OperationalExcellence.countDocuments({ 'lifecycle_management.is_active': true }),
        OperationalExcellence.aggregate([
          { $match: { 'lifecycle_management.is_active': true } },
          { $unwind: '$process_management.improvement_initiatives' },
          { $match: { 'process_management.improvement_initiatives.status': { $in: ['planning', 'in-progress'] } } },
          { $count: 'activeInitiatives' }
        ]),
        OperationalExcellence.aggregate([
          { $match: { 'lifecycle_management.is_active': true } },
          { $unwind: '$risk_management.operational_risks' },
          { $match: { 'risk_management.operational_risks.risk_level': { $in: ['high', 'very-high'] } } },
          { $count: 'highRisks' }
        ]),
        OperationalExcellence.getPerformanceSummary('monthly')
      ]);
      
      res.json({ 
        success: true, 
        data: {
          totalOperations,
          activeInitiatives: activeInitiatives[0]?.activeInitiatives || 0,
          highRisks: highRisks[0]?.highRisks || 0,
          performanceSummary
        }
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get KPI trends
router.get('/analytics/kpi-trends', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'operations']),
  async (req, res) => {
    try {
      const { timeframe = 'monthly', kpiType } = req.query;
      
      const matchStage = { 'lifecycle_management.is_active': true };
      if (kpiType) {
        matchStage['performance_management.kpis.name'] = kpiType;
      }
      
      const trends = await OperationalExcellence.aggregate([
        { $match: matchStage },
        { $unwind: '$performance_management.kpis' },
        { $group: {
          _id: {
            month: { $month: '$performance_management.kpis.last_updated' },
            year: { $year: '$performance_management.kpis.last_updated' },
            kpi: '$performance_management.kpis.name'
          },
          avgValue: { $avg: '$performance_management.kpis.current_value' },
          count: { $sum: 1 }
        }},
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]);
      
      res.json({ success: true, data: trends });
    } catch (error) {
      console.error('Error fetching KPI trends:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Archive operational excellence record
router.delete('/:id', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const operation = await OperationalExcellence.findById(req.params.id);
      if (!operation) {
        return res.status(404).json({ success: false, message: 'Operational excellence record not found' });
      }

      operation.lifecycle_management.status = 'archived';
      operation.lifecycle_management.is_active = false;
      operation.lifecycle_management.archive_date = new Date();
      operation.lifecycle_management.archive_reason = req.body.reason || 'Manual archive';
      
      await operation.save();
      
      res.json({ success: true, message: 'Operational excellence record archived successfully' });
    } catch (error) {
      console.error('Error archiving operational excellence record:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

module.exports = router;