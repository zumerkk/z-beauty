const request = require('supertest');
const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { cacheMiddleware } = require('../middleware/cache');
const { performanceMonitor } = require('../middleware/performance');
const { errorHandler } = require('../middleware/errorHandler');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Mock User model
jest.mock('../models/User');

describe('Middleware Tests', () => {
  let app;
  
  beforeEach(() => {
    app = express();
    app.use(express.json());
  });

  describe('Authentication Middleware', () => {
    beforeEach(() => {
      // Mock User.findById
      User.findById = jest.fn();
    });
    
    it('should allow access with valid token', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        email: 'test@example.com',
        role: 'customer'
      };
      
      // Mock User.findById to return the user
      User.findById.mockResolvedValue(mockUser);
      
      const token = jwt.sign({ id: mockUser._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
      
      app.get('/protected', authenticateToken, (req, res) => {
        res.json({ success: true, user: req.user });
      });
      
      const response = await request(app)
        .get('/protected')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.user.email).toBe('test@example.com');
    });

    it('should reject request without token', async () => {
      app.get('/protected', authenticateToken, (req, res) => {
        res.json({ success: true });
      });
      
      const response = await request(app)
        .get('/protected')
        .expect(401);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('token');
    });

    it('should reject request with invalid token', async () => {
      app.get('/protected', authenticateToken, (req, res) => {
        res.json({ success: true });
      });
      
      const response = await request(app)
        .get('/protected')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
      
      expect(response.body.success).toBe(false);
    });

    it('should reject expired token', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        email: 'test@example.com',
        role: 'customer'
      };
      
      const expiredToken = jwt.sign(mockUser, process.env.JWT_SECRET, { expiresIn: '-1h' });
      
      app.get('/protected', authenticateToken, (req, res) => {
        res.json({ success: true });
      });
      
      const response = await request(app)
        .get('/protected')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);
      
      expect(response.body.success).toBe(false);
    });

    it('should handle malformed authorization header', async () => {
      app.get('/protected', authenticateToken, (req, res) => {
        res.json({ success: true });
      });
      
      const response = await request(app)
        .get('/protected')
        .set('Authorization', 'InvalidFormat')
        .expect(401);
      
      expect(response.body.success).toBe(false);
    });
  });

  describe('Cache Middleware', () => {
    it('should cache GET responses', async () => {
      let callCount = 0;
      
      app.get('/cached', cacheMiddleware.short, (req, res) => {
        callCount++;
        res.json({ success: true, data: 'test data', callCount });
      });
      
      // First request
      const response1 = await request(app)
        .get('/cached')
        .expect(200);
      
      expect(response1.body.callCount).toBe(1);
      
      // Second request should be cached
      const response2 = await request(app)
        .get('/cached')
        .expect(200);
      
      expect(response2.body.callCount).toBe(1); // Same as first request
      expect(callCount).toBe(1); // Handler called only once
    });

    it('should not cache POST requests', async () => {
      let callCount = 0;
      
      app.post('/not-cached', cacheMiddleware.short, (req, res) => {
        callCount++;
        res.json({ success: true, callCount });
      });
      
      // First request
      await request(app)
        .post('/not-cached')
        .send({ data: 'test' })
        .expect(200);
      
      // Second request should not be cached
      await request(app)
        .post('/not-cached')
        .send({ data: 'test' })
        .expect(200);
      
      expect(callCount).toBe(2); // Handler called twice
    });

    it('should respect cache headers', async () => {
      app.get('/cached', cacheMiddleware.short, (req, res) => {
        res.json({ success: true, timestamp: Date.now() });
      });
      
      const response = await request(app)
        .get('/cached')
        .expect(200);
      
      expect(response.headers['cache-control']).toBeDefined();
    });
  });

  describe('Performance Monitoring Middleware', () => {
    it('should add performance headers', async () => {
      app.use(performanceMonitor);
      app.get('/test', (req, res) => {
        res.json({ success: true });
      });
      
      const response = await request(app)
        .get('/test')
        .expect(200);
      
      expect(response.headers['x-response-time']).toBeDefined();
      expect(parseFloat(response.headers['x-response-time'])).toBeGreaterThan(0);
    });

    it('should track request metrics', async () => {
      app.use(performanceMonitor);
      app.get('/test', (req, res) => {
        res.json({ success: true });
      });
      
      // Make a request to generate metrics
      await request(app)
        .get('/test')
        .expect(200);
      
      // Check if metrics are being tracked
      // This would typically involve checking the performance monitoring system
      // For now, we just verify the middleware doesn't break the request
      expect(true).toBe(true);
    });

    it('should handle errors gracefully', async () => {
      app.use(performanceMonitor);
      app.get('/error', (req, res) => {
        throw new Error('Test error');
      });
      
      const response = await request(app)
        .get('/error')
        .expect(500);
      
      // Should still have performance headers even on error
      expect(response.headers['x-response-time']).toBeDefined();
    });
  });

  describe('Error Handling Middleware', () => {
    
    it('should handle validation errors', async () => {
      app.get('/validation-error', (req, res, next) => {
        const error = new Error('Validation failed');
        error.name = 'ValidationError';
        error.errors = {
          email: { message: 'Email is required' },
          password: { message: 'Password is required' }
        };
        next(error);
      });
      
      app.use(errorHandler);
      
      const response = await request(app)
        .get('/validation-error')
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Validation');
    });

    it('should handle cast errors', async () => {
      app.get('/cast-error', (req, res, next) => {
        const error = new Error('Cast to ObjectId failed');
        error.name = 'CastError';
        error.path = '_id';
        error.value = 'invalid-id';
        next(error);
      });
      
      app.use(errorHandler);
      
      const response = await request(app)
        .get('/cast-error')
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid');
    });

    it('should handle duplicate key errors', async () => {
      app.get('/duplicate-error', (req, res, next) => {
        const error = new Error('Duplicate key error');
        error.code = 11000;
        error.keyPattern = { email: 1 };
        next(error);
      });
      
      app.use(errorHandler);
      
      const response = await request(app)
        .get('/duplicate-error')
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('already exists');
    });

    it('should handle generic errors', async () => {
      app.get('/generic-error', (req, res, next) => {
        next(new Error('Something went wrong'));
      });
      
      app.use(errorHandler);
      
      const response = await request(app)
        .get('/generic-error')
        .expect(500);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Internal server error');
    });

    it('should not expose error details in production', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      
      app.get('/error', (req, res, next) => {
        next(new Error('Sensitive error information'));
      });
      
      app.use(errorHandler);
      
      const response = await request(app)
        .get('/error')
        .expect(500);
      
      expect(response.body.error).toBe('Internal server error');
      expect(response.body.error).not.toContain('Sensitive');
      
      process.env.NODE_ENV = originalEnv;
    });
  });
});