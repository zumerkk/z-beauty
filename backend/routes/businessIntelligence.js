const express = require('express');
const router = express.Router();
const BusinessIntelligence = require('../models/BusinessIntelligence');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validation');
const { body, param, query } = require('express-validator');

// Get all business intelligence reports with filtering and pagination
router.get('/', authenticateToken, requireRole(['admin', 'manager', 'analyst']), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      type,
      category,
      priority,
      confidentiality,
      search,
      sortBy = 'updated_at',
      sortOrder = 'desc'
    } = req.query;

    const query = { 'lifecycle_management.is_active': true };
    
    // Apply filters
    if (type) query['classification.type'] = type;
    if (category) query['classification.category'] = category;
    if (priority) query['classification.priority'] = priority;
    if (confidentiality) query['classification.confidentiality'] = confidentiality;
    
    // Search functionality
    if (search) {
      query.$or = [
        { 'identification.title': { $regex: search, $options: 'i' } },
        { 'identification.description': { $regex: search, $options: 'i' } },
        { 'classification.reportId': { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [reports, total] = await Promise.all([
      BusinessIntelligence.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('classification.owner.id', 'name email')
        .select('-intelligence.financial.detailed_analysis -intelligence.customer.detailed_segments'), // Exclude large objects for list view
      BusinessIntelligence.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: reports,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching business intelligence reports:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get business intelligence report by ID
router.get('/:id', authenticateToken, requireRole(['admin', 'manager', 'analyst']), async (req, res) => {
  try {
    const report = await BusinessIntelligence.findById(req.params.id)
      .populate('classification.owner.id', 'name email phone')
      .populate('sharing.shared_with.user.id', 'name email')
      .populate('alerts.recipients.id', 'name email');

    if (!report) {
      return res.status(404).json({ success: false, message: 'Business intelligence report not found' });
    }

    // Check access permissions
    const hasAccess = 
      report.classification.owner.id.toString() === req.user.id ||
      report.sharing.shared_with.some(share => share.user.id.toString() === req.user.id) ||
      ['admin', 'manager'].includes(req.user.role);

    if (!hasAccess) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, data: report });
  } catch (error) {
    console.error('Error fetching business intelligence report:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create new business intelligence report
router.post('/', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'analyst']),
  [
    body('identification.title').notEmpty().withMessage('Report title is required'),
    body('identification.description').notEmpty().withMessage('Description is required'),
    body('classification.type').isIn([
      'financial', 'operational', 'customer', 'market', 'strategic', 
      'performance', 'risk', 'compliance', 'predictive', 'executive'
    ]).withMessage('Valid report type is required'),
    body('classification.category').isIn([
      'dashboard', 'analytical', 'operational', 'strategic', 'regulatory', 
      'ad-hoc', 'scheduled', 'real-time', 'historical', 'predictive'
    ]).withMessage('Valid category is required'),
    body('time_scope.period.start_date').isISO8601().withMessage('Valid start date is required'),
    body('time_scope.period.end_date').isISO8601().withMessage('Valid end date is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const report = new BusinessIntelligence({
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

      await report.save();

      res.status(201).json({ success: true, data: report });
    } catch (error) {
      console.error('Error creating business intelligence report:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Update business intelligence report
router.put('/:id', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'analyst']),
  async (req, res) => {
    try {
      const report = await BusinessIntelligence.findById(req.params.id);
      if (!report) {
        return res.status(404).json({ success: false, message: 'Business intelligence report not found' });
      }

      // Check ownership or admin access
      if (report.classification.owner.id.toString() !== req.user.id && !['admin', 'manager'].includes(req.user.role)) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      // Update fields
      Object.keys(req.body).forEach(key => {
        if (key !== '_id' && key !== 'reportId') {
          report[key] = req.body[key];
        }
      });

      report.metadata.updated_by = {
        id: req.user.id,
        name: req.user.name
      };

      await report.save();

      res.json({ success: true, data: report });
    } catch (error) {
      console.error('Error updating business intelligence report:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Generate insights
router.post('/:id/generate-insights', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'analyst']),
  async (req, res) => {
    try {
      const report = await BusinessIntelligence.findById(req.params.id);
      if (!report) {
        return res.status(404).json({ success: false, message: 'Business intelligence report not found' });
      }

      const insights = await report.generateInsights();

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

// Calculate next refresh
router.get('/:id/next-refresh', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'analyst']),
  async (req, res) => {
    try {
      const report = await BusinessIntelligence.findById(req.params.id);
      if (!report) {
        return res.status(404).json({ success: false, message: 'Business intelligence report not found' });
      }

      const nextRefresh = report.calculateNextRefresh();

      res.json({ 
        success: true, 
        data: { nextRefresh }
      });
    } catch (error) {
      console.error('Error calculating next refresh:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add alert
router.post('/:id/alerts', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'analyst']),
  [
    body('name').notEmpty().withMessage('Alert name is required'),
    body('type').isIn(['threshold', 'anomaly', 'trend', 'schedule']).withMessage('Valid alert type is required'),
    body('condition').notEmpty().withMessage('Alert condition is required'),
    body('recipients').isArray().withMessage('Recipients must be an array')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const report = await BusinessIntelligence.findById(req.params.id);
      if (!report) {
        return res.status(404).json({ success: false, message: 'Business intelligence report not found' });
      }

      await report.addAlert(req.body);

      res.json({ success: true, message: 'Alert added successfully' });
    } catch (error) {
      console.error('Error adding alert:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add visualization
router.post('/:id/visualizations', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'analyst']),
  [
    body('name').notEmpty().withMessage('Visualization name is required'),
    body('type').isIn([
      'chart', 'graph', 'table', 'map', 'gauge', 'scorecard', 
      'heatmap', 'treemap', 'sankey', 'funnel'
    ]).withMessage('Valid visualization type is required'),
    body('data_source').notEmpty().withMessage('Data source is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const report = await BusinessIntelligence.findById(req.params.id);
      if (!report) {
        return res.status(404).json({ success: false, message: 'Business intelligence report not found' });
      }

      await report.addVisualization(req.body);

      res.json({ success: true, message: 'Visualization added successfully' });
    } catch (error) {
      console.error('Error adding visualization:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Update access permissions
router.put('/:id/access', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  [
    body('shared_with').isArray().withMessage('Shared with must be an array'),
    body('access_level').isIn(['view', 'edit', 'admin']).withMessage('Valid access level is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const report = await BusinessIntelligence.findById(req.params.id);
      if (!report) {
        return res.status(404).json({ success: false, message: 'Business intelligence report not found' });
      }

      await report.updateAccess(req.body.shared_with, req.body.access_level);

      res.json({ success: true, message: 'Access permissions updated successfully' });
    } catch (error) {
      console.error('Error updating access permissions:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Publish report
router.post('/:id/publish', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'analyst']),
  async (req, res) => {
    try {
      const report = await BusinessIntelligence.findById(req.params.id);
      if (!report) {
        return res.status(404).json({ success: false, message: 'Business intelligence report not found' });
      }

      await report.publish();

      res.json({ success: true, message: 'Report published successfully' });
    } catch (error) {
      console.error('Error publishing report:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get reports by owner
router.get('/analytics/by-owner/:ownerId', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { ownerId } = req.params;
      const { type, category, status } = req.query;
      
      const options = {};
      if (type) options.type = type;
      if (category) options.category = category;
      if (status) options.status = status;
      
      const reports = await BusinessIntelligence.findByOwner(ownerId, options);
      
      res.json({ success: true, data: reports });
    } catch (error) {
      console.error('Error fetching reports by owner:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get reports due for refresh
router.get('/analytics/due-for-refresh', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'analyst']),
  async (req, res) => {
    try {
      const { hours = 24 } = req.query;
      const reports = await BusinessIntelligence.findDueForRefresh(parseInt(hours));
      
      res.json({ success: true, data: reports });
    } catch (error) {
      console.error('Error fetching reports due for refresh:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get executive summary
router.get('/analytics/executive-summary', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { timeframe = 'monthly' } = req.query;
      const summary = await BusinessIntelligence.getExecutiveSummary(timeframe);
      
      res.json({ success: true, data: summary });
    } catch (error) {
      console.error('Error fetching executive summary:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get business intelligence dashboard data
router.get('/analytics/dashboard', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'analyst']),
  async (req, res) => {
    try {
      const [totalReports, publishedReports, dueForRefresh, recentActivity] = await Promise.all([
        BusinessIntelligence.countDocuments({ 'lifecycle_management.is_active': true }),
        BusinessIntelligence.countDocuments({ 
          'lifecycle_management.is_active': true,
          'lifecycle_management.status': 'published'
        }),
        BusinessIntelligence.findDueForRefresh(24),
        BusinessIntelligence.find({ 'lifecycle_management.is_active': true })
          .sort({ 'metadata.updated_at': -1 })
          .limit(10)
          .populate('classification.owner.id', 'name email')
          .select('identification classification metadata')
      ]);
      
      res.json({ 
        success: true, 
        data: {
          totalReports,
          publishedReports,
          dueForRefreshCount: dueForRefresh.length,
          recentActivity
        }
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get report performance metrics
router.get('/analytics/performance-metrics', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { timeframe = 'monthly' } = req.query;
      
      const metrics = await BusinessIntelligence.aggregate([
        { $match: { 'lifecycle_management.is_active': true } },
        { $group: {
          _id: '$classification.type',
          count: { $sum: 1 },
          avgHealthScore: { $avg: '$healthScore' },
          avgDataFreshness: { $avg: '$dataFreshness' }
        }},
        { $sort: { count: -1 } }
      ]);
      
      res.json({ success: true, data: metrics });
    } catch (error) {
      console.error('Error fetching performance metrics:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get data quality insights
router.get('/analytics/data-quality', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'analyst']),
  async (req, res) => {
    try {
      const qualityInsights = await BusinessIntelligence.aggregate([
        { $match: { 'lifecycle_management.is_active': true } },
        { $group: {
          _id: null,
          avgAccuracy: { $avg: '$data_quality.accuracy' },
          avgCompleteness: { $avg: '$data_quality.completeness' },
          avgConsistency: { $avg: '$data_quality.consistency' },
          avgTimeliness: { $avg: '$data_quality.timeliness' },
          totalReports: { $sum: 1 },
          lowQualityReports: {
            $sum: {
              $cond: [
                { $lt: [{ $avg: ['$data_quality.accuracy', '$data_quality.completeness', '$data_quality.consistency', '$data_quality.timeliness'] }, 70] },
                1,
                0
              ]
            }
          }
        }}
      ]);
      
      res.json({ success: true, data: qualityInsights[0] || {} });
    } catch (error) {
      console.error('Error fetching data quality insights:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Archive business intelligence report
router.delete('/:id', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const report = await BusinessIntelligence.findById(req.params.id);
      if (!report) {
        return res.status(404).json({ success: false, message: 'Business intelligence report not found' });
      }

      await report.archive(req.body.reason || 'Manual archive');
      
      res.json({ success: true, message: 'Business intelligence report archived successfully' });
    } catch (error) {
      console.error('Error archiving business intelligence report:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

module.exports = router;