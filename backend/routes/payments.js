const express = require('express');
const router = express.Router();
const { paymentService, PAYMENT_STATUS, PAYMENT_METHODS } = require('../services/paymentService');
const { authenticateToken } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// Create payment intent for appointment
router.post('/create-payment-intent',
  authenticateToken,
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { appointmentId, cardDetails } = req.body;
      
      if (!appointmentId || !cardDetails) {
        return res.status(400).json({
          success: false,
          message: 'Appointment ID and card details are required'
        });
      }

      const options = {
        ip: req.ip || req.connection.remoteAddress
      };

      const paymentResult = await paymentService.createPayment(appointmentId, cardDetails, options);

      res.json({
        success: true,
        message: 'Payment processed successfully',
        data: paymentResult
      });
    } catch (error) {
      console.error('Payment creation error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Payment processing failed'
      });
    }
  }
);

// Process cash payment
router.post('/cash-payment',
  authenticateToken,
  async (req, res) => {
    try {
      const { appointmentId, amount, receivedBy } = req.body;
      
      if (!appointmentId || !amount || !receivedBy) {
        return res.status(400).json({
          success: false,
          message: 'Appointment ID, amount and receivedBy are required'
        });
      }

      const result = await paymentService.processCashPayment(appointmentId, amount, receivedBy);

      res.json({
        success: true,
        message: 'Cash payment processed successfully',
        data: result
      });
    } catch (error) {
      console.error('Cash payment error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Cash payment processing failed'
      });
    }
  }
);

// Create refund
router.post('/refund',
  authenticateToken,
  async (req, res) => {
    try {
      const { appointmentId, amount, reason } = req.body;
      
      if (!appointmentId) {
        return res.status(400).json({
          success: false,
          message: 'Appointment ID is required'
        });
      }

      const result = await paymentService.createRefund(appointmentId, amount, reason);

      res.json({
        success: true,
        message: 'Refund processed successfully',
        data: result
      });
    } catch (error) {
      console.error('Refund error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Refund processing failed'
      });
    }
  }
);

// Get payment analytics (admin only)
router.get('/analytics',
  authenticateToken,
  async (req, res) => {
    try {
      // Check if user is admin
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin role required.'
        });
      }

      const { startDate, endDate } = req.query;
      const analytics = await paymentService.getPaymentAnalytics(
        startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate ? new Date(endDate) : new Date()
      );

      res.json({
        success: true,
        message: 'Payment analytics retrieved successfully',
        data: analytics
      });
    } catch (error) {
      console.error('Payment analytics error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to retrieve payment analytics'
      });
    }
  }
);

// Webhook endpoint for payment status updates
router.post('/webhook', async (req, res) => {
  try {
    const { status, paymentId, conversationId } = req.body;
    
    // Process webhook data
    console.log('Payment webhook received:', { status, paymentId, conversationId });
    
    res.json({
      success: true,
      message: 'Webhook processed successfully'
    });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Webhook processing failed',
      error: error.message
    });
  }
});

// Get payment status constants
router.get('/status', (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        PAYMENT_STATUS,
        PAYMENT_METHODS
      }
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get payment status',
      error: error.message
    });
  }
});

module.exports = router;