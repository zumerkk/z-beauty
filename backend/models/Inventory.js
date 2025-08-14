const mongoose = require('mongoose');

// Comprehensive inventory management system
const inventorySchema = new mongoose.Schema({
  // Basic Product Information
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Product name cannot exceed 200 characters']
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  sku: {
    type: String,
    required: [true, 'SKU is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  barcode: {
    type: String,
    unique: true,
    sparse: true
  },
  
  // Categorization
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['hair-care', 'skin-care', 'makeup', 'nail-care', 'tools', 'equipment', 'consumables', 'retail', 'cleaning', 'other']
  },
  subcategory: String,
  brand: {
    type: String,
    required: [true, 'Brand is required']
  },
  
  // Stock Management
  stock: {
    current: {
      type: Number,
      required: [true, 'Current stock is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0
    },
    reserved: {
      type: Number,
      default: 0,
      min: [0, 'Reserved stock cannot be negative']
    },
    available: {
      type: Number,
      default: 0
    },
    minimum: {
      type: Number,
      required: [true, 'Minimum stock level is required'],
      min: [0, 'Minimum stock cannot be negative'],
      default: 5
    },
    maximum: {
      type: Number,
      min: [0, 'Maximum stock cannot be negative']
    },
    reorderPoint: {
      type: Number,
      required: [true, 'Reorder point is required'],
      min: [0, 'Reorder point cannot be negative']
    },
    reorderQuantity: {
      type: Number,
      required: [true, 'Reorder quantity is required'],
      min: [1, 'Reorder quantity must be at least 1']
    }
  },
  
  // Pricing Information
  pricing: {
    cost: {
      type: Number,
      required: [true, 'Cost price is required'],
      min: [0, 'Cost cannot be negative']
    },
    retail: {
      type: Number,
      required: [true, 'Retail price is required'],
      min: [0, 'Retail price cannot be negative']
    },
    wholesale: {
      type: Number,
      min: [0, 'Wholesale price cannot be negative']
    },
    margin: {
      type: Number,
      min: [0, 'Margin cannot be negative']
    },
    tax: {
      rate: { type: Number, default: 0 },
      inclusive: { type: Boolean, default: false }
    }
  },
  
  // Supplier Information
  suppliers: [{
    name: {
      type: String,
      required: true
    },
    contactPerson: String,
    email: String,
    phone: String,
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },
    leadTime: {
      type: Number, // in days
      default: 7
    },
    minimumOrder: {
      type: Number,
      default: 1
    },
    preferredSupplier: {
      type: Boolean,
      default: false
    },
    lastOrderDate: Date,
    totalOrders: {
      type: Number,
      default: 0
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    }
  }],
  
  // Product Specifications
  specifications: {
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      enum: ['piece', 'bottle', 'tube', 'jar', 'box', 'pack', 'ml', 'g', 'kg', 'liter']
    },
    size: String,
    color: String,
    weight: Number,
    dimensions: {
      length: Number,
      width: Number,
      height: Number,
      unit: {
        type: String,
        enum: ['cm', 'inch'],
        default: 'cm'
      }
    },
    expiryTracking: {
      type: Boolean,
      default: false
    },
    shelfLife: Number, // in days
    storageConditions: String
  },
  
  // Usage Tracking
  usage: {
    isConsumable: {
      type: Boolean,
      default: true
    },
    usagePerService: {
      type: Number,
      default: 1
    },
    relatedServices: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service'
    }],
    averageUsagePerMonth: {
      type: Number,
      default: 0
    },
    lastUsed: Date
  },
  
  // Stock Movements and History
  movements: [{
    type: {
      type: String,
      enum: ['IN', 'OUT', 'ADJUSTMENT', 'TRANSFER', 'RETURN', 'WASTE', 'EXPIRED'],
      required: true
    },
    quantity: {
      type: Number,
      required: true
    },
    reason: String,
    reference: String, // Order number, appointment ID, etc.
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    cost: Number,
    notes: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Alerts and Notifications
  alerts: {
    lowStock: {
      enabled: { type: Boolean, default: true },
      threshold: Number,
      lastAlerted: Date
    },
    expiry: {
      enabled: { type: Boolean, default: true },
      daysBeforeExpiry: { type: Number, default: 30 },
      lastAlerted: Date
    },
    overstock: {
      enabled: { type: Boolean, default: true },
      threshold: Number,
      lastAlerted: Date
    }
  },
  
  // Quality Control
  quality: {
    batchNumber: String,
    manufacturingDate: Date,
    expiryDate: Date,
    qualityChecks: [{
      checkDate: Date,
      checkedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      status: {
        type: String,
        enum: ['PASSED', 'FAILED', 'PENDING'],
        default: 'PENDING'
      },
      notes: String
    }],
    defectRate: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    }
  },
  
  // Location and Storage
  location: {
    warehouse: String,
    section: String,
    shelf: String,
    bin: String,
    coordinates: {
      x: Number,
      y: Number,
      z: Number
    }
  },
  
  // Digital Assets
  images: [{
    url: String,
    alt: String,
    isPrimary: { type: Boolean, default: false }
  }],
  documents: [{
    name: String,
    url: String,
    type: {
      type: String,
      enum: ['manual', 'certificate', 'invoice', 'specification', 'other']
    }
  }],
  
  // Status and Lifecycle
  status: {
    type: String,
    enum: ['active', 'inactive', 'discontinued', 'pending', 'backordered'],
    default: 'active'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Analytics and Reporting
  analytics: {
    totalValue: Number,
    turnoverRate: Number,
    averageCost: Number,
    profitMargin: Number,
    lastCalculated: Date
  },
  
  // Compliance and Regulations
  compliance: {
    certifications: [String],
    regulations: [String],
    safetyDataSheet: String,
    hazardous: { type: Boolean, default: false },
    restrictions: [String]
  }
}, {
  timestamps: true,
  collection: 'inventory'
});

// Virtual for available stock
inventorySchema.virtual('availableStock').get(function() {
  return this.stock.current - this.stock.reserved;
});

// Virtual for stock status
inventorySchema.virtual('stockStatus').get(function() {
  const available = this.availableStock;
  if (available <= 0) return 'OUT_OF_STOCK';
  if (available <= this.stock.reorderPoint) return 'LOW_STOCK';
  if (this.stock.maximum && available >= this.stock.maximum) return 'OVERSTOCK';
  return 'IN_STOCK';
});

// Virtual for profit margin
inventorySchema.virtual('profitMargin').get(function() {
  if (this.pricing.cost === 0) return 0;
  return ((this.pricing.retail - this.pricing.cost) / this.pricing.cost) * 100;
});

// Indexes for performance
inventorySchema.index({ sku: 1 });
inventorySchema.index({ barcode: 1 });
inventorySchema.index({ category: 1, subcategory: 1 });
inventorySchema.index({ brand: 1 });
inventorySchema.index({ status: 1 });
inventorySchema.index({ 'stock.current': 1 });
inventorySchema.index({ 'stock.reorderPoint': 1 });
inventorySchema.index({ 'quality.expiryDate': 1 });
inventorySchema.index({ 'usage.relatedServices': 1 });

// Pre-save middleware
inventorySchema.pre('save', function(next) {
  // Calculate available stock
  this.stock.available = this.stock.current - this.stock.reserved;
  
  // Calculate profit margin
  if (this.pricing.cost > 0) {
    this.pricing.margin = ((this.pricing.retail - this.pricing.cost) / this.pricing.cost) * 100;
  }
  
  // Update analytics
  this.analytics.totalValue = this.stock.current * this.pricing.cost;
  this.analytics.profitMargin = this.pricing.margin;
  this.analytics.lastCalculated = new Date();
  
  next();
});

// Static methods
inventorySchema.statics.getLowStockItems = function() {
  return this.find({
    $expr: {
      $lte: ['$stock.current', '$stock.reorderPoint']
    },
    status: 'active'
  });
};

inventorySchema.statics.getExpiringItems = function(days = 30) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  
  return this.find({
    'quality.expiryDate': {
      $lte: futureDate,
      $gte: new Date()
    },
    status: 'active'
  });
};

inventorySchema.statics.getInventoryValue = function() {
  return this.aggregate([
    {
      $match: { status: 'active' }
    },
    {
      $group: {
        _id: null,
        totalValue: {
          $sum: {
            $multiply: ['$stock.current', '$pricing.cost']
          }
        },
        totalRetailValue: {
          $sum: {
            $multiply: ['$stock.current', '$pricing.retail']
          }
        },
        totalItems: { $sum: '$stock.current' },
        uniqueProducts: { $sum: 1 }
      }
    }
  ]);
};

inventorySchema.statics.getCategoryAnalysis = function() {
  return this.aggregate([
    {
      $match: { status: 'active' }
    },
    {
      $group: {
        _id: '$category',
        totalItems: { $sum: '$stock.current' },
        totalValue: {
          $sum: {
            $multiply: ['$stock.current', '$pricing.cost']
          }
        },
        averagePrice: { $avg: '$pricing.retail' },
        productCount: { $sum: 1 },
        lowStockCount: {
          $sum: {
            $cond: [
              { $lte: ['$stock.current', '$stock.reorderPoint'] },
              1,
              0
            ]
          }
        }
      }
    },
    {
      $sort: { totalValue: -1 }
    }
  ]);
};

// Instance methods
inventorySchema.methods.addStock = function(quantity, reason, performedBy, cost = null) {
  this.stock.current += quantity;
  this.movements.push({
    type: 'IN',
    quantity: quantity,
    reason: reason,
    performedBy: performedBy,
    cost: cost || this.pricing.cost
  });
  return this.save();
};

inventorySchema.methods.removeStock = function(quantity, reason, performedBy, reference = null) {
  if (this.availableStock < quantity) {
    throw new Error('Insufficient stock available');
  }
  
  this.stock.current -= quantity;
  this.movements.push({
    type: 'OUT',
    quantity: -quantity,
    reason: reason,
    performedBy: performedBy,
    reference: reference
  });
  
  this.usage.lastUsed = new Date();
  return this.save();
};

inventorySchema.methods.reserveStock = function(quantity) {
  if (this.availableStock < quantity) {
    throw new Error('Insufficient stock available for reservation');
  }
  
  this.stock.reserved += quantity;
  return this.save();
};

inventorySchema.methods.releaseReservation = function(quantity) {
  this.stock.reserved = Math.max(0, this.stock.reserved - quantity);
  return this.save();
};

inventorySchema.methods.needsReorder = function() {
  return this.stock.current <= this.stock.reorderPoint;
};

inventorySchema.methods.isExpiringSoon = function(days = 30) {
  if (!this.quality.expiryDate) return false;
  
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  
  return this.quality.expiryDate <= futureDate;
};

module.exports = mongoose.model('Inventory', inventorySchema);