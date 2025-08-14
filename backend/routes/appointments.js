const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Service = require('../models/Service');
const { authenticateToken, authorizeRoles, checkOwnership } = require('../middleware/auth');
const { asyncHandler, AppError, formatValidationErrors } = require('../middleware/errorHandler');
const moment = require('moment');

const router = express.Router();

// Validation rules
const createAppointmentValidation = [
  body('service').isMongoId().withMessage('Valid service ID is required'),
  body('staff').isMongoId().withMessage('Valid staff ID is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid start time is required (HH:MM)'),
  body('endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid end time is required (HH:MM)')
];

const updateAppointmentValidation = [
  body('date').optional().isISO8601().withMessage('Valid date is required'),
  body('startTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid start time is required (HH:MM)'),
  body('endTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid end time is required (HH:MM)'),
  body('status').optional().isIn(['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show']).withMessage('Invalid status')
];

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Private
router.get('/', authenticateToken, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('status').optional().isIn(['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show']).withMessage('Invalid status'),
  query('date').optional().isISO8601().withMessage('Invalid date format'),
  query('staff').optional().isMongoId().withMessage('Invalid staff ID'),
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

  const {
    page = 1,
    limit = 10,
    status,
    date,
    staff,
    service,
    startDate,
    endDate,
    customer
  } = req.query;

  // Build query
  let query = {};

  // Role-based filtering
  if (req.user.role === 'customer') {
    query.customer = req.user._id;
  } else if (req.user.role === 'staff') {
    query.staff = req.user._id;
  }
  // Admin can see all appointments

  // Apply filters
  if (status) query.status = status;
  if (staff) query.staff = staff;
  if (service) query.service = service;
  if (customer && req.user.role !== 'customer') query.customer = customer;

  // Date filtering
  if (date) {
    query.date = {
      $gte: new Date(date),
      $lt: new Date(moment(date).add(1, 'day'))
    };
  } else if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const skip = (page - 1) * limit;

  const appointments = await Appointment.find(query)
    .populate('customer', 'firstName lastName email phone')
    .populate('staff', 'firstName lastName email')
    .populate('service', 'name duration price category')
    .sort({ date: 1, startTime: 1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Appointment.countDocuments(query);

  res.json({
    success: true,
    data: {
      appointments,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
        limit: parseInt(limit)
      }
    }
  });
}));

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
router.get('/:id', authenticateToken, asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate('customer', 'firstName lastName email phone avatar')
    .populate('staff', 'firstName lastName email avatar')
    .populate('service', 'name description duration price category images');

  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  // Check ownership
  if (req.user.role === 'customer' && appointment.customer._id.toString() !== req.user._id.toString()) {
    throw new AppError('Access denied', 403);
  }
  
  if (req.user.role === 'staff' && appointment.staff._id.toString() !== req.user._id.toString()) {
    throw new AppError('Access denied', 403);
  }

  res.json({
    success: true,
    data: { appointment }
  });
}));

// @desc    Create appointment
// @route   POST /api/appointments
// @access  Private
router.post('/', authenticateToken, createAppointmentValidation, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { service: serviceId, staff: staffId, date, startTime, endTime, notes } = req.body;

  // Validate service exists
  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) {
    throw new AppError('Service not found or inactive', 404);
  }

  // Validate staff exists and can perform this service
  const staff = await User.findById(staffId);
  if (!staff || staff.role !== 'staff' || !staff.isActive) {
    throw new AppError('Staff member not found or inactive', 404);
  }

  if (!service.staffMembers.includes(staffId)) {
    throw new AppError('Staff member cannot perform this service', 400);
  }

  // Check for appointment conflicts
  const conflicts = await Appointment.findConflicts(staffId, new Date(date), startTime, endTime);
  if (conflicts.length > 0) {
    throw new AppError('Staff member is not available at this time', 409);
  }

  // Validate appointment is in the future
  const appointmentDateTime = moment(`${date} ${startTime}`);
  if (appointmentDateTime.isBefore(moment())) {
    throw new AppError('Cannot book appointments in the past', 400);
  }

  // Calculate duration and price
  const startMinutes = startTime.split(':').reduce((acc, time) => (60 * acc) + +time);
  const endMinutes = endTime.split(':').reduce((acc, time) => (60 * acc) + +time);
  const duration = endMinutes - startMinutes;
  const price = service.getCurrentPrice();

  // Create appointment
  const appointment = await Appointment.create({
    customer: req.user._id,
    staff: staffId,
    service: serviceId,
    date: new Date(date),
    startTime,
    endTime,
    duration,
    price,
    notes: {
      customer: notes?.customer || ''
    }
  });

  // Populate the created appointment
  await appointment.populate([
    { path: 'customer', select: 'firstName lastName email phone' },
    { path: 'staff', select: 'firstName lastName email' },
    { path: 'service', select: 'name duration price category' }
  ]);

  // Update service booking count
  service.bookingCount += 1;
  await service.save();

  // Emit real-time update
  if (req.io) {
    req.io.emit('appointment_created', {
      appointment,
      staffId,
      customerId: req.user._id
    });
  }

  res.status(201).json({
    success: true,
    message: 'Appointment created successfully',
    data: { appointment }
  });
}));

// @desc    Update appointment
// @route   PUT /api/appointments/:id
// @access  Private
router.put('/:id', authenticateToken, updateAppointmentValidation, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  // Check permissions
  const canUpdate = 
    req.user.role === 'admin' ||
    (req.user.role === 'staff' && appointment.staff.toString() === req.user._id.toString()) ||
    (req.user.role === 'customer' && appointment.customer.toString() === req.user._id.toString());

  if (!canUpdate) {
    throw new AppError('Access denied', 403);
  }

  const { date, startTime, endTime, status, notes } = req.body;

  // If rescheduling, check for conflicts
  if (date || startTime || endTime) {
    const newDate = date ? new Date(date) : appointment.date;
    const newStartTime = startTime || appointment.startTime;
    const newEndTime = endTime || appointment.endTime;

    const conflicts = await Appointment.findConflicts(
      appointment.staff,
      newDate,
      newStartTime,
      newEndTime,
      appointment._id
    );

    if (conflicts.length > 0) {
      throw new AppError('Staff member is not available at this time', 409);
    }

    // Store original appointment details for reschedule tracking
    if (!appointment.reschedule.originalDate) {
      appointment.reschedule = {
        originalDate: appointment.date,
        originalStartTime: appointment.startTime,
        reason: 'Rescheduled by user',
        rescheduledBy: req.user._id,
        rescheduledAt: new Date()
      };
    }

    appointment.date = newDate;
    appointment.startTime = newStartTime;
    appointment.endTime = newEndTime;

    // Recalculate duration
    const startMinutes = newStartTime.split(':').reduce((acc, time) => (60 * acc) + +time);
    const endMinutes = newEndTime.split(':').reduce((acc, time) => (60 * acc) + +time);
    appointment.duration = endMinutes - startMinutes;
  }

  // Update status
  if (status) {
    appointment.status = status;
  }

  // Update notes
  if (notes) {
    if (req.user.role === 'customer') {
      appointment.notes.customer = notes.customer || appointment.notes.customer;
    } else {
      appointment.notes.staff = notes.staff || appointment.notes.staff;
      appointment.notes.internal = notes.internal || appointment.notes.internal;
    }
  }

  await appointment.save();

  // Populate the updated appointment
  await appointment.populate([
    { path: 'customer', select: 'firstName lastName email phone' },
    { path: 'staff', select: 'firstName lastName email' },
    { path: 'service', select: 'name duration price category' }
  ]);

  // Emit real-time update
  if (req.io) {
    req.io.emit('appointment_updated', {
      appointment,
      updatedBy: req.user._id
    });
  }

  res.json({
    success: true,
    message: 'Appointment updated successfully',
    data: { appointment }
  });
}));

// @desc    Cancel appointment
// @route   DELETE /api/appointments/:id
// @access  Private
router.delete('/:id', authenticateToken, asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  // Check permissions
  const canCancel = 
    req.user.role === 'admin' ||
    (req.user.role === 'staff' && appointment.staff.toString() === req.user._id.toString()) ||
    (req.user.role === 'customer' && appointment.customer.toString() === req.user._id.toString());

  if (!canCancel) {
    throw new AppError('Access denied', 403);
  }

  // Check if appointment can be cancelled
  if (!appointment.canBeCancelled()) {
    throw new AppError('Appointment cannot be cancelled (less than 24 hours notice or already completed)', 400);
  }

  const { reason } = req.body;

  // Update appointment status
  appointment.status = 'cancelled';
  appointment.cancellation = {
    reason: reason || 'Cancelled by user',
    cancelledBy: req.user._id,
    cancelledAt: new Date(),
    refundEligible: appointment.calculateRefund() > 0
  };

  await appointment.save();

  // Emit real-time update
  if (req.io) {
    req.io.emit('appointment_cancelled', {
      appointment,
      cancelledBy: req.user._id
    });
  }

  res.json({
    success: true,
    message: 'Appointment cancelled successfully',
    data: {
      appointment,
      refundAmount: appointment.calculateRefund()
    }
  });
}));

// @desc    Get available time slots
// @route   GET /api/appointments/availability
// @access  Public
router.get('/availability/slots', [
  query('staff').isMongoId().withMessage('Valid staff ID is required'),
  query('service').isMongoId().withMessage('Valid service ID is required'),
  query('date').isISO8601().withMessage('Valid date is required')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { staff: staffId, service: serviceId, date } = req.query;

  // Validate service and staff
  const service = await Service.findById(serviceId);
  const staff = await User.findById(staffId);

  if (!service || !staff) {
    throw new AppError('Service or staff not found', 404);
  }

  // Get existing appointments for the date
  const existingAppointments = await Appointment.find({
    staff: staffId,
    date: new Date(date),
    status: { $in: ['pending', 'confirmed', 'in-progress'] }
  }).sort({ startTime: 1 });

  // Generate available slots (9 AM to 6 PM, 30-minute intervals)
  const slots = [];
  const startHour = 9;
  const endHour = 18;
  const slotDuration = 30; // minutes
  const serviceDuration = service.duration;

  for (let hour = startHour; hour < endHour; hour++) {
    for (let minute = 0; minute < 60; minute += slotDuration) {
      const startTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      const endMinutes = (hour * 60) + minute + serviceDuration;
      const endHour = Math.floor(endMinutes / 60);
      const endMinute = endMinutes % 60;
      const endTime = `${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`;

      // Check if slot conflicts with existing appointments
      const hasConflict = existingAppointments.some(apt => {
        const aptStart = apt.startTime;
        const aptEnd = apt.endTime;
        return (startTime < aptEnd && endTime > aptStart);
      });

      if (!hasConflict && endHour <= 18) {
        slots.push({
          startTime,
          endTime,
          available: true
        });
      }
    }
  }

  res.json({
    success: true,
    data: {
      date,
      staff: {
        id: staff._id,
        name: staff.fullName
      },
      service: {
        id: service._id,
        name: service.name,
        duration: service.duration
      },
      slots
    }
  });
}));

// @desc    Rate appointment
// @route   POST /api/appointments/:id/rate
// @access  Private (Customer only)
router.post('/:id/rate', authenticateToken, [
  body('score').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const appointment = await Appointment.findById(req.params.id).populate('service');
  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  // Check if user is the customer
  if (appointment.customer.toString() !== req.user._id.toString()) {
    throw new AppError('Only the customer can rate the appointment', 403);
  }

  // Check if appointment is completed
  if (appointment.status !== 'completed') {
    throw new AppError('Can only rate completed appointments', 400);
  }

  // Check if already rated
  if (appointment.rating.score) {
    throw new AppError('Appointment already rated', 400);
  }

  const { score, comment } = req.body;

  // Update appointment rating
  appointment.rating = {
    score,
    comment: comment || '',
    ratedAt: new Date()
  };

  await appointment.save();

  // Update service rating
  await appointment.service.updateRating(score);

  res.json({
    success: true,
    message: 'Rating submitted successfully',
    data: { appointment }
  });
}));

module.exports = router;