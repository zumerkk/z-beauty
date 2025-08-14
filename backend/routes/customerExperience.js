const express = require('express');
const router = express.Router();
const CustomerExperience = require('../models/CustomerExperience');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validation');
const { body, param, query } = require('express-validator');

// Get all customer experience records with filtering and pagination
router.get('/', authenticateToken, requireRole(['admin', 'manager', 'staff']), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      stage,
      satisfaction_level,
      priority,
      search,
      sortBy = 'updated_at',
      sortOrder = 'desc'
    } = req.query;

    const query = { 'lifecycle_management.is_active': true };
    
    // Apply filters
    if (stage) query['journey.current_stage'] = stage;
    if (satisfaction_level) query['metrics.satisfaction.overall_score'] = { $gte: parseFloat(satisfaction_level) };
    if (priority) query['classification.priority'] = priority;
    
    // Search functionality
    if (search) {
      query.$or = [
        { 'identification.name': { $regex: search, $options: 'i' } },
        { 'identification.description': { $regex: search, $options: 'i' } },
        { 'classification.experienceId': { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [experiences, total] = await Promise.all([
      CustomerExperience.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('customerId', 'name email phone')
        .populate('classification.owner.id', 'name email')
        .select('-interactions.detailed_log -feedback.detailed_responses'), // Exclude large arrays for list view
      CustomerExperience.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: experiences,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching customer experience records:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get customer experience record by ID
router.get('/:id', authenticateToken, requireRole(['admin', 'manager', 'staff']), async (req, res) => {
  try {
    const experience = await CustomerExperience.findById(req.params.id)
      .populate('customerId', 'name email phone avatar')
      .populate('classification.owner.id', 'name email phone')
      .populate('interactions.staff_member.id', 'name email')
      .populate('feedback.surveys.responses.staff_member.id', 'name email')
      .populate('monitoring.alerts.assigned_to.id', 'name email');

    if (!experience) {
      return res.status(404).json({ success: false, message: 'Customer experience record not found' });
    }

    res.json({ success: true, data: experience });
  } catch (error) {
    console.error('Error fetching customer experience record:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create new customer experience record
router.post('/', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  [
    body('customerId').isMongoId().withMessage('Valid customer ID is required'),
    body('identification.name').notEmpty().withMessage('Experience name is required'),
    body('identification.description').notEmpty().withMessage('Description is required'),
    body('journey.type').isIn([
      'onboarding', 'service-delivery', 'support', 'sales', 'retention', 
      'upsell', 'complaint-resolution', 'feedback', 'loyalty'
    ]).withMessage('Valid journey type is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      // Check if experience record already exists for this customer and journey type
      const existingRecord = await CustomerExperience.findOne({ 
        customerId: req.body.customerId,
        'journey.type': req.body.journey.type,
        'lifecycle_management.is_active': true
      });
      
      if (existingRecord) {
        return res.status(400).json({ 
          success: false, 
          message: 'Active experience record already exists for this customer and journey type' 
        });
      }

      const experience = new CustomerExperience({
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

      await experience.save();

      res.status(201).json({ success: true, data: experience });
    } catch (error) {
      console.error('Error creating customer experience record:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Update customer experience record
router.put('/:id', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  async (req, res) => {
    try {
      const experience = await CustomerExperience.findById(req.params.id);
      if (!experience) {
        return res.status(404).json({ success: false, message: 'Customer experience record not found' });
      }

      // Update fields
      Object.keys(req.body).forEach(key => {
        if (key !== '_id' && key !== 'experienceId' && key !== 'customerId') {
          experience[key] = req.body[key];
        }
      });

      experience.metadata.updated_by = {
        id: req.user.id,
        name: req.user.name
      };

      await experience.save();

      res.json({ success: true, data: experience });
    } catch (error) {
      console.error('Error updating customer experience record:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add touchpoint
router.post('/:id/touchpoints', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  [
    body('name').notEmpty().withMessage('Touchpoint name is required'),
    body('type').isIn([
      'website', 'mobile-app', 'phone', 'email', 'sms', 'in-person', 
      'social-media', 'chat', 'video-call', 'self-service'
    ]).withMessage('Valid touchpoint type is required'),
    body('channel').notEmpty().withMessage('Channel is required'),
    body('interaction_date').isISO8601().withMessage('Valid interaction date is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const experience = await CustomerExperience.findById(req.params.id);
      if (!experience) {
        return res.status(404).json({ success: false, message: 'Customer experience record not found' });
      }

      const touchpointData = {
        ...req.body,
        staff_member: {
          id: req.user.id,
          name: req.user.name
        }
      };

      await experience.addTouchpoint(touchpointData);

      res.json({ success: true, message: 'Touchpoint added successfully' });
    } catch (error) {
      console.error('Error adding touchpoint:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add feedback
router.post('/:id/feedback', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  [
    body('type').isIn(['survey', 'review', 'complaint', 'suggestion', 'compliment']).withMessage('Valid feedback type is required'),
    body('source').isIn(['direct', 'survey', 'social-media', 'review-site', 'phone', 'email', 'in-person']).withMessage('Valid feedback source is required'),
    body('content').notEmpty().withMessage('Feedback content is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const experience = await CustomerExperience.findById(req.params.id);
      if (!experience) {
        return res.status(404).json({ success: false, message: 'Customer experience record not found' });
      }

      await experience.addFeedback(req.body);

      res.json({ success: true, message: 'Feedback added successfully' });
    } catch (error) {
      console.error('Error adding feedback:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Update metrics
router.put('/:id/metrics', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  [
    body('satisfaction.overall_score').isFloat({ min: 0, max: 10 }).withMessage('Satisfaction score must be between 0 and 10'),
    body('effort.score').isFloat({ min: 0, max: 10 }).withMessage('Effort score must be between 0 and 10'),
    body('emotion.valence').isFloat({ min: -1, max: 1 }).withMessage('Emotion valence must be between -1 and 1')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const experience = await CustomerExperience.findById(req.params.id);
      if (!experience) {
        return res.status(404).json({ success: false, message: 'Customer experience record not found' });
      }

      await experience.updateMetrics(req.body);

      res.json({ success: true, message: 'Metrics updated successfully' });
    } catch (error) {
      console.error('Error updating metrics:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add alert
router.post('/:id/alerts', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  [
    body('type').isIn(['satisfaction-drop', 'effort-spike', 'negative-emotion', 'complaint', 'churn-risk']).withMessage('Valid alert type is required'),
    body('severity').isIn(['low', 'medium', 'high', 'critical']).withMessage('Valid severity is required'),
    body('message').notEmpty().withMessage('Alert message is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const experience = await CustomerExperience.findById(req.params.id);
      if (!experience) {
        return res.status(404).json({ success: false, message: 'Customer experience record not found' });
      }

      const alertData = {
        ...req.body,
        assigned_to: {
          id: req.user.id,
          name: req.user.name
        }
      };

      await experience.addAlert(alertData);

      res.json({ success: true, message: 'Alert added successfully' });
    } catch (error) {
      console.error('Error adding alert:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get customer analytics
router.get('/analytics/by-customer/:customerId', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  async (req, res) => {
    try {
      const { customerId } = req.params;
      const { timeframe = 'monthly' } = req.query;
      
      const analytics = await CustomerExperience.getCustomerAnalytics(customerId, timeframe);
      
      res.json({ success: true, data: analytics });
    } catch (error) {
      console.error('Error fetching customer analytics:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get at-risk customers
router.get('/analytics/at-risk', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { threshold = 5 } = req.query;
      const customers = await CustomerExperience.findAtRiskCustomers(parseFloat(threshold));
      
      res.json({ success: true, data: customers });
    } catch (error) {
      console.error('Error fetching at-risk customers:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get journey analytics
router.get('/analytics/journey/:journeyType', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { journeyType } = req.params;
      const { timeframe = 'monthly' } = req.query;
      
      const analytics = await CustomerExperience.getJourneyAnalytics(journeyType, timeframe);
      
      res.json({ success: true, data: analytics });
    } catch (error) {
      console.error('Error fetching journey analytics:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get experience dashboard data
router.get('/analytics/dashboard', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  async (req, res) => {
    try {
      const [totalExperiences, avgSatisfaction, atRiskCount, recentFeedback] = await Promise.all([
        CustomerExperience.countDocuments({ 'lifecycle_management.is_active': true }),
        CustomerExperience.aggregate([
          { $match: { 'lifecycle_management.is_active': true } },
          { $group: { _id: null, avgSatisfaction: { $avg: '$metrics.satisfaction.overall_score' } } }
        ]),
        CustomerExperience.findAtRiskCustomers(5),
        CustomerExperience.find({ 'lifecycle_management.is_active': true })
          .sort({ 'feedback.last_feedback_date': -1 })
          .limit(10)
          .populate('customerId', 'name email')
          .select('customerId feedback.recent_feedback metrics.satisfaction')
      ]);
      
      res.json({ 
        success: true, 
        data: {
          totalExperiences,
          avgSatisfaction: avgSatisfaction[0]?.avgSatisfaction || 0,
          atRiskCount: atRiskCount.length,
          recentFeedback
        }
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get satisfaction trends
router.get('/analytics/satisfaction-trends', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { timeframe = 'monthly', journeyType } = req.query;
      
      const matchStage = { 'lifecycle_management.is_active': true };
      if (journeyType) {
        matchStage['journey.type'] = journeyType;
      }
      
      const trends = await CustomerExperience.aggregate([
        { $match: matchStage },
        { $group: {
          _id: {
            month: { $month: '$metadata.updated_at' },
            year: { $year: '$metadata.updated_at' },
            journeyType: '$journey.type'
          },
          avgSatisfaction: { $avg: '$metrics.satisfaction.overall_score' },
          avgEffort: { $avg: '$metrics.effort.score' },
          count: { $sum: 1 }
        }},
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]);
      
      res.json({ success: true, data: trends });
    } catch (error) {
      console.error('Error fetching satisfaction trends:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get touchpoint performance
router.get('/analytics/touchpoint-performance', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const performance = await CustomerExperience.aggregate([
        { $match: { 'lifecycle_management.is_active': true } },
        { $unwind: '$journey.touchpoints' },
        { $group: {
          _id: {
            type: '$journey.touchpoints.type',
            channel: '$journey.touchpoints.channel'
          },
          avgSatisfaction: { $avg: '$journey.touchpoints.satisfaction_score' },
          avgEffort: { $avg: '$journey.touchpoints.effort_score' },
          totalInteractions: { $sum: 1 },
          avgDuration: { $avg: '$journey.touchpoints.duration_minutes' }
        }},
        { $sort: { avgSatisfaction: -1 } }
      ]);
      
      res.json({ success: true, data: performance });
    } catch (error) {
      console.error('Error fetching touchpoint performance:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get NPS analysis
router.get('/analytics/nps-analysis', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { timeframe = 'quarterly' } = req.query;
      
      const npsAnalysis = await CustomerExperience.aggregate([
        { $match: { 'lifecycle_management.is_active': true } },
        { $group: {
          _id: null,
          avgNPS: { $avg: '$metrics.loyalty.nps_score' },
          promoters: {
            $sum: {
              $cond: [{ $gte: ['$metrics.loyalty.nps_score', 9] }, 1, 0]
            }
          },
          passives: {
            $sum: {
              $cond: [
                { $and: [{ $gte: ['$metrics.loyalty.nps_score', 7] }, { $lt: ['$metrics.loyalty.nps_score', 9] }] },
                1,
                0
              ]
            }
          },
          detractors: {
            $sum: {
              $cond: [{ $lt: ['$metrics.loyalty.nps_score', 7] }, 1, 0]
            }
          },
          totalResponses: { $sum: 1 }
        }}
      ]);
      
      res.json({ success: true, data: npsAnalysis[0] || {} });
    } catch (error) {
      console.error('Error fetching NPS analysis:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Archive customer experience record
router.delete('/:id', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const experience = await CustomerExperience.findById(req.params.id);
      if (!experience) {
        return res.status(404).json({ success: false, message: 'Customer experience record not found' });
      }

      experience.lifecycle_management.status = 'archived';
      experience.lifecycle_management.is_active = false;
      experience.lifecycle_management.archive_date = new Date();
      experience.lifecycle_management.archive_reason = req.body.reason || 'Manual archive';
      
      await experience.save();
      
      res.json({ success: true, message: 'Customer experience record archived successfully' });
    } catch (error) {
      console.error('Error archiving customer experience record:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

module.exports = router;