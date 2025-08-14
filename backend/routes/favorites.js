const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Favorite = require('../models/Favorite');
const Service = require('../models/Service');
const { authenticateToken } = require('../middleware/auth');
const { asyncHandler, AppError, formatValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

// @desc    Get user's favorite services
// @route   GET /api/favorites
// @access  Private
router.get('/', authenticateToken, [
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('category').optional().isString().withMessage('Category must be a string'),
  query('sort').optional().isIn(['newest', 'oldest', 'priority', 'name']).withMessage('Invalid sort option')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { limit = 20, category, sort = 'newest' } = req.query;
  const userId = req.user._id;

  // Build sort options
  let sortOptions = {};
  switch (sort) {
    case 'newest':
      sortOptions = { addedAt: -1 };
      break;
    case 'oldest':
      sortOptions = { addedAt: 1 };
      break;
    case 'priority':
      sortOptions = { priority: -1, addedAt: -1 };
      break;
    case 'name':
      sortOptions = { 'service.name': 1 };
      break;
    default:
      sortOptions = { addedAt: -1 };
  }

  let favorites;
  
  if (category) {
    favorites = await Favorite.getUserFavoritesByCategory(userId, category);
  } else {
    favorites = await Favorite.getUserFavorites(userId, {
      limit: parseInt(limit),
      sort: sortOptions
    });
  }

  // Filter out favorites with null services (deleted services)
  const validFavorites = favorites.filter(fav => fav.service);

  res.json({
    success: true,
    data: {
      favorites: validFavorites,
      total: validFavorites.length
    }
  });
}));

// @desc    Add service to favorites
// @route   POST /api/favorites
// @access  Private
router.post('/', authenticateToken, [
  body('serviceId').isMongoId().withMessage('Valid service ID is required'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters'),
  body('priority').optional().isInt({ min: 1, max: 5 }).withMessage('Priority must be between 1 and 5'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
  body('reminderEnabled').optional().isBoolean().withMessage('Reminder enabled must be a boolean'),
  body('reminderFrequency').optional().isIn(['weekly', 'monthly', 'quarterly', 'yearly']).withMessage('Invalid reminder frequency')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { serviceId, notes, priority = 3, tags = [], reminderEnabled = false, reminderFrequency = 'monthly' } = req.body;
  const userId = req.user._id;

  // Check if service exists and is active
  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) {
    throw new AppError('Service not found or inactive', 404);
  }

  // Check if already in favorites
  const existingFavorite = await Favorite.findOne({ user: userId, service: serviceId });
  if (existingFavorite) {
    throw new AppError('Service is already in your favorites', 400);
  }

  // Create favorite
  const favorite = new Favorite({
    user: userId,
    service: serviceId,
    notes,
    priority,
    tags,
    reminderEnabled,
    reminderFrequency
  });

  await favorite.save();
  await favorite.populate('service', 'name description price duration category images rating');

  res.status(201).json({
    success: true,
    message: 'Service added to favorites successfully',
    data: { favorite }
  });
}));

// @desc    Remove service from favorites
// @route   DELETE /api/favorites/:serviceId
// @access  Private
router.delete('/:serviceId', authenticateToken, asyncHandler(async (req, res) => {
  const { serviceId } = req.params;
  const userId = req.user._id;

  // Validate serviceId
  if (!serviceId.match(/^[0-9a-fA-F]{24}$/)) {
    throw new AppError('Invalid service ID format', 400);
  }

  const favorite = await Favorite.findOneAndDelete({ user: userId, service: serviceId });
  if (!favorite) {
    throw new AppError('Favorite not found', 404);
  }

  res.json({
    success: true,
    message: 'Service removed from favorites successfully'
  });
}));

// @desc    Update favorite
// @route   PUT /api/favorites/:serviceId
// @access  Private
router.put('/:serviceId', authenticateToken, [
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters'),
  body('priority').optional().isInt({ min: 1, max: 5 }).withMessage('Priority must be between 1 and 5'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
  body('reminderEnabled').optional().isBoolean().withMessage('Reminder enabled must be a boolean'),
  body('reminderFrequency').optional().isIn(['weekly', 'monthly', 'quarterly', 'yearly']).withMessage('Invalid reminder frequency')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { serviceId } = req.params;
  const userId = req.user._id;
  const updateData = req.body;

  // Validate serviceId
  if (!serviceId.match(/^[0-9a-fA-F]{24}$/)) {
    throw new AppError('Invalid service ID format', 400);
  }

  const favorite = await Favorite.findOneAndUpdate(
    { user: userId, service: serviceId },
    updateData,
    { new: true, runValidators: true }
  ).populate('service', 'name description price duration category images rating');

  if (!favorite) {
    throw new AppError('Favorite not found', 404);
  }

  res.json({
    success: true,
    message: 'Favorite updated successfully',
    data: { favorite }
  });
}));

// @desc    Check if service is in favorites
// @route   GET /api/favorites/check/:serviceId
// @access  Private
router.get('/check/:serviceId', authenticateToken, asyncHandler(async (req, res) => {
  const { serviceId } = req.params;
  const userId = req.user._id;

  // Validate serviceId
  if (!serviceId.match(/^[0-9a-fA-F]{24}$/)) {
    throw new AppError('Invalid service ID format', 400);
  }

  const favorite = await Favorite.findOne({ user: userId, service: serviceId });

  res.json({
    success: true,
    data: {
      isFavorite: !!favorite,
      favorite: favorite || null
    }
  });
}));

// @desc    Get popular favorite services
// @route   GET /api/favorites/popular
// @access  Public
router.get('/popular', [
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { limit = 10 } = req.query;

  const popularServices = await Favorite.getPopularServices({ limit: parseInt(limit) });

  res.json({
    success: true,
    data: {
      services: popularServices
    }
  });
}));

// @desc    Get favorite statistics for user
// @route   GET /api/favorites/stats
// @access  Private
router.get('/stats', authenticateToken, asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const stats = await Favorite.aggregate([
    { $match: { user: userId } },
    {
      $lookup: {
        from: 'services',
        localField: 'service',
        foreignField: '_id',
        as: 'serviceInfo'
      }
    },
    { $unwind: '$serviceInfo' },
    {
      $group: {
        _id: null,
        totalFavorites: { $sum: 1 },
        averagePriority: { $avg: '$priority' },
        categoriesCount: { $addToSet: '$serviceInfo.category' },
        totalValue: { $sum: '$serviceInfo.price' },
        averagePrice: { $avg: '$serviceInfo.price' },
        oldestFavorite: { $min: '$addedAt' },
        newestFavorite: { $max: '$addedAt' }
      }
    },
    {
      $project: {
        _id: 0,
        totalFavorites: 1,
        averagePriority: { $round: ['$averagePriority', 1] },
        categoriesCount: { $size: '$categoriesCount' },
        totalValue: { $round: ['$totalValue', 2] },
        averagePrice: { $round: ['$averagePrice', 2] },
        oldestFavorite: 1,
        newestFavorite: 1
      }
    }
  ]);

  const result = stats.length > 0 ? stats[0] : {
    totalFavorites: 0,
    averagePriority: 0,
    categoriesCount: 0,
    totalValue: 0,
    averagePrice: 0,
    oldestFavorite: null,
    newestFavorite: null
  };

  res.json({
    success: true,
    data: { stats: result }
  });
}));

// @desc    Add tag to favorite
// @route   POST /api/favorites/:serviceId/tags
// @access  Private
router.post('/:serviceId/tags', authenticateToken, [
  body('tag').isString().isLength({ min: 1, max: 50 }).withMessage('Tag must be between 1 and 50 characters')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { serviceId } = req.params;
  const { tag } = req.body;
  const userId = req.user._id;

  const favorite = await Favorite.findOne({ user: userId, service: serviceId });
  if (!favorite) {
    throw new AppError('Favorite not found', 404);
  }

  await favorite.addTag(tag);

  res.json({
    success: true,
    message: 'Tag added successfully',
    data: { favorite }
  });
}));

// @desc    Remove tag from favorite
// @route   DELETE /api/favorites/:serviceId/tags/:tag
// @access  Private
router.delete('/:serviceId/tags/:tag', authenticateToken, asyncHandler(async (req, res) => {
  const { serviceId, tag } = req.params;
  const userId = req.user._id;

  const favorite = await Favorite.findOne({ user: userId, service: serviceId });
  if (!favorite) {
    throw new AppError('Favorite not found', 404);
  }

  await favorite.removeTag(tag);

  res.json({
    success: true,
    message: 'Tag removed successfully',
    data: { favorite }
  });
}));

module.exports = router;