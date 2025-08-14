const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { asyncHandler, AppError, formatValidationErrors } = require('../middleware/errorHandler');
const cloudinary = require('cloudinary').v2;

const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure multer for memory storage
const storage = multer.memoryStorage();

// File filter function
const fileFilter = (req, file, cb) => {
  // Check file type
  const allowedTypes = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'application/pdf': 'pdf',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx'
  };

  if (allowedTypes[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new AppError('Invalid file type. Only images and documents are allowed.', 400), false);
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 5 // Maximum 5 files at once
  }
});

// Helper function to upload to Cloudinary
const uploadToCloudinary = (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      resource_type: 'auto',
      folder: 'z-beauty',
      ...options
    };

    cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    ).end(buffer);
  });
};

// @desc    Upload single image
// @route   POST /api/upload/image
// @access  Private
router.post('/image', authenticateToken, upload.single('image'), asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('No image file provided', 400);
  }

  const { folder = 'general', width, height, quality = 'auto' } = req.body;

  try {
    // Upload options
    const uploadOptions = {
      folder: `z-beauty/${folder}`,
      transformation: []
    };

    // Add transformations if specified
    if (width || height) {
      uploadOptions.transformation.push({
        width: width ? parseInt(width) : undefined,
        height: height ? parseInt(height) : undefined,
        crop: 'fill',
        quality: quality
      });
    }

    // Upload to Cloudinary
    const result = await uploadToCloudinary(req.file.buffer, uploadOptions);

    res.json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        size: result.bytes
      }
    });
  } catch (error) {
    throw new AppError(`Upload failed: ${error.message}`, 500);
  }
}));

// @desc    Upload multiple images
// @route   POST /api/upload/images
// @access  Private
router.post('/images', authenticateToken, upload.array('images', 5), asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new AppError('No image files provided', 400);
  }

  const { folder = 'general', width, height, quality = 'auto' } = req.body;

  try {
    const uploadPromises = req.files.map(async (file) => {
      const uploadOptions = {
        folder: `z-beauty/${folder}`,
        transformation: []
      };

      if (width || height) {
        uploadOptions.transformation.push({
          width: width ? parseInt(width) : undefined,
          height: height ? parseInt(height) : undefined,
          crop: 'fill',
          quality: quality
        });
      }

      const result = await uploadToCloudinary(file.buffer, uploadOptions);
      
      return {
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        size: result.bytes,
        originalName: file.originalname
      };
    });

    const uploadedImages = await Promise.all(uploadPromises);

    res.json({
      success: true,
      message: `${uploadedImages.length} images uploaded successfully`,
      data: { images: uploadedImages }
    });
  } catch (error) {
    throw new AppError(`Upload failed: ${error.message}`, 500);
  }
}));

// @desc    Upload avatar
// @route   POST /api/upload/avatar
// @access  Private
router.post('/avatar', authenticateToken, upload.single('avatar'), asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('No avatar file provided', 400);
  }

  // Check if file is an image
  if (!req.file.mimetype.startsWith('image/')) {
    throw new AppError('Avatar must be an image file', 400);
  }

  try {
    const uploadOptions = {
      folder: 'z-beauty/avatars',
      transformation: [
        {
          width: 200,
          height: 200,
          crop: 'fill',
          gravity: 'face',
          quality: 'auto',
          format: 'jpg'
        }
      ]
    };

    const result = await uploadToCloudinary(req.file.buffer, uploadOptions);

    // Update user avatar in database
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.user._id, { avatar: result.secure_url });

    res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: {
        url: result.secure_url,
        publicId: result.public_id
      }
    });
  } catch (error) {
    throw new AppError(`Avatar upload failed: ${error.message}`, 500);
  }
}));

// @desc    Upload service images
// @route   POST /api/upload/service/:serviceId/images
// @access  Private (Staff/Admin)
router.post('/service/:serviceId/images', authenticateToken, authorizeRoles('staff', 'admin'), upload.array('images', 10), asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new AppError('No image files provided', 400);
  }

  const { serviceId } = req.params;
  const { isPrimary = false } = req.body;

  // Verify service exists
  const Service = require('../models/Service');
  const service = await Service.findById(serviceId);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  try {
    const uploadPromises = req.files.map(async (file, index) => {
      const uploadOptions = {
        folder: `z-beauty/services/${serviceId}`,
        transformation: [
          {
            width: 800,
            height: 600,
            crop: 'fill',
            quality: 'auto'
          }
        ]
      };

      const result = await uploadToCloudinary(file.buffer, uploadOptions);
      
      return {
        url: result.secure_url,
        publicId: result.public_id,
        isPrimary: isPrimary && index === 0, // Only first image can be primary if specified
        alt: `${service.name} - Image ${index + 1}`
      };
    });

    const uploadedImages = await Promise.all(uploadPromises);

    // Add images to service
    service.images.push(...uploadedImages);
    
    // If this is the first image and no primary is set, make it primary
    if (service.images.length === uploadedImages.length && !service.images.some(img => img.isPrimary)) {
      service.images[0].isPrimary = true;
    }

    await service.save();

    res.json({
      success: true,
      message: `${uploadedImages.length} service images uploaded successfully`,
      data: { images: uploadedImages }
    });
  } catch (error) {
    throw new AppError(`Service image upload failed: ${error.message}`, 500);
  }
}));

// @desc    Upload document
// @route   POST /api/upload/document
// @access  Private
router.post('/document', authenticateToken, upload.single('document'), asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('No document file provided', 400);
  }

  const { folder = 'documents', description } = req.body;

  try {
    const uploadOptions = {
      folder: `z-beauty/${folder}`,
      resource_type: 'auto'
    };

    const result = await uploadToCloudinary(req.file.buffer, uploadOptions);

    res.json({
      success: true,
      message: 'Document uploaded successfully',
      data: {
        url: result.secure_url,
        publicId: result.public_id,
        originalName: req.file.originalname,
        size: result.bytes,
        format: result.format,
        description: description || null
      }
    });
  } catch (error) {
    throw new AppError(`Document upload failed: ${error.message}`, 500);
  }
}));

// @desc    Delete uploaded file
// @route   DELETE /api/upload/:publicId
// @access  Private
router.delete('/:publicId', authenticateToken, [
  body('resourceType').optional().isIn(['image', 'video', 'raw']).withMessage('Invalid resource type')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { publicId } = req.params;
  const { resourceType = 'image' } = req.body;

  try {
    // Delete from Cloudinary
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType
    });

    if (result.result === 'ok') {
      res.json({
        success: true,
        message: 'File deleted successfully'
      });
    } else {
      throw new AppError('Failed to delete file', 500);
    }
  } catch (error) {
    throw new AppError(`Delete failed: ${error.message}`, 500);
  }
}));

// @desc    Get upload signature for direct upload
// @route   POST /api/upload/signature
// @access  Private
router.post('/signature', authenticateToken, [
  body('folder').optional().isLength({ min: 1 }).withMessage('Folder cannot be empty'),
  body('transformation').optional().isObject().withMessage('Transformation must be an object')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { folder = 'z-beauty/general', transformation } = req.body;
  const timestamp = Math.round(new Date().getTime() / 1000);

  const params = {
    timestamp,
    folder,
    ...(transformation && { transformation })
  };

  try {
    const signature = cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET);

    res.json({
      success: true,
      data: {
        signature,
        timestamp,
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        folder
      }
    });
  } catch (error) {
    throw new AppError(`Signature generation failed: ${error.message}`, 500);
  }
}));

// @desc    Get file info
// @route   GET /api/upload/info/:publicId
// @access  Private
router.get('/info/:publicId', authenticateToken, asyncHandler(async (req, res) => {
  const { publicId } = req.params;

  try {
    const result = await cloudinary.api.resource(publicId);

    res.json({
      success: true,
      data: {
        publicId: result.public_id,
        url: result.secure_url,
        format: result.format,
        width: result.width,
        height: result.height,
        size: result.bytes,
        createdAt: result.created_at,
        folder: result.folder
      }
    });
  } catch (error) {
    if (error.http_code === 404) {
      throw new AppError('File not found', 404);
    }
    throw new AppError(`Failed to get file info: ${error.message}`, 500);
  }
}));

// @desc    Transform existing image
// @route   POST /api/upload/transform/:publicId
// @access  Private
router.post('/transform/:publicId', authenticateToken, [
  body('width').optional().isInt({ min: 1, max: 2000 }).withMessage('Width must be between 1 and 2000'),
  body('height').optional().isInt({ min: 1, max: 2000 }).withMessage('Height must be between 1 and 2000'),
  body('quality').optional().isIn(['auto', 'best', 'good', 'eco', 'low']).withMessage('Invalid quality'),
  body('format').optional().isIn(['jpg', 'png', 'webp', 'gif']).withMessage('Invalid format'),
  body('crop').optional().isIn(['fill', 'fit', 'scale', 'crop']).withMessage('Invalid crop mode')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { publicId } = req.params;
  const { width, height, quality = 'auto', format, crop = 'fill' } = req.body;

  try {
    // Build transformation URL
    const transformationOptions = {
      ...(width && { width: parseInt(width) }),
      ...(height && { height: parseInt(height) }),
      crop,
      quality,
      ...(format && { format })
    };

    const transformedUrl = cloudinary.url(publicId, transformationOptions);

    res.json({
      success: true,
      message: 'Image transformation URL generated',
      data: {
        originalUrl: cloudinary.url(publicId),
        transformedUrl,
        transformation: transformationOptions
      }
    });
  } catch (error) {
    throw new AppError(`Transformation failed: ${error.message}`, 500);
  }
}));

// @desc    Get upload statistics
// @route   GET /api/upload/stats
// @access  Private (Admin only)
router.get('/stats', authenticateToken, authorizeRoles('admin'), asyncHandler(async (req, res) => {
  try {
    // Get usage statistics from Cloudinary
    const usage = await cloudinary.api.usage();

    // Get recent uploads
    const recentUploads = await cloudinary.search
      .expression('folder:z-beauty/*')
      .sort_by([['created_at', 'desc']])
      .max_results(10)
      .execute();

    res.json({
      success: true,
      data: {
        usage: {
          credits: usage.credits,
          usedCredits: usage.credits_usage,
          bandwidth: usage.bandwidth,
          storage: usage.storage,
          requests: usage.requests
        },
        recentUploads: recentUploads.resources.map(resource => ({
          publicId: resource.public_id,
          url: resource.secure_url,
          format: resource.format,
          size: resource.bytes,
          createdAt: resource.created_at
        }))
      }
    });
  } catch (error) {
    throw new AppError(`Failed to get upload statistics: ${error.message}`, 500);
  }
}));

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 10MB.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum is 5 files at once.'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected file field.'
      });
    }
  }
  next(error);
});

module.exports = router;