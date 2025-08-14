const mongoose = require('mongoose');

// Advanced notification system for enterprise-level communication
const notificationSchema = new mongoose.Schema({
  // Core Identification
  notificationId: {
    type: String,
    required: true,
    unique: true
  },
  
  // Recipient Information
  recipient: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    userRole: {
      type: String,
      enum: ['customer', 'staff', 'admin', 'manager', 'owner'],
      required: true
    },
    contactInfo: {
      email: String,
      phone: String,
      pushToken: String
    }
  },
  
  // Notification Content
  content: {
    title: {
      type: String,
      required: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    message: {
      type: String,
      required: true,
      maxlength: [1000, 'Message cannot exceed 1000 characters']
    },
    shortMessage: {
      type: String,
      maxlength: [160, 'Short message cannot exceed 160 characters']
    },
    richContent: {
      html: String,
      attachments: [{
        name: String,
        url: String,
        type: String,
        size: Number
      }],
      images: [{
        url: String,
        alt: String,
        width: Number,
        height: Number
      }],
      actions: [{
        label: String,
        url: String,
        type: {
          type: String,
          enum: ['button', 'link', 'deep-link']
        }
      }]
    }
  },
  
  // Notification Type and Category
  type: {
    type: String,
    required: true,
    enum: [
      'appointment-confirmation',
      'appointment-reminder',
      'appointment-cancellation',
      'appointment-reschedule',
      'payment-confirmation',
      'payment-failed',
      'payment-refund',
      'service-update',
      'staff-notification',
      'promotional',
      'system-alert',
      'security-alert',
      'inventory-alert',
      'report-ready',
      'birthday-greeting',
      'loyalty-reward',
      'review-request',
      'welcome',
      'custom'
    ]
  },
  category: {
    type: String,
    enum: ['transactional', 'promotional', 'informational', 'alert', 'reminder'],
    required: true
  },
  
  // Priority and Urgency
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent', 'critical'],
    default: 'normal'
  },
  urgency: {
    type: String,
    enum: ['immediate', 'within-hour', 'within-day', 'scheduled'],
    default: 'scheduled'
  },
  
  // Delivery Channels
  channels: {
    email: {
      enabled: { type: Boolean, default: false },
      template: String,
      subject: String,
      fromName: String,
      fromEmail: String,
      replyTo: String,
      status: {
        type: String,
        enum: ['pending', 'sent', 'delivered', 'opened', 'clicked', 'failed', 'bounced'],
        default: 'pending'
      },
      sentAt: Date,
      deliveredAt: Date,
      openedAt: Date,
      clickedAt: Date,
      errorMessage: String,
      messageId: String,
      trackingPixel: String
    },
    sms: {
      enabled: { type: Boolean, default: false },
      template: String,
      status: {
        type: String,
        enum: ['pending', 'sent', 'delivered', 'failed'],
        default: 'pending'
      },
      sentAt: Date,
      deliveredAt: Date,
      errorMessage: String,
      messageId: String,
      cost: Number
    },
    push: {
      enabled: { type: Boolean, default: false },
      template: String,
      badge: Number,
      sound: String,
      icon: String,
      image: String,
      status: {
        type: String,
        enum: ['pending', 'sent', 'delivered', 'opened', 'failed'],
        default: 'pending'
      },
      sentAt: Date,
      deliveredAt: Date,
      openedAt: Date,
      errorMessage: String,
      messageId: String
    },
    inApp: {
      enabled: { type: Boolean, default: true },
      status: {
        type: String,
        enum: ['pending', 'delivered', 'read', 'dismissed'],
        default: 'pending'
      },
      deliveredAt: Date,
      readAt: Date,
      dismissedAt: Date,
      persistent: { type: Boolean, default: false },
      expiresAt: Date
    },
    whatsapp: {
      enabled: { type: Boolean, default: false },
      template: String,
      status: {
        type: String,
        enum: ['pending', 'sent', 'delivered', 'read', 'failed'],
        default: 'pending'
      },
      sentAt: Date,
      deliveredAt: Date,
      readAt: Date,
      errorMessage: String,
      messageId: String
    }
  },
  
  // Scheduling and Timing
  scheduling: {
    scheduledFor: Date,
    timezone: {
      type: String,
      default: 'UTC'
    },
    recurring: {
      enabled: { type: Boolean, default: false },
      pattern: {
        type: String,
        enum: ['daily', 'weekly', 'monthly', 'yearly', 'custom']
      },
      interval: Number,
      endDate: Date,
      maxOccurrences: Number,
      currentOccurrence: { type: Number, default: 0 }
    },
    delay: {
      amount: Number,
      unit: {
        type: String,
        enum: ['minutes', 'hours', 'days']
      }
    }
  },
  
  // Context and Related Data
  context: {
    entityType: {
      type: String,
      enum: ['appointment', 'user', 'service', 'payment', 'inventory', 'report', 'system']
    },
    entityId: mongoose.Schema.Types.ObjectId,
    metadata: mongoose.Schema.Types.Mixed,
    source: {
      type: String,
      enum: ['system', 'manual', 'api', 'webhook', 'scheduled']
    },
    triggeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    campaign: {
      id: String,
      name: String,
      type: String
    }
  },
  
  // Personalization
  personalization: {
    variables: mongoose.Schema.Types.Mixed,
    segmentId: String,
    abTestGroup: String,
    locale: {
      type: String,
      default: 'tr-TR'
    },
    customization: {
      theme: String,
      branding: String,
      layout: String
    }
  },
  
  // Delivery Status and Analytics
  delivery: {
    status: {
      type: String,
      enum: ['pending', 'processing', 'sent', 'delivered', 'failed', 'cancelled'],
      default: 'pending'
    },
    attempts: {
      type: Number,
      default: 0
    },
    maxAttempts: {
      type: Number,
      default: 3
    },
    lastAttempt: Date,
    nextAttempt: Date,
    failureReason: String,
    deliveredChannels: [String],
    failedChannels: [String],
    totalCost: {
      type: Number,
      default: 0
    }
  },
  
  // User Interaction
  interaction: {
    opened: {
      type: Boolean,
      default: false
    },
    openedAt: Date,
    clicked: {
      type: Boolean,
      default: false
    },
    clickedAt: Date,
    replied: {
      type: Boolean,
      default: false
    },
    repliedAt: Date,
    dismissed: {
      type: Boolean,
      default: false
    },
    dismissedAt: Date,
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    feedback: String,
    actions: [{
      action: String,
      timestamp: Date,
      metadata: mongoose.Schema.Types.Mixed
    }]
  },
  
  // Compliance and Regulations
  compliance: {
    gdprCompliant: {
      type: Boolean,
      default: true
    },
    consentGiven: {
      type: Boolean,
      default: false
    },
    consentTimestamp: Date,
    unsubscribeLink: String,
    dataRetentionPeriod: {
      type: Number,
      default: 365 // days
    },
    privacyPolicy: String,
    termsOfService: String
  },
  
  // A/B Testing and Optimization
  testing: {
    isTestNotification: {
      type: Boolean,
      default: false
    },
    testGroup: String,
    variant: String,
    experimentId: String,
    controlGroup: {
      type: Boolean,
      default: false
    }
  },
  
  // Analytics and Metrics
  analytics: {
    impressions: {
      type: Number,
      default: 0
    },
    clicks: {
      type: Number,
      default: 0
    },
    conversions: {
      type: Number,
      default: 0
    },
    revenue: {
      type: Number,
      default: 0
    },
    engagementScore: {
      type: Number,
      default: 0
    },
    deliveryTime: Number, // in milliseconds
    responseTime: Number, // in milliseconds
    bounceRate: Number,
    unsubscribeRate: Number
  },
  
  // Error Handling and Debugging
  errors: [{
    channel: String,
    errorCode: String,
    errorMessage: String,
    timestamp: Date,
    retryable: Boolean,
    resolved: Boolean
  }],
  
  // Lifecycle Management
  lifecycle: {
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: Date,
    processedAt: Date,
    completedAt: Date,
    archivedAt: Date,
    expiresAt: Date,
    isArchived: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true,
  collection: 'notifications'
});

// Indexes for performance
notificationSchema.index({ 'recipient.userId': 1, createdAt: -1 });
notificationSchema.index({ type: 1, category: 1 });
notificationSchema.index({ 'delivery.status': 1 });
notificationSchema.index({ 'scheduling.scheduledFor': 1 });
notificationSchema.index({ priority: 1, urgency: 1 });
notificationSchema.index({ 'context.entityType': 1, 'context.entityId': 1 });
notificationSchema.index({ 'channels.email.status': 1 });
notificationSchema.index({ 'channels.sms.status': 1 });
notificationSchema.index({ 'channels.push.status': 1 });
notificationSchema.index({ 'lifecycle.expiresAt': 1 });
notificationSchema.index({ 'lifecycle.isArchived': 1 });

// Virtual for overall delivery status
notificationSchema.virtual('overallStatus').get(function() {
  const channels = this.channels;
  const enabledChannels = [];
  
  if (channels.email.enabled) enabledChannels.push(channels.email.status);
  if (channels.sms.enabled) enabledChannels.push(channels.sms.status);
  if (channels.push.enabled) enabledChannels.push(channels.push.status);
  if (channels.inApp.enabled) enabledChannels.push(channels.inApp.status);
  if (channels.whatsapp.enabled) enabledChannels.push(channels.whatsapp.status);
  
  if (enabledChannels.length === 0) return 'no-channels';
  if (enabledChannels.every(status => status === 'delivered' || status === 'sent')) return 'delivered';
  if (enabledChannels.some(status => status === 'failed')) return 'partial-failure';
  if (enabledChannels.every(status => status === 'failed')) return 'failed';
  if (enabledChannels.some(status => status === 'pending')) return 'pending';
  
  return 'processing';
});

// Virtual for engagement rate
notificationSchema.virtual('engagementRate').get(function() {
  if (this.analytics.impressions === 0) return 0;
  return (this.analytics.clicks / this.analytics.impressions) * 100;
});

// Static methods
notificationSchema.statics.findPendingNotifications = function() {
  return this.find({
    'delivery.status': 'pending',
    'scheduling.scheduledFor': { $lte: new Date() },
    'lifecycle.isArchived': false
  }).sort({ priority: -1, 'scheduling.scheduledFor': 1 });
};

notificationSchema.statics.findByUser = function(userId, limit = 50) {
  return this.find({
    'recipient.userId': userId,
    'lifecycle.isArchived': false
  })
  .sort({ createdAt: -1 })
  .limit(limit);
};

notificationSchema.statics.getAnalyticsSummary = function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: {
          type: '$type',
          category: '$category'
        },
        count: { $sum: 1 },
        delivered: {
          $sum: {
            $cond: [{ $eq: ['$delivery.status', 'delivered'] }, 1, 0]
          }
        },
        opened: {
          $sum: {
            $cond: ['$interaction.opened', 1, 0]
          }
        },
        clicked: {
          $sum: {
            $cond: ['$interaction.clicked', 1, 0]
          }
        },
        totalCost: { $sum: '$delivery.totalCost' },
        avgEngagement: { $avg: '$analytics.engagementScore' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
};

notificationSchema.statics.getChannelPerformance = function(days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate }
      }
    },
    {
      $project: {
        channels: {
          $objectToArray: '$channels'
        }
      }
    },
    {
      $unwind: '$channels'
    },
    {
      $match: {
        'channels.v.enabled': true
      }
    },
    {
      $group: {
        _id: '$channels.k',
        total: { $sum: 1 },
        delivered: {
          $sum: {
            $cond: [
              { $in: ['$channels.v.status', ['delivered', 'sent', 'read']] },
              1,
              0
            ]
          }
        },
        failed: {
          $sum: {
            $cond: [
              { $eq: ['$channels.v.status', 'failed'] },
              1,
              0
            ]
          }
        }
      }
    },
    {
      $project: {
        channel: '$_id',
        total: 1,
        delivered: 1,
        failed: 1,
        deliveryRate: {
          $multiply: [
            { $divide: ['$delivered', '$total'] },
            100
          ]
        },
        failureRate: {
          $multiply: [
            { $divide: ['$failed', '$total'] },
            100
          ]
        }
      }
    }
  ]);
};

// Instance methods
notificationSchema.methods.markAsDelivered = function(channel) {
  if (this.channels[channel]) {
    this.channels[channel].status = 'delivered';
    this.channels[channel].deliveredAt = new Date();
    
    if (!this.delivery.deliveredChannels.includes(channel)) {
      this.delivery.deliveredChannels.push(channel);
    }
    
    // Update overall delivery status
    const allChannelsDelivered = Object.keys(this.channels)
      .filter(ch => this.channels[ch].enabled)
      .every(ch => ['delivered', 'sent'].includes(this.channels[ch].status));
    
    if (allChannelsDelivered) {
      this.delivery.status = 'delivered';
      this.lifecycle.completedAt = new Date();
    }
  }
  
  return this.save();
};

notificationSchema.methods.markAsOpened = function(channel = 'inApp') {
  this.interaction.opened = true;
  this.interaction.openedAt = new Date();
  
  if (this.channels[channel]) {
    this.channels[channel].openedAt = new Date();
  }
  
  this.analytics.impressions += 1;
  this.analytics.engagementScore += 10;
  
  return this.save();
};

notificationSchema.methods.markAsClicked = function(action = null) {
  this.interaction.clicked = true;
  this.interaction.clickedAt = new Date();
  
  if (action) {
    this.interaction.actions.push({
      action: action,
      timestamp: new Date()
    });
  }
  
  this.analytics.clicks += 1;
  this.analytics.engagementScore += 25;
  
  return this.save();
};

notificationSchema.methods.addError = function(channel, errorCode, errorMessage, retryable = true) {
  this.errors.push({
    channel,
    errorCode,
    errorMessage,
    timestamp: new Date(),
    retryable,
    resolved: false
  });
  
  if (this.channels[channel]) {
    this.channels[channel].status = 'failed';
    this.channels[channel].errorMessage = errorMessage;
  }
  
  if (!this.delivery.failedChannels.includes(channel)) {
    this.delivery.failedChannels.push(channel);
  }
  
  return this.save();
};

notificationSchema.methods.scheduleRetry = function(delayMinutes = 5) {
  this.delivery.attempts += 1;
  this.delivery.lastAttempt = new Date();
  
  if (this.delivery.attempts < this.delivery.maxAttempts) {
    this.delivery.nextAttempt = new Date(Date.now() + delayMinutes * 60 * 1000);
    this.delivery.status = 'pending';
  } else {
    this.delivery.status = 'failed';
    this.lifecycle.completedAt = new Date();
  }
  
  return this.save();
};

notificationSchema.methods.archive = function() {
  this.lifecycle.isArchived = true;
  this.lifecycle.archivedAt = new Date();
  return this.save();
};

// Pre-save middleware
notificationSchema.pre('save', function(next) {
  this.lifecycle.updatedAt = new Date();
  
  // Auto-generate notification ID if not present
  if (!this.notificationId) {
    this.notificationId = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Set expiry date if not set
  if (!this.lifecycle.expiresAt && this.category !== 'transactional') {
    this.lifecycle.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
  }
  
  next();
});

// Auto-archive expired notifications
notificationSchema.statics.archiveExpiredNotifications = async function() {
  return this.updateMany(
    {
      'lifecycle.expiresAt': { $lt: new Date() },
      'lifecycle.isArchived': false
    },
    {
      $set: {
        'lifecycle.isArchived': true,
        'lifecycle.archivedAt': new Date()
      }
    }
  );
};

module.exports = mongoose.model('Notification', notificationSchema);