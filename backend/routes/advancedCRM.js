const express = require('express');
const router = express.Router();
const AdvancedCRM = require('../models/AdvancedCRM');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validation');
const { body, param, query } = require('express-validator');

// Get all CRM records with filtering and pagination
router.get('/', authenticateToken, requireRole(['admin', 'manager', 'staff']), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      stage,
      tier,
      minValue,
      search,
      sortBy = 'updated_at',
      sortOrder = 'desc'
    } = req.query;

    const query = { 'lifecycle_management.is_active': true };
    
    // Apply filters
    if (stage) query['lifecycle.stage'] = stage;
    if (tier) query['sales.loyalty_program.tier'] = tier;
    if (minValue) query['analytics.predictive.lifetime_value.predicted'] = { $gte: parseFloat(minValue) };
    
    // Search functionality
    if (search) {
      query.$or = [
        { 'profile.personal.first_name': { $regex: search, $options: 'i' } },
        { 'profile.personal.last_name': { $regex: search, $options: 'i' } },
        { 'profile.contact.primary_email': { $regex: search, $options: 'i' } },
        { 'profile.contact.primary_phone': { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [crmRecords, total] = await Promise.all([
      AdvancedCRM.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('customerId', 'name email phone')
        .select('-interactions -notes -tasks'), // Exclude large arrays for list view
      AdvancedCRM.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: crmRecords,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching CRM records:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get CRM record by ID
router.get('/:id', authenticateToken, requireRole(['admin', 'manager', 'staff']), async (req, res) => {
  try {
    const crmRecord = await AdvancedCRM.findById(req.params.id)
      .populate('customerId', 'name email phone avatar')
      .populate('relationships.account_manager.id', 'name email')
      .populate('tasks.assigned_to.id', 'name email')
      .populate('notes.author.id', 'name email');

    if (!crmRecord) {
      return res.status(404).json({ success: false, message: 'CRM record not found' });
    }

    res.json({ success: true, data: crmRecord });
  } catch (error) {
    console.error('Error fetching CRM record:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create new CRM record
router.post('/', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  [
    body('customerId').isMongoId().withMessage('Valid customer ID is required'),
    body('profile.personal.first_name').notEmpty().withMessage('First name is required'),
    body('profile.personal.last_name').notEmpty().withMessage('Last name is required'),
    body('profile.contact.primary_email').isEmail().withMessage('Valid email is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      // Check if CRM record already exists for this customer
      const existingRecord = await AdvancedCRM.findOne({ customerId: req.body.customerId });
      if (existingRecord) {
        return res.status(400).json({ 
          success: false, 
          message: 'CRM record already exists for this customer' 
        });
      }

      const crmRecord = new AdvancedCRM({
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

      await crmRecord.save();
      await crmRecord.updateCustomerScore();
      await crmRecord.updateDataQuality();

      res.status(201).json({ success: true, data: crmRecord });
    } catch (error) {
      console.error('Error creating CRM record:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Update CRM record
router.put('/:id', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  async (req, res) => {
    try {
      const crmRecord = await AdvancedCRM.findById(req.params.id);
      if (!crmRecord) {
        return res.status(404).json({ success: false, message: 'CRM record not found' });
      }

      // Update fields
      Object.keys(req.body).forEach(key => {
        if (key !== '_id' && key !== 'crmId' && key !== 'customerId') {
          crmRecord[key] = req.body[key];
        }
      });

      crmRecord.metadata.updated_by = {
        id: req.user.id,
        name: req.user.name
      };

      await crmRecord.save();
      await crmRecord.updateCustomerScore();
      await crmRecord.updateDataQuality();

      res.json({ success: true, data: crmRecord });
    } catch (error) {
      console.error('Error updating CRM record:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add interaction
router.post('/:id/interactions', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  [
    body('type').isIn([
      'appointment', 'consultation', 'phone-call', 'email', 'sms', 
      'in-person', 'social-media', 'website-visit', 'complaint', 
      'compliment', 'inquiry', 'support'
    ]).withMessage('Valid interaction type is required'),
    body('subject').notEmpty().withMessage('Subject is required'),
    body('summary').notEmpty().withMessage('Summary is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const crmRecord = await AdvancedCRM.findById(req.params.id);
      if (!crmRecord) {
        return res.status(404).json({ success: false, message: 'CRM record not found' });
      }

      const interactionData = {
        ...req.body,
        staff_member: {
          id: req.user.id,
          name: req.user.name
        }
      };

      await crmRecord.addInteraction(interactionData);

      res.json({ success: true, message: 'Interaction added successfully' });
    } catch (error) {
      console.error('Error adding interaction:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add note
router.post('/:id/notes', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  [
    body('content').notEmpty().withMessage('Note content is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('visibility').isIn(['public', 'internal', 'private']).withMessage('Valid visibility level is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const crmRecord = await AdvancedCRM.findById(req.params.id);
      if (!crmRecord) {
        return res.status(404).json({ success: false, message: 'CRM record not found' });
      }

      await crmRecord.addNote(req.body, req.user.id, req.user.name);

      res.json({ success: true, message: 'Note added successfully' });
    } catch (error) {
      console.error('Error adding note:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add task
router.post('/:id/tasks', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  [
    body('title').notEmpty().withMessage('Task title is required'),
    body('type').isIn(['follow-up', 'reminder', 'action-item', 'appointment']).withMessage('Valid task type is required'),
    body('assigned_to.id').isMongoId().withMessage('Valid assignee ID is required'),
    body('due_date').isISO8601().withMessage('Valid due date is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const crmRecord = await AdvancedCRM.findById(req.params.id);
      if (!crmRecord) {
        return res.status(404).json({ success: false, message: 'CRM record not found' });
      }

      await crmRecord.addTask(req.body, req.user.id, req.user.name);

      res.json({ success: true, message: 'Task added successfully' });
    } catch (error) {
      console.error('Error adding task:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add opportunity
router.post('/:id/opportunities', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  [
    body('name').notEmpty().withMessage('Opportunity name is required'),
    body('value').isNumeric().withMessage('Valid opportunity value is required'),
    body('stage').isIn(['prospecting', 'qualification', 'proposal', 'negotiation', 'closed-won', 'closed-lost']).withMessage('Valid stage is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const crmRecord = await AdvancedCRM.findById(req.params.id);
      if (!crmRecord) {
        return res.status(404).json({ success: false, message: 'CRM record not found' });
      }

      const opportunityData = {
        ...req.body,
        owner: {
          id: req.user.id,
          name: req.user.name
        }
      };

      await crmRecord.addOpportunity(opportunityData);

      res.json({ success: true, message: 'Opportunity added successfully' });
    } catch (error) {
      console.error('Error adding opportunity:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get customer analytics
router.get('/analytics/summary', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { timeframe = 'monthly' } = req.query;
      const analytics = await AdvancedCRM.getCustomerAnalytics(timeframe);
      
      res.json({ success: true, data: analytics });
    } catch (error) {
      console.error('Error fetching customer analytics:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get high-value customers
router.get('/analytics/high-value', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { threshold = 5000 } = req.query;
      const customers = await AdvancedCRM.findHighValueCustomers(parseFloat(threshold));
      
      res.json({ success: true, data: customers });
    } catch (error) {
      console.error('Error fetching high-value customers:', error);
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
      const customers = await AdvancedCRM.findAtRiskCustomers();
      
      res.json({ success: true, data: customers });
    } catch (error) {
      console.error('Error fetching at-risk customers:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get customers by lifecycle stage
router.get('/analytics/by-stage/:stage', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'staff']),
  async (req, res) => {
    try {
      const { stage } = req.params;
      const { tier, minValue, limit } = req.query;
      
      const options = {};
      if (tier) options.tier = tier;
      if (minValue) options.minValue = parseFloat(minValue);
      if (limit) options.limit = parseInt(limit);
      
      const customers = await AdvancedCRM.findByStage(stage, options);
      
      res.json({ success: true, data: customers });
    } catch (error) {
      console.error('Error fetching customers by stage:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get customers by segment
router.get('/analytics/by-segment/:segmentName', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const { segmentName } = req.params;
      const customers = await AdvancedCRM.findBySegment(segmentName);
      
      res.json({ success: true, data: customers });
    } catch (error) {
      console.error('Error fetching customers by segment:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Update customer score manually
router.post('/:id/update-score', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const crmRecord = await AdvancedCRM.findById(req.params.id);
      if (!crmRecord) {
        return res.status(404).json({ success: false, message: 'CRM record not found' });
      }

      await crmRecord.updateCustomerScore();
      
      res.json({ 
        success: true, 
        message: 'Customer score updated successfully',
        data: {
          healthScore: crmRecord.healthScore,
          customerTier: crmRecord.customerTier,
          customerScore: crmRecord.analytics.customer_score,
          churnRisk: crmRecord.analytics.predictive.churn_risk
        }
      });
    } catch (error) {
      console.error('Error updating customer score:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Archive CRM record
router.delete('/:id', 
  authenticateToken, 
  requireRole(['admin', 'manager']),
  async (req, res) => {
    try {
      const crmRecord = await AdvancedCRM.findById(req.params.id);
      if (!crmRecord) {
        return res.status(404).json({ success: false, message: 'CRM record not found' });
      }

      crmRecord.lifecycle_management.status = 'archived';
      crmRecord.lifecycle_management.is_active = false;
      crmRecord.lifecycle_management.archive_date = new Date();
      crmRecord.lifecycle_management.archive_reason = req.body.reason || 'Manual archive';
      
      await crmRecord.save();
      
      res.json({ success: true, message: 'CRM record archived successfully' });
    } catch (error) {
      console.error('Error archiving CRM record:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

module.exports = router;