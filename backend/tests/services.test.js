const request = require('supertest');
const app = require('../app');
const Service = require('../models/Service');
const User = require('../models/User');
const { testUtils } = require('./setup');

describe('Services Endpoints', () => {
  let authToken;
  let adminToken;
  
  beforeEach(async () => {
    // Create and login regular user
    const userData = testUtils.createTestUser();
    const userResponse = await request(app)
      .post('/api/auth/register')
      .send(userData);
    expect(userResponse.body.success).toBe(true);
    authToken = userResponse.body.data.token;
    
    // Create and login admin user
    const adminData = {
      ...testUtils.createTestUser(),
      email: 'admin@test.com',
      role: 'admin'
    };
    const adminResponse = await request(app)
      .post('/api/auth/register')
      .send(adminData);
    expect(adminResponse.body.success).toBe(true);
    adminToken = adminResponse.body.data.token;
  });
  
  describe('GET /api/services', () => {
    it('should get all services', async () => {
      // Create a test service
      const serviceData = testUtils.createTestService();
      await Service.create(serviceData);
      
      const response = await request(app)
        .get('/api/services')
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.services)).toBe(true);
      expect(response.body.data.services.length).toBeGreaterThanOrEqual(0);
    });
  });
  
  describe('POST /api/services', () => {
    it('should create service with admin token', async () => {
      const serviceData = testUtils.createTestService();
      
      const response = await request(app)
        .post('/api/services')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(serviceData)
        .expect(201);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.service.name).toBe(serviceData.name);
    });
    
    it('should not create service without admin token', async () => {
      const serviceData = testUtils.createTestService();
      
      const response = await request(app)
        .post('/api/services')
        .set('Authorization', `Bearer ${authToken}`)
        .send(serviceData)
        .expect(403);
      
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('GET /api/services/:id', () => {
    it('should get service by id', async () => {
      const serviceData = testUtils.createTestService();
      const service = await Service.create(serviceData);
      
      const response = await request(app)
        .get(`/api/services/${service._id}`)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.service._id).toBe(service._id.toString());
    });
    
    it('should return 404 for non-existent service', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      
      const response = await request(app)
        .get(`/api/services/${fakeId}`)
        .expect(404);
      
      expect(response.body.success).toBe(false);
    });
  });
});