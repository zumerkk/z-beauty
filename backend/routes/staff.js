const express = require('express');
const { body, query, validationResult } = require('express-validator');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { asyncHandler, AppError, formatValidationErrors } = require('../middleware/errorHandler');
const moment = require('moment');

const router = express.Router();



// @desc    Get all staff members
// @route   GET /api/staff
// @access  Public
router.get('/', [query('specialty').optional().isString().withMessage('Specialty must be a string')], asyncHandler(async (req, res) => {
  const { specialty } = req.query;
  
  let filter = { role: 'staff', isActive: true };
  
  if (specialty) {
    filter.specialties = { $in: [specialty] };
  }
  
  const staff = await User.find(filter)
    .select('-password -resetPasswordToken -resetPasswordExpire -emailVerificationToken -emailVerificationExpire')
    .sort({ firstName: 1 });
  
  res.json({
    success: true,
    data: {
      staff
    }
  });
}));

// @desc    Get staff member by ID
// @route   GET /api/staff/:id
// @access  Public
router.get('/:id', asyncHandler(async (req, res) => {
  const staff = await User.findOne({ _id: req.params.id, role: 'staff', isActive: true })
    .select('-password -resetPasswordToken -resetPasswordExpire -emailVerificationToken -emailVerificationExpire');
  
  if (!staff) {
    throw new AppError('Staff member not found', 404);
  }
  
  res.json({
    success: true,
    data: {
      staff
    }
  });
}));

// @desc    Create new staff member
// @route   POST /api/staff
// @access  Private (Admin only)
router.post('/', authenticateToken, authorizeRoles('admin'), [
  body('firstName').trim().isLength({ min: 2, max: 50 }).withMessage('First name must be between 2 and 50 characters'),
  body('lastName').trim().isLength({ min: 2, max: 50 }).withMessage('Last name must be between 2 and 50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').isMobilePhone().withMessage('Please provide a valid phone number'),
  body('specialties').optional().isArray().withMessage('Specialties must be an array'),
  body('workingHours').optional().isObject().withMessage('Working hours must be an object')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }
  
  const { firstName, lastName, email, password, phone, specialties, workingHours, bio } = req.body;
  
  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('User already exists with this email', 400);
  }
  
  // Create staff member
  const staff = await User.create({
    firstName,
    lastName,
    email,
    password,
    phone,
    role: 'staff',
    specialties: specialties || [],
    workingHours: workingHours || {
      monday: { start: '09:00', end: '17:00', isWorking: true },
      tuesday: { start: '09:00', end: '17:00', isWorking: true },
      wednesday: { start: '09:00', end: '17:00', isWorking: true },
      thursday: { start: '09:00', end: '17:00', isWorking: true },
      friday: { start: '09:00', end: '17:00', isWorking: true },
      saturday: { start: '10:00', end: '16:00', isWorking: true },
      sunday: { start: '10:00', end: '16:00', isWorking: false }
    },
    bio
  });
  
  res.status(201).json({
    success: true,
    message: 'Staff member created successfully',
    data: {
      staff: {
        id: staff._id,
        firstName: staff.firstName,
        lastName: staff.lastName,
        email: staff.email,
        phone: staff.phone,
        role: staff.role,
        specialties: staff.specialties,
        workingHours: staff.workingHours,
        bio: staff.bio
      }
    }
  });
}));

// @desc    Update staff member
// @route   PUT /api/staff/:id
// @access  Private (Admin or own profile)
router.put('/:id', authenticateToken, [
  body('firstName').optional().trim().isLength({ min: 2, max: 50 }).withMessage('First name must be between 2 and 50 characters'),
  body('lastName').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Last name must be between 2 and 50 characters'),
  body('phone').optional().isMobilePhone().withMessage('Please provide a valid phone number'),
  body('specialties').optional().isArray().withMessage('Specialties must be an array'),
  body('workingHours').optional().isObject().withMessage('Working hours must be an object'),
  body('bio').optional().isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }
  
  const staffId = req.params.id;
  
  // Check if user can update this staff member
  if (req.user.role !== 'admin' && req.user._id.toString() !== staffId) {
    throw new AppError('Not authorized to update this staff member', 403);
  }
  
  const staff = await User.findOne({ _id: staffId, role: 'staff' });
  if (!staff) {
    throw new AppError('Staff member not found', 404);
  }
  
  const { firstName, lastName, phone, specialties, workingHours, bio } = req.body;
  
  // Update fields
  if (firstName) staff.firstName = firstName;
  if (lastName) staff.lastName = lastName;
  if (phone) staff.phone = phone;
  if (specialties) staff.specialties = specialties;
  if (workingHours) staff.workingHours = { ...staff.workingHours, ...workingHours };
  if (bio !== undefined) staff.bio = bio;
  
  await staff.save();
  
  res.json({
    success: true,
    message: 'Staff member updated successfully',
    data: {
      staff: {
        id: staff._id,
        firstName: staff.firstName,
        lastName: staff.lastName,
        email: staff.email,
        phone: staff.phone,
        role: staff.role,
        specialties: staff.specialties,
        workingHours: staff.workingHours,
        bio: staff.bio
      }
    }
  });
}));

// @desc    Delete staff member
// @route   DELETE /api/staff/:id
// @access  Private (Admin only)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), asyncHandler(async (req, res) => {
  const staff = await User.findOne({ _id: req.params.id, role: 'staff' });
  
  if (!staff) {
    throw new AppError('Staff member not found', 404);
  }
  
  // Check for existing appointments
  const futureAppointments = await Appointment.countDocuments({
    staff: staff._id,
    date: { $gte: new Date() },
    status: { $in: ['pending', 'confirmed'] }
  });
  
  if (futureAppointments > 0) {
    throw new AppError('Cannot delete staff member with future appointments', 400);
  }
  
  await User.findByIdAndDelete(staff._id);
  
  res.json({
    success: true,
    message: 'Staff member deleted successfully'
  });
}));

// @desc    Get available staff for date/time
// @route   GET /api/staff/available
// @access  Public
router.get('/available', [
  query('date').isISO8601().withMessage('Valid date is required'),
  query('time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time is required'),
  query('duration').isInt({ min: 15 }).withMessage('Duration must be at least 15 minutes')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }
  
  const { date, time, duration } = req.query;
  const requestDate = moment(date);
  const dayOfWeek = requestDate.format('dddd').toLowerCase();
  
  // Get all active staff
  const allStaff = await User.find({ role: 'staff', isActive: true })
    .select('-password -resetPasswordToken -resetPasswordExpire -emailVerificationToken -emailVerificationExpire');
  
  const availableStaff = [];
  
  for (const staff of allStaff) {
    // Check if staff works on this day
    const workingDay = staff.workingHours?.[dayOfWeek];
    if (!workingDay || !workingDay.isWorking) {
      continue;
    }
    
    // Check if requested time is within working hours
    const requestTime = moment(time, 'HH:mm');
    const startTime = moment(workingDay.start, 'HH:mm');
    const endTime = moment(workingDay.end, 'HH:mm');
    const endRequestTime = requestTime.clone().add(duration, 'minutes');
    
    if (requestTime.isBefore(startTime) || endRequestTime.isAfter(endTime)) {
      continue;
    }
    
    // Check for conflicting appointments
    const conflicts = await Appointment.find({
      staff: staff._id,
      date: requestDate.toDate(),
      status: { $in: ['pending', 'confirmed', 'in-progress'] },
      $or: [
        {
          startTime: { $lte: time },
          endTime: { $gt: time }
        },
        {
          startTime: { $lt: endRequestTime.format('HH:mm') },
          endTime: { $gte: endRequestTime.format('HH:mm') }
        },
        {
          startTime: { $gte: time },
          endTime: { $lte: endRequestTime.format('HH:mm') }
        }
      ]
    });
    
    if (conflicts.length === 0) {
      availableStaff.push(staff);
    }
  }
  
  res.json({
    success: true,
    data: {
      staff: availableStaff
    }
  });
}));

// @desc    Get staff schedule
// @route   GET /api/staff/:id/schedule
// @access  Private (Staff/Admin)
router.get('/:id/schedule', authenticateToken, [
  query('date').optional().isISO8601().withMessage('Invalid date format'),
  query('view').optional().isIn(['day', 'week', 'month']).withMessage('View must be day, week, or month')
], asyncHandler(async (req, res) => {
  const staffId = req.params.id;
  
  // Check authorization
  if (req.user.role !== 'admin' && req.user._id.toString() !== staffId) {
    throw new AppError('Not authorized to view this schedule', 403);
  }
  
  const staff = await User.findOne({ _id: staffId, role: 'staff' });
  if (!staff) {
    throw new AppError('Staff member not found', 404);
  }
  
  const { date = new Date(), view = 'week' } = req.query;
  const targetDate = moment(date);
  
  let startDate, endDate;
  
  switch (view) {
    case 'day':
      startDate = targetDate.clone().startOf('day');
      endDate = targetDate.clone().endOf('day');
      break;
    case 'week':
      startDate = targetDate.clone().startOf('week');
      endDate = targetDate.clone().endOf('week');
      break;
    case 'month':
      startDate = targetDate.clone().startOf('month');
      endDate = targetDate.clone().endOf('month');
      break;
  }
  
  const appointments = await Appointment.find({
    staff: staffId,
    date: {
      $gte: startDate.toDate(),
      $lte: endDate.toDate()
    }
  })
  .populate('customer', 'firstName lastName phone')
  .populate('service', 'name duration price')
  .sort({ date: 1, startTime: 1 });
  
  res.json({
    success: true,
    data: {
      schedule: {
        staff: {
          id: staff._id,
          firstName: staff.firstName,
          lastName: staff.lastName,
          workingHours: staff.workingHours
        },
        period: {
          view,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString()
        },
        appointments
      }
    }
  });
}));

// @desc    Update staff schedule
// @route   POST /api/staff/:id/schedule
// @access  Private (Staff/Admin)
router.post('/:id/schedule', authenticateToken, [
  body('date').isISO8601().withMessage('Valid date is required'),
  body('startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid start time is required'),
  body('endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid end time is required'),
  body('isAvailable').isBoolean().withMessage('isAvailable must be a boolean'),
  body('breaks').optional().isArray().withMessage('Breaks must be an array')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }
  
  const staffId = req.params.id;
  
  // Check authorization
  if (req.user.role !== 'admin' && req.user._id.toString() !== staffId) {
    throw new AppError('Not authorized to update this schedule', 403);
  }
  
  const staff = await User.findOne({ _id: staffId, role: 'staff' });
  if (!staff) {
    throw new AppError('Staff member not found', 404);
  }
  
  const { date, startTime, endTime, isAvailable, breaks } = req.body;
  
  // Update working hours for the specific date
  const dayOfWeek = moment(date).format('dddd').toLowerCase();
  
  if (!staff.workingHours) {
    staff.workingHours = {};
  }
  
  staff.workingHours[dayOfWeek] = {
    start: startTime,
    end: endTime,
    isWorking: isAvailable,
    breaks: breaks || []
  };
  
  await staff.save();
  
  res.json({
    success: true,
    message: 'Schedule updated successfully',
    data: {
      workingHours: staff.workingHours
    }
  });
}));

// @desc    Get staff performance metrics
// @route   GET /api/staff/:id/performance
// @access  Private (Staff/Admin)
router.get('/:id/performance', authenticateToken, [
  query('period').optional().isIn(['week', 'month', 'quarter', 'year']).withMessage('Invalid period'),
  query('startDate').optional().isISO8601().withMessage('Invalid start date'),
  query('endDate').optional().isISO8601().withMessage('Invalid end date')
], asyncHandler(async (req, res) => {
  const staffId = req.params.id;
  
  // Check authorization
  if (req.user.role !== 'admin' && req.user._id.toString() !== staffId) {
    throw new AppError('Not authorized to view this performance data', 403);
  }
  
  const staff = await User.findOne({ _id: staffId, role: 'staff' });
  if (!staff) {
    throw new AppError('Staff member not found', 404);
  }
  
  const { period = 'month', startDate, endDate } = req.query;
  
  let dateFilter;
  if (startDate && endDate) {
    dateFilter = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  } else {
    const now = moment();
    switch (period) {
      case 'week':
        dateFilter = {
          $gte: now.clone().startOf('week').toDate(),
          $lte: now.clone().endOf('week').toDate()
        };
        break;
      case 'month':
        dateFilter = {
          $gte: now.clone().startOf('month').toDate(),
          $lte: now.clone().endOf('month').toDate()
        };
        break;
      case 'quarter':
        dateFilter = {
          $gte: now.clone().startOf('quarter').toDate(),
          $lte: now.clone().endOf('quarter').toDate()
        };
        break;
      case 'year':
        dateFilter = {
          $gte: now.clone().startOf('year').toDate(),
          $lte: now.clone().endOf('year').toDate()
        };
        break;
    }
  }
  
  // Get appointments for the period
  const appointments = await Appointment.find({
    staff: staffId,
    date: dateFilter,
    status: { $in: ['completed', 'confirmed', 'in-progress'] }
  }).populate('service', 'name price');
  
  // Calculate metrics
  const totalAppointments = appointments.length;
  const completedAppointments = appointments.filter(apt => apt.status === 'completed').length;
  const totalRevenue = appointments.reduce((sum, apt) => sum + (apt.price || apt.service?.price || 0), 0);
  const averageRating = appointments.length > 0 ? 
    appointments.reduce((sum, apt) => sum + (apt.rating?.score || 0), 0) / appointments.length : 0;
  
  // Group by service
  const serviceStats = {};
  appointments.forEach(apt => {
    const serviceName = apt.service?.name || 'Unknown';
    if (!serviceStats[serviceName]) {
      serviceStats[serviceName] = { count: 0, revenue: 0 };
    }
    serviceStats[serviceName].count++;
    serviceStats[serviceName].revenue += apt.price || apt.service?.price || 0;
  });
  
  res.json({
    success: true,
    data: {
      performance: {
        period: {
          type: period,
          startDate: dateFilter.$gte,
          endDate: dateFilter.$lte
        },
        metrics: {
          totalAppointments,
          completedAppointments,
          completionRate: totalAppointments > 0 ? (completedAppointments / totalAppointments) * 100 : 0,
          totalRevenue,
          averageRevenue: totalAppointments > 0 ? totalRevenue / totalAppointments : 0,
          averageRating: Math.round(averageRating * 10) / 10
        },
        serviceBreakdown: Object.entries(serviceStats).map(([name, stats]) => ({
          serviceName: name,
          appointmentCount: stats.count,
          revenue: stats.revenue,
          percentage: totalAppointments > 0 ? (stats.count / totalAppointments) * 100 : 0
        }))
      }
    }
  });
}));

// @desc    Get staff dashboard data
// @route   GET /api/staff/dashboard
// @access  Private (Staff/Admin)
router.get('/dashboard', authenticateToken, authorizeRoles('staff', 'admin'), asyncHandler(async (req, res) => {
  const staffId = req.user.role === 'staff' ? req.user._id : req.query.staffId;
  
  if (!staffId) {
    throw new AppError('Staff ID is required', 400);
  }

  const today = moment().startOf('day');
  const tomorrow = moment().add(1, 'day').startOf('day');
  const thisWeek = moment().startOf('week');
  const nextWeek = moment().add(1, 'week').startOf('week');
  const thisMonth = moment().startOf('month');
  const nextMonth = moment().add(1, 'month').startOf('month');

  // Today's appointments
  const todayAppointments = await Appointment.find({
    staff: staffId,
    date: {
      $gte: today.toDate(),
      $lt: tomorrow.toDate()
    }
  })
  .populate('customer', 'firstName lastName phone')
  .populate('service', 'name duration price')
  .sort({ startTime: 1 });

  // Upcoming appointments (next 7 days)
  const upcomingAppointments = await Appointment.find({
    staff: staffId,
    date: {
      $gte: tomorrow.toDate(),
      $lt: moment().add(7, 'days').startOf('day').toDate()
    },
    status: { $in: ['pending', 'confirmed'] }
  })
  .populate('customer', 'firstName lastName phone')
  .populate('service', 'name duration price')
  .sort({ date: 1, startTime: 1 })
  .limit(10);

  // Weekly statistics
  const weeklyStats = await Appointment.aggregate([
    {
      $match: {
        staff: staffId,
        date: {
          $gte: thisWeek.toDate(),
          $lt: nextWeek.toDate()
        }
      }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        revenue: { $sum: '$price' }
      }
    }
  ]);

  // Monthly statistics
  const monthlyStats = await Appointment.aggregate([
    {
      $match: {
        staff: staffId,
        date: {
          $gte: thisMonth.toDate(),
          $lt: nextMonth.toDate()
        }
      }
    },
    {
      $group: {
        _id: null,
        totalAppointments: { $sum: 1 },
        totalRevenue: { $sum: '$price' },
        completedAppointments: {
          $sum: {
            $cond: [{ $eq: ['$status', 'completed'] }, 1, 0]
          }
        }
      }
    }
  ]);

  // Performance metrics
  const performanceMetrics = await Appointment.aggregate([
    {
      $match: {
        staff: staffId,
        status: 'completed',
        'rating.score': { $exists: true }
      }
    },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$rating.score' },
        totalRatings: { $sum: 1 },
        fiveStarRatings: {
          $sum: {
            $cond: [{ $eq: ['$rating.score', 5] }, 1, 0]
          }
        }
      }
    }
  ]);

  // Recent reviews
  const recentReviews = await Appointment.find({
    staff: staffId,
    'rating.comment': { $exists: true, $ne: '' }
  })
  .populate('customer', 'firstName lastName')
  .populate('service', 'name')
  .sort({ 'rating.createdAt': -1 })
  .limit(5)
  .select('rating customer service date');

  // Revenue trend (last 6 months)
  const revenueTrend = await Appointment.aggregate([
    {
      $match: {
        staff: staffId,
        status: 'completed',
        date: {
          $gte: moment().subtract(6, 'months').startOf('month').toDate()
        }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' }
        },
        revenue: { $sum: '$price' },
        appointments: { $sum: 1 }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1 }
    }
  ]);

  res.json({
    success: true,
    data: {
      todayAppointments,
      upcomingAppointments,
      weeklyStats,
      monthlyStats: monthlyStats[0] || { totalAppointments: 0, totalRevenue: 0, completedAppointments: 0 },
      performanceMetrics: performanceMetrics[0] || { averageRating: 0, totalRatings: 0, fiveStarRatings: 0 },
      recentReviews,
      revenueTrend
    }
  });
}));

// @desc    Get staff schedule
// @route   GET /api/staff/schedule
// @access  Private (Staff/Admin)
router.get('/schedule', authenticateToken, authorizeRoles('staff', 'admin'), [
  query('date').optional().isISO8601().withMessage('Invalid date format'),
  query('view').optional().isIn(['day', 'week', 'month']).withMessage('View must be day, week, or month')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const staffId = req.user.role === 'staff' ? req.user._id : req.query.staffId;
  const { date = new Date(), view = 'week' } = req.query;
  
  if (!staffId) {
    throw new AppError('Staff ID is required', 400);
  }

  let startDate, endDate;
  const targetDate = moment(date);

  switch (view) {
    case 'day':
      startDate = targetDate.startOf('day');
      endDate = targetDate.clone().endOf('day');
      break;
    case 'week':
      startDate = targetDate.startOf('week');
      endDate = targetDate.clone().endOf('week');
      break;
    case 'month':
      startDate = targetDate.startOf('month');
      endDate = targetDate.clone().endOf('month');
      break;
  }

  const appointments = await Appointment.find({
    staff: staffId,
    date: {
      $gte: startDate.toDate(),
      $lte: endDate.toDate()
    }
  })
  .populate('customer', 'firstName lastName phone email')
  .populate('service', 'name duration price category')
  .sort({ date: 1, startTime: 1 });

  // Group appointments by date for easier frontend handling
  const groupedAppointments = {};
  appointments.forEach(appointment => {
    const dateKey = moment(appointment.date).format('YYYY-MM-DD');
    if (!groupedAppointments[dateKey]) {
      groupedAppointments[dateKey] = [];
    }
    groupedAppointments[dateKey].push(appointment);
  });

  res.json({
    success: true,
    data: {
      appointments: groupedAppointments,
      period: {
        start: startDate.format('YYYY-MM-DD'),
        end: endDate.format('YYYY-MM-DD'),
        view
      }
    }
  });
}));

// @desc    Update appointment status
// @route   PUT /api/staff/appointments/:id/status
// @access  Private (Staff/Admin)
router.put('/appointments/:id/status', authenticateToken, authorizeRoles('staff', 'admin'), [
  body('status').isIn(['confirmed', 'in-progress', 'completed', 'cancelled', 'no-show']).withMessage('Invalid status'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const appointment = await Appointment.findById(req.params.id)
    .populate('customer', 'firstName lastName email phone')
    .populate('service', 'name');

  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  // Check if staff member owns this appointment (unless admin)
  if (req.user.role === 'staff' && appointment.staff.toString() !== req.user._id.toString()) {
    throw new AppError('Access denied', 403);
  }

  const { status, notes } = req.body;
  const oldStatus = appointment.status;

  // Validate status transitions
  const validTransitions = {
    'pending': ['confirmed', 'cancelled'],
    'confirmed': ['in-progress', 'cancelled', 'no-show'],
    'in-progress': ['completed', 'cancelled'],
    'completed': [], // Cannot change from completed
    'cancelled': [], // Cannot change from cancelled
    'no-show': [] // Cannot change from no-show
  };

  if (!validTransitions[oldStatus].includes(status)) {
    throw new AppError(`Cannot change status from ${oldStatus} to ${status}`, 400);
  }

  // Update appointment
  appointment.status = status;
  if (notes) {
    appointment.notes = notes;
  }

  // Set completion time if completed
  if (status === 'completed') {
    appointment.completedAt = new Date();
  }

  await appointment.save();

  // TODO: Send notification to customer about status change
  // This would integrate with your notification system

  res.json({
    success: true,
    message: `Appointment status updated to ${status}`,
    data: { appointment }
  });
}));

// @desc    Get staff availability
// @route   GET /api/staff/availability
// @access  Private (Staff/Admin)
router.get('/availability', authenticateToken, authorizeRoles('staff', 'admin'), [
  query('date').optional().isISO8601().withMessage('Invalid date format'),
  query('service').optional().isMongoId().withMessage('Invalid service ID')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const staffId = req.user.role === 'staff' ? req.user._id : req.query.staffId;
  const { date = new Date(), service } = req.query;
  
  if (!staffId) {
    throw new AppError('Staff ID is required', 400);
  }

  const targetDate = moment(date).startOf('day');
  const dayOfWeek = targetDate.format('dddd').toLowerCase();

  // Get staff member
  const staff = await User.findById(staffId);
  if (!staff || staff.role !== 'staff') {
    throw new AppError('Staff member not found', 404);
  }

  // Get working hours for the day
  const workingHours = staff.workingHours && staff.workingHours[dayOfWeek];
  if (!workingHours || !workingHours.isWorking) {
    return res.json({
      success: true,
      data: {
        date: targetDate.format('YYYY-MM-DD'),
        isWorking: false,
        availableSlots: []
      }
    });
  }

  // Get service duration if specified
  let serviceDuration = 60; // Default 60 minutes
  if (service) {
    const serviceDoc = await Service.findById(service);
    if (serviceDoc) {
      serviceDuration = serviceDoc.duration;
    }
  }

  // Get existing appointments for the day
  const existingAppointments = await Appointment.find({
    staff: staffId,
    date: {
      $gte: targetDate.toDate(),
      $lt: targetDate.clone().add(1, 'day').toDate()
    },
    status: { $in: ['pending', 'confirmed', 'in-progress'] }
  }).sort({ startTime: 1 });

  // Generate available time slots
  const startTime = moment(workingHours.start, 'HH:mm');
  const endTime = moment(workingHours.end, 'HH:mm');
  const breakStart = workingHours.breakStart ? moment(workingHours.breakStart, 'HH:mm') : null;
  const breakEnd = workingHours.breakEnd ? moment(workingHours.breakEnd, 'HH:mm') : null;
  
  const availableSlots = [];
  const slotDuration = 30; // 30-minute slots
  
  let currentTime = startTime.clone();
  
  while (currentTime.clone().add(serviceDuration, 'minutes').isSameOrBefore(endTime)) {
    const slotStart = currentTime.clone();
    const slotEnd = currentTime.clone().add(serviceDuration, 'minutes');
    
    // Check if slot conflicts with break time
    let conflictsWithBreak = false;
    if (breakStart && breakEnd) {
      if (slotStart.isBefore(breakEnd) && slotEnd.isAfter(breakStart)) {
        conflictsWithBreak = true;
      }
    }
    
    // Check if slot conflicts with existing appointments
    let conflictsWithAppointment = false;
    for (const appointment of existingAppointments) {
      const appointmentStart = moment(appointment.startTime, 'HH:mm');
      const appointmentEnd = moment(appointment.endTime, 'HH:mm');
      
      if (slotStart.isBefore(appointmentEnd) && slotEnd.isAfter(appointmentStart)) {
        conflictsWithAppointment = true;
        break;
      }
    }
    
    // Check if slot is in the past
    const slotDateTime = targetDate.clone().hour(slotStart.hour()).minute(slotStart.minute());
    const isPast = slotDateTime.isBefore(moment());
    
    if (!conflictsWithBreak && !conflictsWithAppointment && !isPast) {
      availableSlots.push({
        startTime: slotStart.format('HH:mm'),
        endTime: slotEnd.format('HH:mm'),
        datetime: slotDateTime.toISOString()
      });
    }
    
    currentTime.add(slotDuration, 'minutes');
  }

  res.json({
    success: true,
    data: {
      date: targetDate.format('YYYY-MM-DD'),
      isWorking: true,
      workingHours: {
        start: workingHours.start,
        end: workingHours.end,
        breakStart: workingHours.breakStart,
        breakEnd: workingHours.breakEnd
      },
      availableSlots,
      existingAppointments: existingAppointments.map(apt => ({
        id: apt._id,
        startTime: apt.startTime,
        endTime: apt.endTime,
        status: apt.status,
        service: apt.service
      }))
    }
  });
}));

// @desc    Update staff working hours
// @route   PUT /api/staff/working-hours
// @access  Private (Staff/Admin)
router.put('/working-hours', authenticateToken, authorizeRoles('staff', 'admin'), [
  body('workingHours').isObject().withMessage('Working hours must be an object'),
  body('workingHours.*.isWorking').optional().isBoolean().withMessage('isWorking must be a boolean'),
  body('workingHours.*.start').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid start time format'),
  body('workingHours.*.end').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid end time format'),
  body('workingHours.*.breakStart').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid break start time format'),
  body('workingHours.*.breakEnd').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid break end time format')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const staffId = req.user.role === 'staff' ? req.user._id : req.body.staffId;
  
  if (!staffId) {
    throw new AppError('Staff ID is required', 400);
  }

  const staff = await User.findById(staffId);
  if (!staff || staff.role !== 'staff') {
    throw new AppError('Staff member not found', 404);
  }

  // Check permissions
  if (req.user.role === 'staff' && req.user._id.toString() !== staffId.toString()) {
    throw new AppError('Access denied', 403);
  }

  const { workingHours } = req.body;

  // Validate working hours
  const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  
  for (const day of daysOfWeek) {
    if (workingHours[day]) {
      const dayHours = workingHours[day];
      
      if (dayHours.isWorking) {
        if (!dayHours.start || !dayHours.end) {
          throw new AppError(`Start and end times are required for ${day}`, 400);
        }
        
        const start = moment(dayHours.start, 'HH:mm');
        const end = moment(dayHours.end, 'HH:mm');
        
        if (end.isSameOrBefore(start)) {
          throw new AppError(`End time must be after start time for ${day}`, 400);
        }
        
        if (dayHours.breakStart && dayHours.breakEnd) {
          const breakStart = moment(dayHours.breakStart, 'HH:mm');
          const breakEnd = moment(dayHours.breakEnd, 'HH:mm');
          
          if (breakEnd.isSameOrBefore(breakStart)) {
            throw new AppError(`Break end time must be after break start time for ${day}`, 400);
          }
          
          if (breakStart.isBefore(start) || breakEnd.isAfter(end)) {
            throw new AppError(`Break times must be within working hours for ${day}`, 400);
          }
        }
      }
    }
  }

  // Update working hours
  staff.workingHours = {
    ...staff.workingHours,
    ...workingHours
  };

  await staff.save();

  res.json({
    success: true,
    message: 'Working hours updated successfully',
    data: { workingHours: staff.workingHours }
  });
}));

// @desc    Get staff performance analytics
// @route   GET /api/staff/analytics
// @access  Private (Staff/Admin)
router.get('/analytics', authenticateToken, authorizeRoles('staff', 'admin'), [
  query('period').optional().isIn(['week', 'month', 'quarter', 'year']).withMessage('Invalid period'),
  query('startDate').optional().isISO8601().withMessage('Invalid start date'),
  query('endDate').optional().isISO8601().withMessage('Invalid end date')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const staffId = req.user.role === 'staff' ? req.user._id : req.query.staffId;
  const { period = 'month', startDate, endDate } = req.query;
  
  if (!staffId) {
    throw new AppError('Staff ID is required', 400);
  }

  let dateRange = {};
  
  if (startDate && endDate) {
    dateRange = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  } else {
    const now = moment();
    switch (period) {
      case 'week':
        dateRange = {
          $gte: now.clone().startOf('week').toDate(),
          $lte: now.clone().endOf('week').toDate()
        };
        break;
      case 'month':
        dateRange = {
          $gte: now.clone().startOf('month').toDate(),
          $lte: now.clone().endOf('month').toDate()
        };
        break;
      case 'quarter':
        dateRange = {
          $gte: now.clone().startOf('quarter').toDate(),
          $lte: now.clone().endOf('quarter').toDate()
        };
        break;
      case 'year':
        dateRange = {
          $gte: now.clone().startOf('year').toDate(),
          $lte: now.clone().endOf('year').toDate()
        };
        break;
    }
  }

  // Revenue analytics
  const revenueAnalytics = await Appointment.aggregate([
    {
      $match: {
        staff: staffId,
        status: 'completed',
        date: dateRange
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          day: { $dayOfMonth: '$date' }
        },
        revenue: { $sum: '$price' },
        appointments: { $sum: 1 }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
    }
  ]);

  // Service performance
  const servicePerformance = await Appointment.aggregate([
    {
      $match: {
        staff: staffId,
        status: 'completed',
        date: dateRange
      }
    },
    {
      $lookup: {
        from: 'services',
        localField: 'service',
        foreignField: '_id',
        as: 'serviceDetails'
      }
    },
    {
      $unwind: '$serviceDetails'
    },
    {
      $group: {
        _id: '$service',
        serviceName: { $first: '$serviceDetails.name' },
        count: { $sum: 1 },
        revenue: { $sum: '$price' },
        averageRating: { $avg: '$rating.score' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);

  // Customer satisfaction
  const satisfactionMetrics = await Appointment.aggregate([
    {
      $match: {
        staff: staffId,
        status: 'completed',
        'rating.score': { $exists: true },
        date: dateRange
      }
    },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$rating.score' },
        totalRatings: { $sum: 1 },
        ratingDistribution: {
          $push: '$rating.score'
        }
      }
    }
  ]);

  // Calculate rating distribution
  let ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  if (satisfactionMetrics.length > 0 && satisfactionMetrics[0].ratingDistribution) {
    satisfactionMetrics[0].ratingDistribution.forEach(rating => {
      ratingDistribution[rating] = (ratingDistribution[rating] || 0) + 1;
    });
  }

  // Appointment status distribution
  const statusDistribution = await Appointment.aggregate([
    {
      $match: {
        staff: staffId,
        date: dateRange
      }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  // Peak hours analysis
  const peakHours = await Appointment.aggregate([
    {
      $match: {
        staff: staffId,
        status: { $in: ['completed', 'confirmed', 'in-progress'] },
        date: dateRange
      }
    },
    {
      $group: {
        _id: {
          hour: { $hour: { $dateFromString: { dateString: { $concat: [{ $dateToString: { format: '%Y-%m-%d', date: '$date' } }, 'T', '$startTime'] } } } }
        },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);

  res.json({
    success: true,
    data: {
      period,
      dateRange: {
        start: Object.keys(dateRange).length > 0 ? dateRange.$gte : null,
        end: Object.keys(dateRange).length > 0 ? dateRange.$lte : null
      },
      revenueAnalytics,
      servicePerformance,
      satisfactionMetrics: satisfactionMetrics[0] || { averageRating: 0, totalRatings: 0 },
      ratingDistribution,
      statusDistribution,
      peakHours
    }
  });
}));

module.exports = router;