const Iyzipay = require('iyzipay');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { notificationService, NOTIFICATION_TYPES } = require('./notificationService');

// Payment status constants
const PAYMENT_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
  PARTIALLY_REFUNDED: 'partially_refunded'
};

// Payment methods
const PAYMENT_METHODS = {
  CARD: 'card',
  BANK_TRANSFER: 'bank_transfer',
  CASH: 'cash',
  DIGITAL_WALLET: 'digital_wallet'
};

class PaymentService {
  constructor() {
    // Skip Iyzico initialization in test environment
    if (process.env.NODE_ENV !== 'test') {
      this.iyzipay = new Iyzipay({
        apiKey: process.env.IYZICO_API_KEY,
        secretKey: process.env.IYZICO_SECRET_KEY,
        uri: process.env.IYZICO_BASE_URL
      });
    } else {
      // Mock Iyzico for tests
      this.iyzipay = {
        payment: {
          create: () => Promise.resolve({ status: 'success', paymentId: 'test-payment-id' })
        },
        refund: {
          create: () => Promise.resolve({ status: 'success', refundId: 'test-refund-id' })
        }
      };
    }
  }

  // Create payment for appointment using Iyzico
  async createPayment(appointmentId, cardDetails, options = {}) {
    try {
      const appointment = await Appointment.findById(appointmentId)
        .populate('customer', 'firstName lastName email phone')
        .populate('service', 'name price');

      if (!appointment) {
        throw new Error('Appointment not found');
      }

      if (appointment.payment.status === PAYMENT_STATUS.SUCCEEDED) {
        throw new Error('Payment already completed for this appointment');
      }

      // Calculate total amount
      const amount = appointment.totalPrice.toFixed(2);

      // Prepare payment request
      const paymentRequest = {
        locale: Iyzipay.LOCALE.TR,
        conversationId: appointmentId,
        price: amount,
        paidPrice: amount,
        currency: Iyzipay.CURRENCY.TRY,
        installment: '1',
        basketId: appointmentId,
        paymentChannel: Iyzipay.PAYMENT_CHANNEL.WEB,
        paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,
        paymentCard: {
          cardHolderName: cardDetails.cardHolderName,
          cardNumber: cardDetails.cardNumber,
          expireMonth: cardDetails.expireMonth,
          expireYear: cardDetails.expireYear,
          cvc: cardDetails.cvc,
          registerCard: '0'
        },
        buyer: {
          id: appointment.customer._id.toString(),
          name: appointment.customer.firstName,
          surname: appointment.customer.lastName,
          gsmNumber: appointment.customer.phone || '+905555555555',
          email: appointment.customer.email,
          identityNumber: '74300864791',
          lastLoginDate: new Date().toISOString().split('T')[0] + ' 12:00:00',
          registrationDate: new Date().toISOString().split('T')[0] + ' 12:00:00',
          registrationAddress: 'Nidakule Göztepe, Merdivenköy Mah. Bora Sok. No:1',
          ip: options.ip || '85.34.78.112',
          city: 'Istanbul',
          country: 'Turkey',
          zipCode: '34732'
        },
        shippingAddress: {
          contactName: `${appointment.customer.firstName} ${appointment.customer.lastName}`,
          city: 'Istanbul',
          country: 'Turkey',
          address: 'Nidakule Göztepe, Merdivenköy Mah. Bora Sok. No:1',
          zipCode: '34732'
        },
        billingAddress: {
          contactName: `${appointment.customer.firstName} ${appointment.customer.lastName}`,
          city: 'Istanbul',
          country: 'Turkey',
          address: 'Nidakule Göztepe, Merdivenköy Mah. Bora Sok. No:1',
          zipCode: '34732'
        },
        basketItems: [{
          id: appointment.service._id.toString(),
          name: appointment.service.name,
          category1: 'Beauty Services',
          itemType: Iyzipay.BASKET_ITEM_TYPE.VIRTUAL,
          price: amount
        }]
      };

      return new Promise((resolve, reject) => {
        this.iyzipay.payment.create(paymentRequest, async (err, result) => {
          if (err) {
            reject(err);
          } else {
            // Update appointment with payment details
            await Appointment.findByIdAndUpdate(appointmentId, {
              'payment.iyzipayPaymentId': result.paymentId,
              'payment.status': result.status === 'success' ? PAYMENT_STATUS.SUCCEEDED : PAYMENT_STATUS.FAILED,
              'payment.amount': parseFloat(amount),
              'payment.currency': 'TRY',
              'payment.method': PAYMENT_METHODS.CARD
            });

            if (result.status === 'success') {
              // Send success notification
              await notificationService.sendNotification(
                appointment.customer._id,
                NOTIFICATION_TYPES.PAYMENT_SUCCESS,
                {
                  appointmentId,
                  amount,
                  serviceName: appointment.service.name
                }
              );
            }

            resolve(result);
          }
        });
      });
    } catch (error) {
      console.error('Error creating payment:', error);
      throw error;
    }
  }

  // Process cash payment
  async processCashPayment(appointmentId, amount, receivedBy) {
    try {
      const appointment = await Appointment.findById(appointmentId)
        .populate('customer', 'firstName lastName email')
        .populate('service', 'name');

      if (!appointment) {
        throw new Error('Appointment not found');
      }

      // Update appointment with cash payment
      await Appointment.findByIdAndUpdate(appointmentId, {
        'payment.status': PAYMENT_STATUS.SUCCEEDED,
        'payment.amount': amount,
        'payment.currency': 'TRY',
        'payment.method': PAYMENT_METHODS.CASH,
        'payment.receivedBy': receivedBy,
        'payment.paidAt': new Date()
      });

      // Send notification
      await notificationService.sendNotification(
        appointment.customer._id,
        NOTIFICATION_TYPES.PAYMENT_SUCCESS,
        {
          appointmentId,
          amount,
          serviceName: appointment.service.name,
          method: 'cash'
        }
      );

      return {
        success: true,
        message: 'Cash payment processed successfully'
      };
    } catch (error) {
      console.error('Error processing cash payment:', error);
      throw error;
    }
  }

  // Create refund using Iyzico
  async createRefund(appointmentId, amount = null, reason = '') {
    try {
      const appointment = await Appointment.findById(appointmentId)
        .populate('customer', 'firstName lastName email');

      if (!appointment) {
        throw new Error('Appointment not found');
      }

      if (appointment.payment.status !== PAYMENT_STATUS.SUCCEEDED) {
        throw new Error('Cannot refund unpaid appointment');
      }

      const refundAmount = amount || appointment.payment.amount;
      
      if (appointment.payment.method === PAYMENT_METHODS.CASH) {
        // Handle cash refund
        await Appointment.findByIdAndUpdate(appointmentId, {
          'payment.status': PAYMENT_STATUS.REFUNDED,
          'payment.refundAmount': refundAmount,
          'payment.refundReason': reason,
          'payment.refundedAt': new Date()
        });

        return {
          success: true,
          message: 'Cash refund recorded successfully',
          refundAmount
        };
      }

      // Handle card refund via Iyzico
      const refundRequest = {
        locale: Iyzipay.LOCALE.TR,
        conversationId: appointmentId,
        paymentTransactionId: appointment.payment.iyzipayPaymentId,
        price: refundAmount.toFixed(2),
        ip: '85.34.78.112',
        reason: reason || 'Customer request'
      };

      return new Promise((resolve, reject) => {
        this.iyzipay.refund.create(refundRequest, async (err, result) => {
          if (err) {
            reject(err);
          } else {
            // Update appointment with refund details
            await Appointment.findByIdAndUpdate(appointmentId, {
              'payment.status': result.status === 'success' ? PAYMENT_STATUS.REFUNDED : PAYMENT_STATUS.FAILED,
              'payment.refundAmount': refundAmount,
              'payment.refundReason': reason,
              'payment.refundedAt': new Date(),
              'payment.iyzipayRefundId': result.paymentId
            });

            if (result.status === 'success') {
              // Send refund notification
              await notificationService.sendNotification(
                appointment.customer._id,
                NOTIFICATION_TYPES.REFUND_PROCESSED,
                {
                  appointmentId,
                  refundAmount,
                  reason
                }
              );
            }

            resolve(result);
          }
        });
      });
    } catch (error) {
      console.error('Error creating refund:', error);
      throw error;
    }
  }

  // Calculate refund amount based on cancellation policy
  calculateRefundAmount(appointment, cancellationDate = new Date()) {
    const appointmentDate = new Date(appointment.date);
    const hoursUntilAppointment = (appointmentDate - cancellationDate) / (1000 * 60 * 60);
    const originalAmount = appointment.payment.amount;

    // Refund policy:
    // - 24+ hours: Full refund
    // - 12-24 hours: 50% refund
    // - Less than 12 hours: No refund
    if (hoursUntilAppointment >= 24) {
      return originalAmount;
    } else if (hoursUntilAppointment >= 12) {
      return originalAmount * 0.5;
    } else {
      return 0;
    }
  }

  // Get payment analytics
  async getPaymentAnalytics(startDate, endDate) {
    try {
      const matchStage = {
        'payment.paidAt': {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        },
        'payment.status': PAYMENT_STATUS.SUCCEEDED
      };

      const analytics = await Appointment.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$payment.amount' },
            totalTransactions: { $sum: 1 },
            averageTransactionValue: { $avg: '$payment.amount' },
            paymentMethods: {
              $push: '$payment.method'
            }
          }
        },
        {
          $project: {
            _id: 0,
            totalRevenue: { $round: ['$totalRevenue', 2] },
            totalTransactions: 1,
            averageTransactionValue: { $round: ['$averageTransactionValue', 2] },
            paymentMethodBreakdown: {
              $reduce: {
                input: '$paymentMethods',
                initialValue: {},
                in: {
                  $mergeObjects: [
                    '$$value',
                    {
                      $arrayToObject: [[
                        {
                          k: '$$this',
                          v: {
                            $add: [
                              { $ifNull: [{ $getField: { field: '$$this', input: '$$value' } }, 0] },
                              1
                            ]
                          }
                        }
                      ]]
                    }
                  ]
                }
              }
            }
          }
        }
      ]);

      return analytics[0] || {
        totalRevenue: 0,
        totalTransactions: 0,
        averageTransactionValue: 0,
        paymentMethodBreakdown: {}
      };
    } catch (error) {
      console.error('Error getting payment analytics:', error);
      throw error;
    }
  }

  // Handle Iyzico webhook events
  async handleWebhookEvent(event) {
    try {
      console.log('Received Iyzico webhook:', event.type);
      
      switch (event.type) {
        case 'payment.succeeded':
          await this.handlePaymentSucceeded(event.data);
          break;
        case 'payment.failed':
          await this.handlePaymentFailed(event.data);
          break;
        case 'refund.succeeded':
          await this.handleRefundSucceeded(event.data);
          break;
        default:
          console.log('Unhandled webhook event type:', event.type);
      }
    } catch (error) {
      console.error('Error handling webhook event:', error);
      throw error;
    }
  }

  async handlePaymentSucceeded(paymentData) {
    const appointment = await Appointment.findOne({
      'payment.iyzipayPaymentId': paymentData.paymentId
    });

    if (appointment) {
      await Appointment.findByIdAndUpdate(appointment._id, {
        'payment.status': PAYMENT_STATUS.SUCCEEDED,
        'payment.paidAt': new Date()
      });
    }
  }

  async handlePaymentFailed(paymentData) {
    const appointment = await Appointment.findOne({
      'payment.iyzipayPaymentId': paymentData.paymentId
    });

    if (appointment) {
      await Appointment.findByIdAndUpdate(appointment._id, {
        'payment.status': PAYMENT_STATUS.FAILED
      });
    }
  }

  async handleRefundSucceeded(refundData) {
    const appointment = await Appointment.findOne({
      'payment.iyzipayRefundId': refundData.paymentId
    });

    if (appointment) {
      await Appointment.findByIdAndUpdate(appointment._id, {
        'payment.status': PAYMENT_STATUS.REFUNDED,
        'payment.refundedAt': new Date()
      });
    }
  }
}

const paymentService = new PaymentService();

module.exports = {
  paymentService,
  PAYMENT_STATUS,
  PAYMENT_METHODS
};