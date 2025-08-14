const express = require('express');
const router = express.Router();
const TalentManagement = require('../models/TalentManagement');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validation');
const { body, param, query } = require('express-validator');

// Get all talent records with filtering and pagination
router.get('/', authenticateToken, requireRole(['admin', 'manager', 'hr']), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      department,
      position,
      status,
      potential,
      search,
      sortBy = 'updated_at',
      sortOrder = 'desc'
    } = req.query;

    const query = { 'lifecycle_management.is_active': true };
    
    // Apply filters
    if (department) query['profile.professional.department'] = department;
    if (position) query['profile.professional.position'] = position;
    if (status) query['profile.professional.employment_status'] = status;
    if (potential) query['analytics.potential_assessment.overall_potential'] = potential;
    
    // Search functionality
    if (search) {
      query.$or = [
        { 'profile.personal.first_name': { $regex: search, $options: 'i' } },
        { 'profile.personal.last_name': { $regex: search, $options: 'i' } },
        { 'profile.personal.email': { $regex: search, $options: 'i' } },
        { 'profile.professional.employee_id': { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [talentRecords, total] = await Promise.all([
      TalentManagement.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('employeeId', 'name email avatar')
        .select('-performance.reviews -learning.training_history -performance.feedback'), // Exclude large arrays for list view
      TalentManagement.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: talentRecords,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching talent records:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get talent record by ID
router.get('/:id', authenticateToken, requireRole(['admin', 'manager', 'hr']), async (req, res) => {
  try {
    const talentRecord = await TalentManagement.findById(req.params.id)
      .populate('employeeId', 'name email phone avatar')
      .populate('career.succession_planning.potential_successors.id', 'name email')
      .populate('learning.mentoring.mentor.id', 'name email')
      .populate('learning.coaching.coach.id', 'name email')
      .populate('performance.reviews.reviewer.id', 'name email');

    if (!talentRecord) {
      return res.status(404).json({ success: false, message: 'Talent record not found' });
    }

    res.json({ success: true, data: talentRecord });
  } catch (error) {
    console.error('Error fetching talent record:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create new talent record
router.post('/', 
  authenticateToken, 
  requireRole(['admin', 'hr']),
  [
    body('employeeId').isMongoId().withMessage('Valid employee ID is required'),
    body('profile.personal.first_name').notEmpty().withMessage('First name is required'),
    body('profile.personal.last_name').notEmpty().withMessage('Last name is required'),
    body('profile.personal.email').isEmail().withMessage('Valid email is required'),
    body('profile.professional.department').notEmpty().withMessage('Department is required'),
    body('profile.professional.position').notEmpty().withMessage('Position is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      // Check if talent record already exists for this employee
      const existingRecord = await TalentManagement.findOne({ employeeId: req.body.employeeId });
      if (existingRecord) {
        return res.status(400).json({ 
          success: false, 
          message: 'Talent record already exists for this employee' 
        });
      }

      const talentRecord = new TalentManagement({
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

      await talentRecord.save();

      res.status(201).json({ success: true, data: talentRecord });
    } catch (error) {
      console.error('Error creating talent record:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Update talent record
router.put('/:id', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  async (req, res) => {
    try {
      const talentRecord = await TalentManagement.findById(req.params.id);
      if (!talentRecord) {
        return res.status(404).json({ success: false, message: 'Talent record not found' });
      }

      // Update fields
      Object.keys(req.body).forEach(key => {
        if (key !== '_id' && key !== 'talentId' && key !== 'employeeId') {
          talentRecord[key] = req.body[key];
        }
      });

      talentRecord.metadata.updated_by = {
        id: req.user.id,
        name: req.user.name
      };

      await talentRecord.save();

      res.json({ success: true, data: talentRecord });
    } catch (error) {
      console.error('Error updating talent record:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add performance review
router.post('/:id/performance/reviews', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  [
    body('review_period.start_date').isISO8601().withMessage('Valid start date is required'),
    body('review_period.end_date').isISO8601().withMessage('Valid end date is required'),
    body('overall_rating').isFloat({ min: 1, max: 5 }).withMessage('Overall rating must be between 1 and 5'),
    body('reviewer.id').isMongoId().withMessage('Valid reviewer ID is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const talentRecord = await TalentManagement.findById(req.params.id);
      if (!talentRecord) {
        return res.status(404).json({ success: false, message: 'Talent record not found' });
      }

      await talentRecord.addPerformanceReview(req.body);

      res.json({ success: true, message: 'Performance review added successfully' });
    } catch (error) {
      console.error('Error adding performance review:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Update skill proficiency
router.put('/:id/skills/:skillId', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  [
    body('proficiency_level').isInt({ min: 1, max: 5 }).withMessage('Proficiency level must be between 1 and 5'),
    body('last_assessed').isISO8601().withMessage('Valid assessment date is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const talentRecord = await TalentManagement.findById(req.params.id);
      if (!talentRecord) {
        return res.status(404).json({ success: false, message: 'Talent record not found' });
      }

      await talentRecord.updateSkillProficiency(
        req.params.skillId, 
        req.body.proficiency_level, 
        req.body.last_assessed,
        req.body.assessor
      );

      res.json({ success: true, message: 'Skill proficiency updated successfully' });
    } catch (error) {
      console.error('Error updating skill proficiency:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Update potential assessment
router.put('/:id/potential', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  [
    body('overall_potential').isIn(['low', 'medium', 'high', 'exceptional']).withMessage('Valid potential level is required'),
    body('leadership_potential').isFloat({ min: 1, max: 5 }).withMessage('Leadership potential must be between 1 and 5'),
    body('growth_potential').isFloat({ min: 1, max: 5 }).withMessage('Growth potential must be between 1 and 5')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const talentRecord = await TalentManagement.findById(req.params.id);
      if (!talentRecord) {
        return res.status(404).json({ success: false, message: 'Talent record not found' });
      }

      await talentRecord.updatePotentialAssessment(req.body, req.user.id, req.user.name);

      res.json({ success: true, message: 'Potential assessment updated successfully' });
    } catch (error) {
      console.error('Error updating potential assessment:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add training record
router.post('/:id/training', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  [
    body('program_name').notEmpty().withMessage('Program name is required'),
    body('type').isIn(['internal', 'external', 'online', 'certification', 'conference', 'workshop']).withMessage('Valid training type is required'),
    body('start_date').isISO8601().withMessage('Valid start date is required'),
    body('status').isIn(['planned', 'in-progress', 'completed', 'cancelled']).withMessage('Valid status is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const talentRecord = await TalentManagement.findById(req.params.id);
      if (!talentRecord) {
        return res.status(404).json({ success: false, message: 'Talent record not found' });
      }

      await talentRecord.addTraining(req.body);

      res.json({ success: true, message: 'Training record added successfully' });
    } catch (error) {
      console.error('Error adding training record:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Update flight risk
router.put('/:id/flight-risk', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  [
    body('risk_level').isIn(['low', 'medium', 'high', 'critical']).withMessage('Valid risk level is required'),
    body('risk_factors').isArray().withMessage('Risk factors must be an array')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const talentRecord = await TalentManagement.findById(req.params.id);
      if (!talentRecord) {
        return res.status(404).json({ success: false, message: 'Talent record not found' });
      }

      await talentRecord.updateFlightRisk(
        req.body.risk_level, 
        req.body.risk_factors, 
        req.body.mitigation_actions
      );

      res.json({ success: true, message: 'Flight risk updated successfully' });
    } catch (error) {
      console.error('Error updating flight risk:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Generate mitigation plan
router.post('/:id/mitigation-plan', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  async (req, res) => {
    try {
      const talentRecord = await TalentManagement.findById(req.params.id);
      if (!talentRecord) {
        return res.status(404).json({ success: false, message: 'Talent record not found' });
      }

      const mitigationPlan = await talentRecord.generateMitigationPlan();

      res.json({ 
        success: true, 
        message: 'Mitigation plan generated successfully',
        data: mitigationPlan
      });
    } catch (error) {
      console.error('Error generating mitigation plan:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Add goal
router.post('/:id/goals', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  [
    body('title').notEmpty().withMessage('Goal title is required'),
    body('type').isIn(['performance', 'development', 'career', 'project']).withMessage('Valid goal type is required'),
    body('target_date').isISO8601().withMessage('Valid target date is required'),
    body('success_criteria').isArray().withMessage('Success criteria must be an array')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const talentRecord = await TalentManagement.findById(req.params.id);
      if (!talentRecord) {
        return res.status(404).json({ success: false, message: 'Talent record not found' });
      }

      await talentRecord.addGoal(req.body);

      res.json({ success: true, message: 'Goal added successfully' });
    } catch (error) {
      console.error('Error adding goal:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Update goal progress
router.put('/:id/goals/:goalId/progress', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  [
    body('progress_percentage').isFloat({ min: 0, max: 100 }).withMessage('Progress must be between 0 and 100'),
    body('status').isIn(['not-started', 'in-progress', 'completed', 'on-hold', 'cancelled']).withMessage('Valid status is required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      const talentRecord = await TalentManagement.findById(req.params.id);
      if (!talentRecord) {
        return res.status(404).json({ success: false, message: 'Talent record not found' });
      }

      await talentRecord.updateGoalProgress(
        req.params.goalId,
        req.body.progress_percentage,
        req.body.status,
        req.body.notes
      );

      res.json({ success: true, message: 'Goal progress updated successfully' });
    } catch (error) {
      console.error('Error updating goal progress:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get talent analytics by department
router.get('/analytics/by-department/:department', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  async (req, res) => {
    try {
      const { department } = req.params;
      const analytics = await TalentManagement.getTalentAnalyticsByDepartment(department);
      
      res.json({ success: true, data: analytics });
    } catch (error) {
      console.error('Error fetching talent analytics by department:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get succession candidates
router.get('/analytics/succession-candidates/:position', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  async (req, res) => {
    try {
      const { position } = req.params;
      const { readiness } = req.query;
      
      const options = {};
      if (readiness) options.readiness = readiness;
      
      const candidates = await TalentManagement.findSuccessionCandidates(position, options);
      
      res.json({ success: true, data: candidates });
    } catch (error) {
      console.error('Error fetching succession candidates:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get high potential talent
router.get('/analytics/high-potential', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  async (req, res) => {
    try {
      const { department, minPerformance } = req.query;
      
      const options = {};
      if (department) options.department = department;
      if (minPerformance) options.minPerformance = parseFloat(minPerformance);
      
      const talent = await TalentManagement.findHighPotentialTalent(options);
      
      res.json({ success: true, data: talent });
    } catch (error) {
      console.error('Error fetching high potential talent:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get at-risk talent
router.get('/analytics/at-risk', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  async (req, res) => {
    try {
      const { riskLevel = 'medium' } = req.query;
      const talent = await TalentManagement.findAtRiskTalent(riskLevel);
      
      res.json({ success: true, data: talent });
    } catch (error) {
      console.error('Error fetching at-risk talent:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Get talent summary analytics
router.get('/analytics/summary', 
  authenticateToken, 
  requireRole(['admin', 'manager', 'hr']),
  async (req, res) => {
    try {
      const { timeframe = 'quarterly' } = req.query;
      
      const [totalTalent, highPotential, atRisk, departmentBreakdown] = await Promise.all([
        TalentManagement.countDocuments({ 'lifecycle_management.is_active': true }),
        TalentManagement.findHighPotentialTalent(),
        TalentManagement.findAtRiskTalent('medium'),
        TalentManagement.aggregate([
          { $match: { 'lifecycle_management.is_active': true } },
          { $group: {
            _id: '$profile.professional.department',
            count: { $sum: 1 },
            avgPerformance: { $avg: '$performance.current_rating' },
            highPotentialCount: {
              $sum: {
                $cond: [{ $eq: ['$analytics.potential_assessment.overall_potential', 'high'] }, 1, 0]
              }
            }
          }}
        ])
      ]);
      
      res.json({ 
        success: true, 
        data: {
          totalTalent,
          highPotentialCount: highPotential.length,
          atRiskCount: atRisk.length,
          departmentBreakdown
        }
      });
    } catch (error) {
      console.error('Error fetching talent summary analytics:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// Archive talent record
router.delete('/:id', 
  authenticateToken, 
  requireRole(['admin', 'hr']),
  async (req, res) => {
    try {
      const talentRecord = await TalentManagement.findById(req.params.id);
      if (!talentRecord) {
        return res.status(404).json({ success: false, message: 'Talent record not found' });
      }

      talentRecord.lifecycle_management.status = 'archived';
      talentRecord.lifecycle_management.is_active = false;
      talentRecord.lifecycle_management.archive_date = new Date();
      talentRecord.lifecycle_management.archive_reason = req.body.reason || 'Manual archive';
      
      await talentRecord.save();
      
      res.json({ success: true, message: 'Talent record archived successfully' });
    } catch (error) {
      console.error('Error archiving talent record:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

module.exports = router;