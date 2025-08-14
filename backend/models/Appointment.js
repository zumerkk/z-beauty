const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Customer is required']
  },
  staff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Staff member is required']
  },
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: [true, 'Service is required']
  },
  date: {
    type: Date,
    required: [true, 'Appointment date is required']
  },
  startTime: {
    type: String,
    required: [true, 'Start time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time format (HH:MM)']
  },
  endTime: {
    type: String,
    required: [true, 'End time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time format (HH:MM)']
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'],
    default: 'pending'
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  duration: {
    type: Number,
    required: [true, 'Duration is required'],
    min: [15, 'Duration must be at least 15 minutes']
  },
  notes: {
    customer: {
      type: String,
      maxlength: [500, 'Customer notes cannot exceed 500 characters']
    },
    staff: {
      type: String,
      maxlength: [500, 'Staff notes cannot exceed 500 characters']
    },
    internal: {
      type: String,
      maxlength: [500, 'Internal notes cannot exceed 500 characters']
    }
  },
  payment: {
    status: {
      type: String,
      enum: ['pending', 'paid', 'partially-paid', 'refunded', 'failed'],
      default: 'pending'
    },
    method: {
      type: String,
      enum: ['cash', 'card', 'online', 'bank-transfer'],
      default: 'online'
    },
    transactionId: String,
    paidAmount: {
      type: Number,
      default: 0,
      min: [0, 'Paid amount cannot be negative']
    },
    paidAt: Date,
    refundAmount: {
      type: Number,
      default: 0,
      min: [0, 'Refund amount cannot be negative']
    },
    refundedAt: Date
  },
  reminders: [{
    type: {
      type: String,
      enum: ['email', 'sms', 'push']
    },
    sentAt: Date,
    scheduledFor: Date,
    status: {
      type: String,
      enum: ['pending', 'sent', 'failed'],
      default: 'pending'
    }
  }],
  rating: {
    score: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: [1000, 'Rating comment cannot exceed 1000 characters']
    },
    ratedAt: Date
  },
  cancellation: {
    reason: String,
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    cancelledAt: Date,
    refundEligible: {
      type: Boolean,
      default: false
    }
  },
  reschedule: {
    originalDate: Date,
    originalStartTime: String,
    reason: String,
    rescheduledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rescheduledAt: Date
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringPattern: {
    frequency: {
      type: String,
      enum: ['weekly', 'biweekly', 'monthly']
    },
    endDate: Date,
    parentAppointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment'
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for formatted date
appointmentSchema.virtual('formattedDate').get(function() {
  return this.date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Virtual for formatted time range
appointmentSchema.virtual('timeRange').get(function() {
  return `${this.startTime} - ${this.endTime}`;
});

// Virtual for appointment datetime
appointmentSchema.virtual('datetime').get(function() {
  const [hours, minutes] = this.startTime.split(':');
  const datetime = new Date(this.date);
  datetime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  return datetime;
});

// Virtual for end datetime
appointmentSchema.virtual('endDatetime').get(function() {
  const [hours, minutes] = this.endTime.split(':');
  const datetime = new Date(this.date);
  datetime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  return datetime;
});

// Indexes
appointmentSchema.index({ customer: 1, date: 1 });
appointmentSchema.index({ staff: 1, date: 1 });
appointmentSchema.index({ service: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ date: 1, startTime: 1 });
appointmentSchema.index({ 'payment.status': 1 });

// Pre-save middleware
appointmentSchema.pre('save', function(next) {
  // Validate that end time is after start time
  const startMinutes = this.startTime.split(':').reduce((acc, time) => (60 * acc) + +time);
  const endMinutes = this.endTime.split(':').reduce((acc, time) => (60 * acc) + +time);
  
  if (endMinutes <= startMinutes) {
    return next(new Error('End time must be after start time'));
  }
  
  // Calculate duration if not provided
  if (!this.duration) {
    this.duration = endMinutes - startMinutes;
  }
  
  next();
});

// Method to check if appointment can be cancelled
appointmentSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const appointmentTime = this.datetime;
  const hoursUntilAppointment = (appointmentTime - now) / (1000 * 60 * 60);
  
  return hoursUntilAppointment >= 24 && ['pending', 'confirmed'].includes(this.status);
};

// Method to check if appointment can be rescheduled
appointmentSchema.methods.canBeRescheduled = function() {
  const now = new Date();
  const appointmentTime = this.datetime;
  const hoursUntilAppointment = (appointmentTime - now) / (1000 * 60 * 60);
  
  return hoursUntilAppointment >= 24 && ['pending', 'confirmed'].includes(this.status);
};

// Method to calculate refund amount
appointmentSchema.methods.calculateRefund = function() {
  const now = new Date();
  const appointmentTime = this.datetime;
  const hoursUntilAppointment = (appointmentTime - now) / (1000 * 60 * 60);
  
  if (hoursUntilAppointment >= 48) {
    return this.payment.paidAmount; // Full refund
  } else if (hoursUntilAppointment >= 24) {
    return this.payment.paidAmount * 0.5; // 50% refund
  } else {
    return 0; // No refund
  }
};

// Static method to find conflicts
appointmentSchema.statics.findConflicts = function(staffId, date, startTime, endTime, excludeId = null) {
  const query = {
    staff: staffId,
    date: date,
    status: { $in: ['pending', 'confirmed', 'in-progress'] },
    $or: [
      {
        startTime: { $lt: endTime },
        endTime: { $gt: startTime }
      }
    ]
  };
  
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  
  return this.find(query);
};

module.exports = mongoose.model('Appointment', appointmentSchema);