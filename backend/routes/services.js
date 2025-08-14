const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Service = require('../models/Service');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { asyncHandler, AppError, formatValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

// Validation rules
const createServiceValidation = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Service name must be between 2 and 100 characters'),
  body('description').trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be between 10 and 1000 characters'),
  body('category').isIn(['Saç Bakımı', 'Tırnak Bakımı', 'Cilt Bakımı', 'Masaj', 'Güzellik', 'Ağda', 'Diğer']).withMessage('Invalid category'),
  body('duration').isInt({ min: 15, max: 480 }).withMessage('Duration must be between 15 and 480 minutes'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('staffMembers').optional().isArray().withMessage('Staff members must be an array'),
  body('staffMembers.*').optional().isMongoId().withMessage('Invalid staff member ID')
];

const updateServiceValidation = [
  body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Service name must be between 2 and 100 characters'),
  body('description').optional().trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be between 10 and 1000 characters'),
  body('category').optional().isIn(['Saç Bakımı', 'Tırnak Bakımı', 'Cilt Bakımı', 'Masaj', 'Güzellik', 'Ağda', 'Diğer']).withMessage('Invalid category'),
  body('duration').optional().isInt({ min: 15, max: 480 }).withMessage('Duration must be between 15 and 480 minutes'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('staffMembers').optional().isArray().withMessage('Staff members must be an array'),
  body('staffMembers.*').optional().isMongoId().withMessage('Invalid staff member ID')
];

// @desc    Get all services
// @route   GET /api/services
// @access  Public
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('category').optional().isIn(['Saç Bakımı', 'Tırnak Bakımı', 'Cilt Bakımı', 'Masaj', 'Güzellik', 'Ağda', 'Diğer']).withMessage('Invalid category'),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('Min price must be a positive number'),
  query('maxPrice').optional().isFloat({ min: 0 }).withMessage('Max price must be a positive number'),
  query('minDuration').optional().isInt({ min: 15 }).withMessage('Min duration must be at least 15 minutes'),
  query('maxDuration').optional().isInt({ max: 480 }).withMessage('Max duration cannot exceed 480 minutes'),
  query('search').optional().isLength({ min: 1 }).withMessage('Search term cannot be empty'),
  query('sortBy').optional().isIn(['name', 'price', 'duration', 'rating', 'popularity']).withMessage('Invalid sort field'),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc')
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
    category,
    minPrice,
    maxPrice,
    minDuration,
    maxDuration,
    search,
    sortBy = 'name',
    sortOrder = 'asc',
    isActive = true,
    isPopular
  } = req.query;

  // Build query
  let query = { isActive: isActive === 'true' };

  // Category filter
  if (category) {
    query.category = category;
  }

  // Price range filter
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = parseFloat(minPrice);
    if (maxPrice) query.price.$lte = parseFloat(maxPrice);
  }

  // Duration range filter
  if (minDuration || maxDuration) {
    query.duration = {};
    if (minDuration) query.duration.$gte = parseInt(minDuration);
    if (maxDuration) query.duration.$lte = parseInt(maxDuration);
  }

  // Popular services filter
  if (isPopular === 'true') {
    query.isPopular = true;
  }

  // Search filter
  if (search) {
    query.$text = { $search: search };
  }

  // Build sort object
  let sort = {};
  switch (sortBy) {
    case 'price':
      sort.price = sortOrder === 'desc' ? -1 : 1;
      break;
    case 'duration':
      sort.duration = sortOrder === 'desc' ? -1 : 1;
      break;
    case 'rating':
      sort['rating.average'] = sortOrder === 'desc' ? -1 : 1;
      break;
    case 'popularity':
      sort.bookingCount = sortOrder === 'desc' ? -1 : 1;
      break;
    default:
      sort.name = sortOrder === 'desc' ? -1 : 1;
  }

  const skip = (page - 1) * limit;

  const services = await Service.find(query)
    .populate('staffMembers', 'firstName lastName avatar')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Service.countDocuments(query);

  // Get categories for filtering
  const categories = await Service.distinct('category', { isActive: true });

  res.json({
    success: true,
    data: {
      services,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
        limit: parseInt(limit)
      },
      filters: {
        categories,
        priceRange: {
          min: await Service.findOne({ isActive: true }).sort({ price: 1 }).select('price'),
          max: await Service.findOne({ isActive: true }).sort({ price: -1 }).select('price')
        }
      }
    }
  });
}));

// @desc    Get single service
// @route   GET /api/services/:id
// @access  Public
router.get('/:id', asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id)
    .populate('staffMembers', 'firstName lastName avatar email phone');

  if (!service) {
    throw new AppError('Service not found', 404);
  }

  res.json({
    success: true,
    data: { service }
  });
}));

// @desc    Create service
// @route   POST /api/services
// @access  Private (Admin only)
router.post('/', authenticateToken, authorizeRoles('admin'), createServiceValidation, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const serviceData = req.body;

  // Validate staff members exist and are active
  if (serviceData.staffMembers && serviceData.staffMembers.length > 0) {
    const User = require('../models/User');
    const staffMembers = await User.find({
      _id: { $in: serviceData.staffMembers },
      role: 'staff',
      isActive: true
    });

    if (staffMembers.length !== serviceData.staffMembers.length) {
      throw new AppError('One or more staff members are invalid or inactive', 400);
    }
  }

  const service = await Service.create(serviceData);

  // Populate the created service
  await service.populate('staffMembers', 'firstName lastName avatar');

  res.status(201).json({
    success: true,
    message: 'Service created successfully',
    data: { service }
  });
}));

// @desc    Update service
// @route   PUT /api/services/:id
// @access  Private (Admin only)
router.put('/:id', authenticateToken, authorizeRoles('admin'), updateServiceValidation, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  const updateData = req.body;

  // Validate staff members if provided
  if (updateData.staffMembers) {
    const User = require('../models/User');
    const staffMembers = await User.find({
      _id: { $in: updateData.staffMembers },
      role: 'staff',
      isActive: true
    });

    if (staffMembers.length !== updateData.staffMembers.length) {
      throw new AppError('One or more staff members are invalid or inactive', 400);
    }
  }

  // Update service
  Object.assign(service, updateData);
  await service.save();

  // Populate the updated service
  await service.populate('staffMembers', 'firstName lastName avatar');

  res.json({
    success: true,
    message: 'Service updated successfully',
    data: { service }
  });
}));

// @desc    Delete service
// @route   DELETE /api/services/:id
// @access  Private (Admin only)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  // Check if service has active appointments
  const Appointment = require('../models/Appointment');
  const activeAppointments = await Appointment.countDocuments({
    service: service._id,
    status: { $in: ['pending', 'confirmed', 'in-progress'] },
    date: { $gte: new Date() }
  });

  if (activeAppointments > 0) {
    throw new AppError('Cannot delete service with active appointments', 400);
  }

  // Soft delete by setting isActive to false
  service.isActive = false;
  await service.save();

  res.json({
    success: true,
    message: 'Service deleted successfully'
  });
}));

// @desc    Get popular services
// @route   GET /api/services/popular/list
// @access  Public
router.get('/popular/list', asyncHandler(async (req, res) => {
  const { limit = 6 } = req.query;

  const services = await Service.find({ 
    isActive: true,
    $or: [
      { isPopular: true },
      { bookingCount: { $gte: 10 } }
    ]
  })
    .populate('staffMembers', 'firstName lastName avatar')
    .sort({ bookingCount: -1, 'rating.average': -1 })
    .limit(parseInt(limit));

  res.json({
    success: true,
    data: { services }
  });
}));

// @desc    Get services by category
// @route   GET /api/services/category/:category
// @access  Public
router.get('/category/:category', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { category } = req.params;
  const { page = 1, limit = 10 } = req.query;

  // Validate category
  const validCategories = ['hair', 'nails', 'skincare', 'massage', 'makeup', 'waxing', 'other'];
  if (!validCategories.includes(category)) {
    throw new AppError('Invalid category', 400);
  }

  const skip = (page - 1) * limit;

  const services = await Service.find({ 
    category, 
    isActive: true 
  })
    .populate('staffMembers', 'firstName lastName avatar')
    .sort({ 'rating.average': -1, bookingCount: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Service.countDocuments({ category, isActive: true });

  res.json({
    success: true,
    data: {
      services,
      category,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
        limit: parseInt(limit)
      }
    }
  });
}));

// @desc    Search services
// @route   GET /api/services/search/query
// @access  Public
router.get('/search/query', [
  query('q').notEmpty().withMessage('Search query is required'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { q, page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;

  // Text search with scoring
  const services = await Service.find(
    { 
      $text: { $search: q },
      isActive: true 
    },
    { score: { $meta: 'textScore' } }
  )
    .populate('staffMembers', 'firstName lastName avatar')
    .sort({ score: { $meta: 'textScore' }, 'rating.average': -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Service.countDocuments({
    $text: { $search: q },
    isActive: true
  });

  res.json({
    success: true,
    data: {
      services,
      query: q,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
        limit: parseInt(limit)
      }
    }
  });
}));

// @desc    Add service images
// @route   POST /api/services/:id/images
// @access  Private (Admin only)
router.post('/:id/images', authenticateToken, authorizeRoles('admin'), [
  body('images').isArray({ min: 1 }).withMessage('At least one image is required'),
  body('images.*.url').isURL().withMessage('Valid image URL is required'),
  body('images.*.alt').optional().isLength({ max: 200 }).withMessage('Alt text cannot exceed 200 characters'),
  body('images.*.isPrimary').optional().isBoolean().withMessage('isPrimary must be a boolean')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  const { images } = req.body;

  // Add new images
  service.images.push(...images);
  await service.save();

  res.json({
    success: true,
    message: 'Images added successfully',
    data: { service }
  });
}));

// @desc    Remove service image
// @route   DELETE /api/services/:id/images/:imageId
// @access  Private (Admin only)
router.delete('/:id/images/:imageId', authenticateToken, authorizeRoles('admin'), asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  const imageIndex = service.images.findIndex(img => img._id.toString() === req.params.imageId);
  if (imageIndex === -1) {
    throw new AppError('Image not found', 404);
  }

  service.images.splice(imageIndex, 1);
  await service.save();

  res.json({
    success: true,
    message: 'Image removed successfully',
    data: { service }
  });
}));

module.exports = router;