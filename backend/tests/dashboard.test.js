const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const { testUtils } = require('./setup');

describe('Dashboard Endpoints', () => {
  let adminToken;
  let staffToken;
  let customerToken;
  let testService;
  let testStaff;
  let testCustomer;

  beforeEach(async () => {
    // Create test admin
    const adminData = {
      ...testUtils.createTestUser(),
      email: 'admin@test.com',
      role: 'admin'
    };
    const adminResponse = await request(app)
      .post('/api/auth/register')
      .send(adminData);
    adminToken = adminResponse.body.data.token;

    // Create test staff
    const staffData = {
      ...testUtils.createTestUser(),
      email: 'staff@test.com',
      role: 'staff'
    };
    const staffResponse = await request(app)
      .post('/api/auth/register')
      .send(staffData);
    staffToken = staffResponse.body.data.token;
    testStaff = staffResponse.body.data.user;

    // Create test customer
    const customerData = testUtils.createTestUser();
    const customerResponse = await request(app)
      .post('/api/auth/register')
      .send(customerData);
    customerToken = customerResponse.body.data.token;
    testCustomer = customerResponse.body.data.user;

    // Create test service
    testService = await Service.create(testUtils.createTestService());

    // Create test appointments for dashboard data
    await Appointment.create({
      customer: testCustomer._id,
      service: testService._id,
      staff: testStaff._id,
      date: new Date(),
      startTime: '10:00',
      endTime: '11:00',
      duration: 60,
      price: 150,
      status: 'confirmed'
    });

    await Appointment.create({
      customer: testCustomer._id,
      service: testService._id,
      staff: testStaff._id,
      date: new Date(Date.now() + 24 * 60 * 60 * 1000),
      startTime: '14:00',
      endTime: '15:00',
      duration: 60,
      price: 150,
      status: 'pending'
    });
  });

  describe('GET /api/dashboard/stats', () => {
    it('should get dashboard stats for admin', async () => {
      const response = await request(app)
        .get('/api/dashboard/stats')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalAppointments');
      expect(response.body.data).toHaveProperty('totalCustomers');
      expect(response.body.data).toHaveProperty('totalRevenue');
      expect(response.body.data).toHaveProperty('totalServices');
      expect(typeof response.body.data.totalAppointments).toBe('number');
    });

    it('should get dashboard stats for staff', async () => {
      const response = await request(app)
        .get('/api/dashboard/stats')
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalAppointments');
    });

    it('should not get dashboard stats without authentication', async () => {
      const response = await request(app)
        .get('/api/dashboard/stats')
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should not allow customer to access dashboard stats', async () => {
      const response = await request(app)
        .get('/api/dashboard/stats')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/dashboard/recent-appointments', () => {
    it('should get recent appointments for admin', async () => {
      const response = await request(app)
        .get('/api/dashboard/recent-appointments')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.appointments)).toBe(true);
    });

    it('should get recent appointments for staff', async () => {
      const response = await request(app)
        .get('/api/dashboard/recent-appointments')
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.appointments)).toBe(true);
    });

    it('should not get recent appointments without authentication', async () => {
      const response = await request(app)
        .get('/api/dashboard/recent-appointments')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/dashboard/revenue-chart', () => {
    it('should get revenue chart data for admin', async () => {
      const response = await request(app)
        .get('/api/dashboard/revenue-chart')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.chartData)).toBe(true);
    });

    it('should not allow staff to access revenue chart', async () => {
      const response = await request(app)
        .get('/api/dashboard/revenue-chart')
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('should not get revenue chart without authentication', async () => {
      const response = await request(app)
        .get('/api/dashboard/revenue-chart')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/dashboard/popular-services', () => {
    it('should get popular services for admin', async () => {
      const response = await request(app)
        .get('/api/dashboard/popular-services')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.services)).toBe(true);
    });

    it('should get popular services for staff', async () => {
      const response = await request(app)
        .get('/api/dashboard/popular-services')
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.services)).toBe(true);
    });

    it('should not get popular services without authentication', async () => {
      const response = await request(app)
        .get('/api/dashboard/popular-services')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});