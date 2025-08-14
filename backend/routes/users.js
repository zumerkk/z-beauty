const express = require('express');
const { body, query, validationResult } = require('express-validator');
const User = require('../models/User');
const { authenticateToken, authorizeRoles, checkOwnership } = require('../middleware/auth');
const { asyncHandler, AppError, formatValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

// @desc    Get current user profile
// @route   GET /api/users/profile
// @access  Private
router.get('/profile', authenticateToken, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password -resetPasswordToken -resetPasswordExpire -emailVerificationToken -emailVerificationExpire');
  
  if (!user) {
    throw new AppError('User not found', 404);
  }
  
  res.json({
    success: true,
    data: {
      user
    }
  });
}));

// @desc    Update current user profile
// @route   PUT /api/users/profile
// @access  Private
router.put('/profile', authenticateToken, [
  body('firstName').optional().trim().isLength({ min: 2, max: 50 }).withMessage('First name must be between 2 and 50 characters'),
  body('lastName').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Last name must be between 2 and 50 characters'),
  body('phone').optional().isMobilePhone().withMessage('Please provide a valid phone number'),
  body('dateOfBirth').optional().isISO8601().withMessage('Please provide a valid date'),
  body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  body('address.street').optional().isLength({ max: 200 }).withMessage('Street address cannot exceed 200 characters'),
  body('address.city').optional().isLength({ max: 100 }).withMessage('City cannot exceed 100 characters'),
  body('address.state').optional().isLength({ max: 100 }).withMessage('State cannot exceed 100 characters'),
  body('address.zipCode').optional().isLength({ max: 20 }).withMessage('Zip code cannot exceed 20 characters'),
  body('address.country').optional().isLength({ max: 100 }).withMessage('Country cannot exceed 100 characters')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }
  
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  
  const { firstName, lastName, phone, dateOfBirth, gender, address } = req.body;
  
  // Update fields
  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;
  if (phone) user.phone = phone;
  if (dateOfBirth) user.dateOfBirth = dateOfBirth;
  if (gender) user.gender = gender;
  if (address) {
    user.address = { ...user.address, ...address };
  }
  
  await user.save();
  
  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        dateOfBirth: user.dateOfBirth,
        gender: user.gender,
        address: user.address,
        role: user.role
      }
    }
  });
}));

// @desc    Change password
// @route   POST /api/users/change-password
// @access  Private
router.post('/change-password', authenticateToken, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, and one number')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }
  
  const { currentPassword, newPassword } = req.body;
  
  // Get user with password
  const user = await User.findById(req.user._id).select('+password');
  
  // Check current password
  const isCurrentPasswordValid = await user.comparePassword(currentPassword);
  if (!isCurrentPasswordValid) {
    throw new AppError('Current password is incorrect', 400);
  }
  
  // Update password
  user.password = newPassword;
  await user.save();
  
  res.json({
    success: true,
    message: 'Password changed successfully'
  });
}));

// Validation rules
const updateProfileValidation = [
  body('firstName').optional().trim().isLength({ min: 2, max: 50 }).withMessage('First name must be between 2 and 50 characters'),
  body('lastName').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Last name must be between 2 and 50 characters'),
  body('phone').optional().isMobilePhone().withMessage('Please provide a valid phone number'),
  body('dateOfBirth').optional().isISO8601().withMessage('Please provide a valid date'),
  body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  body('address.street').optional().isLength({ max: 200 }).withMessage('Street address cannot exceed 200 characters'),
  body('address.city').optional().isLength({ max: 100 }).withMessage('City cannot exceed 100 characters'),
  body('address.state').optional().isLength({ max: 100 }).withMessage('State cannot exceed 100 characters'),
  body('address.zipCode').optional().isLength({ max: 20 }).withMessage('Zip code cannot exceed 20 characters'),
  body('address.country').optional().isLength({ max: 100 }).withMessage('Country cannot exceed 100 characters')
];

const createUserValidation = [
  body('firstName').trim().isLength({ min: 2, max: 50 }).withMessage('First name must be between 2 and 50 characters'),
  body('lastName').trim().isLength({ min: 2, max: 50 }).withMessage('Last name must be between 2 and 50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').isMobilePhone().withMessage('Please provide a valid phone number'),
  body('role').isIn(['customer', 'staff', 'admin']).withMessage('Invalid role')
];

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin only)
router.get('/', authenticateToken, authorizeRoles('admin'), [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('role').optional().isIn(['customer', 'staff', 'admin']).withMessage('Invalid role'),
  query('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  query('search').optional().isLength({ min: 1 }).withMessage('Search term cannot be empty')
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
    role,
    isActive,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = req.query;

  // Build query
  let query = {};

  if (role) query.role = role;
  if (isActive !== undefined) query.isActive = isActive === 'true';

  // Search filter
  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } }
    ];
  }

  // Build sort object
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const skip = (page - 1) * limit;

  const users = await User.find(query)
    .select('-password')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  const total = await User.countDocuments(query);

  // Get user statistics
  const stats = await User.aggregate([
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 },
        active: {
          $sum: {
            $cond: [{ $eq: ['$isActive', true] }, 1, 0]
          }
        }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      users,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
        limit: parseInt(limit)
      },
      stats
    }
  });
}));

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private
router.get('/:id', authenticateToken, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Check permissions
  if (req.user.role !== 'admin' && req.user._id.toString() !== user._id.toString()) {
    throw new AppError('Access denied', 403);
  }

  res.json({
    success: true,
    data: { user }
  });
}));

// @desc    Create user
// @route   POST /api/users
// @access  Private (Admin only)
router.post('/', authenticateToken, authorizeRoles('admin'), createUserValidation, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { firstName, lastName, email, password, phone, role, ...otherData } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('User already exists with this email', 400);
  }

  // Create user
  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    phone,
    role,
    ...otherData
  });

  // Remove password from response
  user.password = undefined;

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: { user }
  });
}));

// @desc    Update user profile
// @route   PUT /api/users/:id
// @access  Private
router.put('/:id', authenticateToken, updateProfileValidation, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Check permissions
  if (req.user.role !== 'admin' && req.user._id.toString() !== user._id.toString()) {
    throw new AppError('Access denied', 403);
  }

  const updateData = req.body;

  // Prevent non-admin users from changing role
  if (req.user.role !== 'admin' && updateData.role) {
    delete updateData.role;
  }

  // Prevent non-admin users from changing isActive status
  if (req.user.role !== 'admin' && updateData.hasOwnProperty('isActive')) {
    delete updateData.isActive;
  }

  // Update user
  Object.assign(user, updateData);
  await user.save();

  // Remove password from response
  user.password = undefined;

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: { user }
  });
}));

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin only)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Prevent admin from deleting themselves
  if (user._id.toString() === req.user._id.toString()) {
    throw new AppError('Cannot delete your own account', 400);
  }

  // Check if user has active appointments
  const Appointment = require('../models/Appointment');
  const activeAppointments = await Appointment.countDocuments({
    $or: [
      { customer: user._id },
      { staff: user._id }
    ],
    status: { $in: ['pending', 'confirmed', 'in-progress'] },
    date: { $gte: new Date() }
  });

  if (activeAppointments > 0) {
    // Soft delete by deactivating the user
    user.isActive = false;
    await user.save();
    
    return res.json({
      success: true,
      message: 'User deactivated due to active appointments'
    });
  }

  // Hard delete if no active appointments
  await User.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'User deleted successfully'
  });
}));

// @desc    Get user's appointments
// @route   GET /api/users/:id/appointments
// @access  Private
router.get('/:id/appointments', authenticateToken, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('status').optional().isIn(['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show']).withMessage('Invalid status')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Check permissions
  if (req.user.role !== 'admin' && req.user._id.toString() !== user._id.toString()) {
    throw new AppError('Access denied', 403);
  }

  const { page = 1, limit = 10, status } = req.query;
  const skip = (page - 1) * limit;

  // Build query based on user role
  let query = {};
  if (user.role === 'customer') {
    query.customer = user._id;
  } else if (user.role === 'staff') {
    query.staff = user._id;
  }

  if (status) query.status = status;

  const Appointment = require('../models/Appointment');
  const appointments = await Appointment.find(query)
    .populate('customer', 'firstName lastName email phone')
    .populate('staff', 'firstName lastName email')
    .populate('service', 'name duration price category')
    .sort({ date: -1, startTime: -1 })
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

// @desc    Get staff members
// @route   GET /api/users/staff/list
// @access  Public
router.get('/staff/list', [
  query('service').optional().isMongoId().withMessage('Invalid service ID'),
  query('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { service, isActive = true } = req.query;

  let query = {
    role: 'staff',
    isActive: isActive === 'true'
  };

  // If service is specified, filter staff who can perform this service
  if (service) {
    const Service = require('../models/Service');
    const serviceDoc = await Service.findById(service);
    if (serviceDoc) {
      query._id = { $in: serviceDoc.staffMembers };
    }
  }

  const staff = await User.find(query)
    .select('firstName lastName email avatar phone')
    .sort({ firstName: 1 });

  res.json({
    success: true,
    data: { staff }
  });
}));

// @desc    Update user preferences
// @route   PUT /api/users/:id/preferences
// @access  Private
router.put('/:id/preferences', authenticateToken, [
  body('notifications.email').optional().isBoolean().withMessage('Email notification preference must be a boolean'),
  body('notifications.sms').optional().isBoolean().withMessage('SMS notification preference must be a boolean'),
  body('notifications.push').optional().isBoolean().withMessage('Push notification preference must be a boolean'),
  body('language').optional().isIn(['en', 'tr', 'es', 'fr', 'de']).withMessage('Invalid language'),
  body('timezone').optional().isLength({ min: 1 }).withMessage('Timezone cannot be empty')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Check permissions
  if (req.user._id.toString() !== user._id.toString()) {
    throw new AppError('Access denied', 403);
  }

  const { notifications, language, timezone } = req.body;

  // Update preferences
  if (notifications) {
    user.preferences.notifications = {
      ...user.preferences.notifications,
      ...notifications
    };
  }

  if (language) user.preferences.language = language;
  if (timezone) user.preferences.timezone = timezone;

  await user.save();

  res.json({
    success: true,
    message: 'Preferences updated successfully',
    data: { preferences: user.preferences }
  });
}));

// @desc    Upload user avatar
// @route   POST /api/users/:id/avatar
// @access  Private
router.post('/:id/avatar', authenticateToken, [
  body('avatar').isURL().withMessage('Valid avatar URL is required')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Check permissions
  if (req.user._id.toString() !== user._id.toString()) {
    throw new AppError('Access denied', 403);
  }

  const { avatar } = req.body;

  user.avatar = avatar;
  await user.save();

  res.json({
    success: true,
    message: 'Avatar updated successfully',
    data: { avatar: user.avatar }
  });
}));

// @desc    Get user statistics
// @route   GET /api/users/:id/stats
// @access  Private
router.get('/:id/stats', authenticateToken, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Check permissions
  if (req.user.role !== 'admin' && req.user._id.toString() !== user._id.toString()) {
    throw new AppError('Access denied', 403);
  }

  const Appointment = require('../models/Appointment');
  
  let stats = {};

  if (user.role === 'customer') {
    // Customer statistics
    const appointmentStats = await Appointment.aggregate([
      { $match: { customer: user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalSpent: { $sum: '$price' }
        }
      }
    ]);

    const totalAppointments = await Appointment.countDocuments({ customer: user._id });
    const upcomingAppointments = await Appointment.countDocuments({
      customer: user._id,
      status: { $in: ['pending', 'confirmed'] },
      date: { $gte: new Date() }
    });

    stats = {
      totalAppointments,
      upcomingAppointments,
      appointmentsByStatus: appointmentStats,
      totalSpent: appointmentStats.reduce((sum, stat) => sum + (stat.totalSpent || 0), 0)
    };
  } else if (user.role === 'staff') {
    // Staff statistics
    const appointmentStats = await Appointment.aggregate([
      { $match: { staff: user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalEarned: { $sum: '$price' }
        }
      }
    ]);

    const totalAppointments = await Appointment.countDocuments({ staff: user._id });
    const upcomingAppointments = await Appointment.countDocuments({
      staff: user._id,
      status: { $in: ['pending', 'confirmed'] },
      date: { $gte: new Date() }
    });

    const avgRating = await Appointment.aggregate([
      { $match: { staff: user._id, 'rating.score': { $exists: true } } },
      { $group: { _id: null, avgRating: { $avg: '$rating.score' } } }
    ]);

    stats = {
      totalAppointments,
      upcomingAppointments,
      appointmentsByStatus: appointmentStats,
      totalEarned: appointmentStats.reduce((sum, stat) => sum + (stat.totalEarned || 0), 0),
      averageRating: avgRating.length > 0 ? avgRating[0].avgRating : 0
    };
  }

  res.json({
    success: true,
    data: { stats }
  });
}));

module.exports = router;