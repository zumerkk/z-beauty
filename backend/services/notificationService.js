const moment = require('moment');
const emailService = require('./emailService');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// SMS service (using Twilio)
const twilio = require('twilio');
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN 
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

// Push notification service (using Firebase or similar)
// This would be implemented based on your push notification provider
const sendPushNotification = async (userId, title, body, data = {}) => {
  // Implementation would depend on your push notification service
  // For now, we'll just log it
  console.log(`Push notification to user ${userId}: ${title} - ${body}`);
};

// Notification types
const NOTIFICATION_TYPES = {
  APPOINTMENT_CONFIRMATION: 'appointment_confirmation',
  APPOINTMENT_REMINDER: 'appointment_reminder',
  APPOINTMENT_CANCELLATION: 'appointment_cancellation',
  APPOINTMENT_RESCHEDULED: 'appointment_rescheduled',
  APPOINTMENT_COMPLETED: 'appointment_completed',
  STAFF_ASSIGNMENT: 'staff_assignment',
  PAYMENT_CONFIRMATION: 'payment_confirmation',
  PAYMENT_FAILED: 'payment_failed',
  WELCOME: 'welcome',
  PASSWORD_RESET: 'password_reset',
  EMAIL_VERIFICATION: 'email_verification',
  PROMOTIONAL: 'promotional',
  SYSTEM_MAINTENANCE: 'system_maintenance'
};

// Notification service class
class NotificationService {
  constructor() {
    this.emailService = emailService;
  }

  // Send notification based on user preferences
  async sendNotification(userId, type, data, options = {}) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const notifications = [];

      // Check user preferences and send appropriate notifications
      if (user.preferences.notifications.email && !options.skipEmail) {
        notifications.push(this.sendEmailNotification(user, type, data));
      }

      if (user.preferences.notifications.sms && !options.skipSms && user.phone) {
        notifications.push(this.sendSmsNotification(user, type, data));
      }

      if (user.preferences.notifications.push && !options.skipPush) {
        notifications.push(this.sendPushNotification(user, type, data));
      }

      await Promise.allSettled(notifications);
      console.log(`Notifications sent to user ${userId} for type ${type}`);
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  }

  // Send email notification
  async sendEmailNotification(user, type, data) {
    try {
      switch (type) {
        case NOTIFICATION_TYPES.WELCOME:
          await this.emailService.sendWelcomeEmail(user);
          break;

        case NOTIFICATION_TYPES.EMAIL_VERIFICATION:
          await this.emailService.sendEmailVerification(user, data.verificationToken);
          break;

        case NOTIFICATION_TYPES.PASSWORD_RESET:
          await this.emailService.sendPasswordResetEmail(user, data.resetToken);
          break;

        case NOTIFICATION_TYPES.APPOINTMENT_CONFIRMATION:
          await this.emailService.sendAppointmentConfirmation(data.appointment);
          break;

        case NOTIFICATION_TYPES.APPOINTMENT_REMINDER:
          await this.emailService.sendAppointmentReminder(data.appointment, data.reminderType);
          break;

        case NOTIFICATION_TYPES.APPOINTMENT_CANCELLATION:
          await this.emailService.sendAppointmentCancellation(data.appointment, data.reason);
          break;

        case NOTIFICATION_TYPES.STAFF_ASSIGNMENT:
          await this.emailService.sendStaffNotification(user, data.appointment, 'new_appointment');
          break;

        default:
          console.log(`No email template for notification type: ${type}`);
      }
    } catch (error) {
      console.error('Error sending email notification:', error);
      throw error;
    }
  }

  // Send SMS notification
  async sendSmsNotification(user, type, data) {
    if (!twilioClient) {
      console.log('Twilio not configured, skipping SMS');
      return;
    }

    try {
      let message = '';

      switch (type) {
        case NOTIFICATION_TYPES.APPOINTMENT_CONFIRMATION:
          message = `Hi ${user.firstName}! Your appointment for ${data.appointment.service.name} on ${moment(data.appointment.date).format('MMM Do')} at ${data.appointment.startTime} has been confirmed. - Z-Beauty`;
          break;

        case NOTIFICATION_TYPES.APPOINTMENT_REMINDER:
          const timeText = data.reminderType === '24h' ? '24 hours' : data.reminderType === '1h' ? '1 hour' : '15 minutes';
          message = `Reminder: You have an appointment for ${data.appointment.service.name} in ${timeText} (${moment(data.appointment.date).format('MMM Do')} at ${data.appointment.startTime}). - Z-Beauty`;
          break;

        case NOTIFICATION_TYPES.APPOINTMENT_CANCELLATION:
          message = `Your appointment for ${data.appointment.service.name} on ${moment(data.appointment.date).format('MMM Do')} has been cancelled. ${data.reason ? `Reason: ${data.reason}` : ''} - Z-Beauty`;
          break;

        case NOTIFICATION_TYPES.APPOINTMENT_RESCHEDULED:
          message = `Your appointment has been rescheduled to ${moment(data.newDate).format('MMM Do')} at ${data.newTime}. - Z-Beauty`;
          break;

        case NOTIFICATION_TYPES.PAYMENT_CONFIRMATION:
          message = `Payment of $${data.amount} received for your appointment. Thank you! - Z-Beauty`;
          break;

        case NOTIFICATION_TYPES.PAYMENT_FAILED:
          message = `Payment failed for your appointment. Please update your payment method. - Z-Beauty`;
          break;

        default:
          console.log(`No SMS template for notification type: ${type}`);
          return;
      }

      if (message) {
        await twilioClient.messages.create({
          body: message,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: user.phone
        });
        console.log(`SMS sent to ${user.phone}`);
      }
    } catch (error) {
      console.error('Error sending SMS notification:', error);
      throw error;
    }
  }

  // Send push notification
  async sendPushNotification(user, type, data) {
    try {
      let title = '';
      let body = '';
      let notificationData = {};

      switch (type) {
        case NOTIFICATION_TYPES.APPOINTMENT_CONFIRMATION:
          title = 'Appointment Confirmed';
          body = `Your appointment for ${data.appointment.service.name} on ${moment(data.appointment.date).format('MMM Do')} is confirmed`;
          notificationData = { appointmentId: data.appointment._id, type: 'appointment' };
          break;

        case NOTIFICATION_TYPES.APPOINTMENT_REMINDER:
          const timeText = data.reminderType === '24h' ? '24 hours' : data.reminderType === '1h' ? '1 hour' : '15 minutes';
          title = 'Appointment Reminder';
          body = `Your appointment is in ${timeText}`;
          notificationData = { appointmentId: data.appointment._id, type: 'reminder' };
          break;

        case NOTIFICATION_TYPES.APPOINTMENT_CANCELLATION:
          title = 'Appointment Cancelled';
          body = `Your appointment for ${data.appointment.service.name} has been cancelled`;
          notificationData = { appointmentId: data.appointment._id, type: 'cancellation' };
          break;

        case NOTIFICATION_TYPES.STAFF_ASSIGNMENT:
          title = 'New Appointment';
          body = `You have a new appointment with ${data.appointment.customer.firstName} ${data.appointment.customer.lastName}`;
          notificationData = { appointmentId: data.appointment._id, type: 'staff_assignment' };
          break;

        case NOTIFICATION_TYPES.PAYMENT_CONFIRMATION:
          title = 'Payment Received';
          body = `Payment of $${data.amount} has been processed successfully`;
          notificationData = { type: 'payment', status: 'success' };
          break;

        case NOTIFICATION_TYPES.PAYMENT_FAILED:
          title = 'Payment Failed';
          body = 'Your payment could not be processed. Please try again.';
          notificationData = { type: 'payment', status: 'failed' };
          break;

        default:
          console.log(`No push notification template for type: ${type}`);
          return;
      }

      if (title && body) {
        await sendPushNotification(user._id, title, body, notificationData);
      }
    } catch (error) {
      console.error('Error sending push notification:', error);
      throw error;
    }
  }

  // Send bulk notifications
  async sendBulkNotification(userIds, type, data, options = {}) {
    try {
      const notifications = userIds.map(userId => 
        this.sendNotification(userId, type, data, options)
      );
      
      await Promise.allSettled(notifications);
      console.log(`Bulk notifications sent to ${userIds.length} users`);
    } catch (error) {
      console.error('Error sending bulk notifications:', error);
      throw error;
    }
  }

  // Send promotional notifications
  async sendPromotionalNotification(criteria, message, options = {}) {
    try {
      // Build user query based on criteria
      let userQuery = { isActive: true, role: 'customer' };
      
      if (criteria.ageRange) {
        const { min, max } = criteria.ageRange;
        const maxDate = moment().subtract(min, 'years').toDate();
        const minDate = moment().subtract(max, 'years').toDate();
        userQuery.dateOfBirth = { $gte: minDate, $lte: maxDate };
      }
      
      if (criteria.gender) {
        userQuery.gender = criteria.gender;
      }
      
      if (criteria.location) {
        userQuery['address.city'] = new RegExp(criteria.location, 'i');
      }

      // Only send to users who opted in for promotional notifications
      userQuery['preferences.notifications.promotional'] = true;

      const users = await User.find(userQuery).select('_id');
      const userIds = users.map(user => user._id);

      await this.sendBulkNotification(userIds, NOTIFICATION_TYPES.PROMOTIONAL, {
        message,
        ...options
      });

      console.log(`Promotional notification sent to ${userIds.length} users`);
      return userIds.length;
    } catch (error) {
      console.error('Error sending promotional notification:', error);
      throw error;
    }
  }

  // Schedule appointment reminders
  async scheduleAppointmentReminders(appointmentId) {
    try {
      const appointment = await Appointment.findById(appointmentId)
        .populate('customer', 'firstName lastName email phone preferences')
        .populate('staff', 'firstName lastName')
        .populate('service', 'name duration');

      if (!appointment) {
        throw new Error('Appointment not found');
      }

      const appointmentDateTime = moment(`${moment(appointment.date).format('YYYY-MM-DD')} ${appointment.startTime}`);
      const now = moment();

      // Schedule 24-hour reminder
      const reminder24h = appointmentDateTime.clone().subtract(24, 'hours');
      if (reminder24h.isAfter(now)) {
        setTimeout(async () => {
          await this.sendNotification(
            appointment.customer._id,
            NOTIFICATION_TYPES.APPOINTMENT_REMINDER,
            { appointment, reminderType: '24h' }
          );
        }, reminder24h.diff(now));
      }

      // Schedule 1-hour reminder
      const reminder1h = appointmentDateTime.clone().subtract(1, 'hour');
      if (reminder1h.isAfter(now)) {
        setTimeout(async () => {
          await this.sendNotification(
            appointment.customer._id,
            NOTIFICATION_TYPES.APPOINTMENT_REMINDER,
            { appointment, reminderType: '1h' }
          );
        }, reminder1h.diff(now));
      }

      // Schedule 15-minute reminder
      const reminder15min = appointmentDateTime.clone().subtract(15, 'minutes');
      if (reminder15min.isAfter(now)) {
        setTimeout(async () => {
          await this.sendNotification(
            appointment.customer._id,
            NOTIFICATION_TYPES.APPOINTMENT_REMINDER,
            { appointment, reminderType: '15min' }
          );
        }, reminder15min.diff(now));
      }

      console.log(`Reminders scheduled for appointment ${appointmentId}`);
    } catch (error) {
      console.error('Error scheduling appointment reminders:', error);
      throw error;
    }
  }

  // Send appointment status update notifications
  async sendAppointmentStatusUpdate(appointmentId, oldStatus, newStatus, updatedBy) {
    try {
      const appointment = await Appointment.findById(appointmentId)
        .populate('customer', 'firstName lastName email phone preferences')
        .populate('staff', 'firstName lastName email phone preferences')
        .populate('service', 'name');

      if (!appointment) {
        throw new Error('Appointment not found');
      }

      const data = { appointment, oldStatus, newStatus, updatedBy };

      // Notify customer
      if (newStatus === 'confirmed') {
        await this.sendNotification(
          appointment.customer._id,
          NOTIFICATION_TYPES.APPOINTMENT_CONFIRMATION,
          data
        );
      } else if (newStatus === 'cancelled') {
        await this.sendNotification(
          appointment.customer._id,
          NOTIFICATION_TYPES.APPOINTMENT_CANCELLATION,
          data
        );
      } else if (newStatus === 'completed') {
        await this.sendNotification(
          appointment.customer._id,
          NOTIFICATION_TYPES.APPOINTMENT_COMPLETED,
          data
        );
      }

      // Notify staff if status changed by customer or admin
      if (updatedBy.role !== 'staff') {
        await this.sendNotification(
          appointment.staff._id,
          NOTIFICATION_TYPES.STAFF_ASSIGNMENT,
          data
        );
      }

      console.log(`Status update notifications sent for appointment ${appointmentId}`);
    } catch (error) {
      console.error('Error sending appointment status update notifications:', error);
      throw error;
    }
  }

  // Send payment notifications
  async sendPaymentNotification(userId, type, paymentData) {
    try {
      const data = {
        amount: paymentData.amount,
        currency: paymentData.currency || 'USD',
        transactionId: paymentData.transactionId,
        appointmentId: paymentData.appointmentId
      };

      await this.sendNotification(userId, type, data);
      console.log(`Payment notification sent to user ${userId}`);
    } catch (error) {
      console.error('Error sending payment notification:', error);
      throw error;
    }
  }

  // Test notification system
  async testNotificationSystem(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const testData = {
        message: 'This is a test notification from Z-Beauty system.',
        timestamp: new Date()
      };

      await this.sendNotification(userId, 'test', testData);
      console.log(`Test notification sent to user ${userId}`);
      return true;
    } catch (error) {
      console.error('Error testing notification system:', error);
      return false;
    }
  }
}

// Create singleton instance
const notificationService = new NotificationService();

module.exports = {
  notificationService,
  NOTIFICATION_TYPES
};