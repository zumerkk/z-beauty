const mongoose = require('mongoose');

// Comprehensive audit logging for enterprise-level tracking
const auditLogSchema = new mongoose.Schema({
  // Core identification
  entityType: {
    type: String,
    required: true,
    enum: ['User', 'Appointment', 'Service', 'Payment', 'Staff', 'Customer', 'Inventory', 'Report', 'System']
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: ['CREATE', 'READ', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'PAYMENT', 'REFUND', 'CANCEL', 'RESCHEDULE', 'APPROVE', 'REJECT']
  },
  
  // User context
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userRole: {
    type: String,
    enum: ['customer', 'staff', 'admin', 'manager', 'owner'],
    required: true
  },
  
  // Change tracking
  changes: {
    before: mongoose.Schema.Types.Mixed,
    after: mongoose.Schema.Types.Mixed
  },
  
  // Request context
  ipAddress: String,
  userAgent: String,
  sessionId: String,
  requestId: String,
  
  // Business context
  businessContext: {
    department: String,
    location: String,
    reason: String,
    approvalRequired: { type: Boolean, default: false },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedAt: Date
  },
  
  // Technical details
  metadata: {
    duration: Number, // in milliseconds
    success: { type: Boolean, default: true },
    errorCode: String,
    errorMessage: String,
    apiEndpoint: String,
    httpMethod: String,
    responseCode: Number
  },
  
  // Compliance and security
  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'LOW'
  },
  category: {
    type: String,
    enum: ['SECURITY', 'BUSINESS', 'SYSTEM', 'COMPLIANCE', 'PERFORMANCE'],
    default: 'BUSINESS'
  },
  
  // Data retention
  retentionPeriod: {
    type: Number,
    default: 2555 // 7 years in days for compliance
  },
  archived: {
    type: Boolean,
    default: false
  },
  archivedAt: Date
}, {
  timestamps: true,
  collection: 'audit_logs'
});

// Indexes for performance
auditLogSchema.index({ entityType: 1, entityId: 1 });
auditLogSchema.index({ performedBy: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ severity: 1, category: 1 });
auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ 'businessContext.department': 1 });
auditLogSchema.index({ archived: 1, retentionPeriod: 1 });

// Static methods for common queries
auditLogSchema.statics.findByEntity = function(entityType, entityId, limit = 50) {
  return this.find({ entityType, entityId })
    .populate('performedBy', 'firstName lastName email role')
    .sort({ createdAt: -1 })
    .limit(limit);
};

auditLogSchema.statics.findByUser = function(userId, limit = 100) {
  return this.find({ performedBy: userId })
    .sort({ createdAt: -1 })
    .limit(limit);
};

auditLogSchema.statics.findSecurityEvents = function(startDate, endDate) {
  return this.find({
    category: 'SECURITY',
    createdAt: { $gte: startDate, $lte: endDate }
  }).sort({ createdAt: -1 });
};

auditLogSchema.statics.getComplianceReport = function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: {
          action: '$action',
          entityType: '$entityType',
          severity: '$severity'
        },
        count: { $sum: 1 },
        users: { $addToSet: '$performedBy' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
};

// Auto-archive old logs
auditLogSchema.statics.archiveOldLogs = async function() {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - 2555); // 7 years
  
  return this.updateMany(
    {
      createdAt: { $lt: cutoffDate },
      archived: false
    },
    {
      $set: {
        archived: true,
        archivedAt: new Date()
      }
    }
  );
};

module.exports = mongoose.model('AuditLog', auditLogSchema);