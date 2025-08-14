const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  addedAt: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  priority: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  reminderEnabled: {
    type: Boolean,
    default: false
  },
  reminderFrequency: {
    type: String,
    enum: ['weekly', 'monthly', 'quarterly', 'yearly'],
    default: 'monthly'
  },
  lastReminded: {
    type: Date
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound index to ensure one favorite per user per service
favoriteSchema.index({ user: 1, service: 1 }, { unique: true });

// Index for efficient queries
favoriteSchema.index({ user: 1, addedAt: -1 });
favoriteSchema.index({ service: 1 });
favoriteSchema.index({ priority: -1 });

// Static methods
favoriteSchema.statics.getUserFavorites = function(userId, options = {}) {
  const { limit = 20, sort = { addedAt: -1 }, populate = true } = options;
  
  let query = this.find({ user: userId }).sort(sort).limit(limit);
  
  if (populate) {
    query = query.populate({
      path: 'service',
      select: 'name description price duration category images rating isActive',
      match: { isActive: true }
    });
  }
  
  return query;
};

favoriteSchema.statics.getPopularServices = function(options = {}) {
  const { limit = 10 } = options;
  
  return this.aggregate([
    {
      $group: {
        _id: '$service',
        favoriteCount: { $sum: 1 },
        averagePriority: { $avg: '$priority' },
        lastAdded: { $max: '$addedAt' }
      }
    },
    {
      $lookup: {
        from: 'services',
        localField: '_id',
        foreignField: '_id',
        as: 'serviceInfo'
      }
    },
    {
      $unwind: '$serviceInfo'
    },
    {
      $match: {
        'serviceInfo.isActive': true
      }
    },
    {
      $sort: {
        favoriteCount: -1,
        averagePriority: -1
      }
    },
    {
      $limit: limit
    },
    {
      $project: {
        service: '$serviceInfo',
        favoriteCount: 1,
        averagePriority: 1,
        lastAdded: 1
      }
    }
  ]);
};

favoriteSchema.statics.getUserFavoritesByCategory = function(userId, category) {
  return this.find({ user: userId })
    .populate({
      path: 'service',
      match: { category: category, isActive: true },
      select: 'name description price duration category images rating'
    })
    .sort({ priority: -1, addedAt: -1 })
    .then(favorites => favorites.filter(fav => fav.service)); // Filter out null services
};

// Instance methods
favoriteSchema.methods.updatePriority = function(newPriority) {
  this.priority = newPriority;
  return this.save();
};

favoriteSchema.methods.addTag = function(tag) {
  if (!this.tags.includes(tag.toLowerCase())) {
    this.tags.push(tag.toLowerCase());
    return this.save();
  }
  return this;
};

favoriteSchema.methods.removeTag = function(tag) {
  this.tags = this.tags.filter(t => t !== tag.toLowerCase());
  return this.save();
};

favoriteSchema.methods.enableReminder = function(frequency = 'monthly') {
  this.reminderEnabled = true;
  this.reminderFrequency = frequency;
  return this.save();
};

favoriteSchema.methods.disableReminder = function() {
  this.reminderEnabled = false;
  this.lastReminded = null;
  return this.save();
};

// Pre-save middleware
favoriteSchema.pre('save', function(next) {
  // Ensure tags are lowercase and trimmed
  if (this.tags && this.tags.length > 0) {
    this.tags = this.tags.map(tag => tag.toLowerCase().trim()).filter(tag => tag.length > 0);
  }
  next();
});

// Virtual for formatted added date
favoriteSchema.virtual('formattedAddedAt').get(function() {
  return this.addedAt.toLocaleDateString('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

module.exports = mongoose.model('Favorite', favoriteSchema);