const request = require('supertest');
const app = require('../app');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Service = require('../models/Service');
const { testUtils } = require('./setup');

describe('Appointments Endpoints', () => {
  let customerToken;
  let staffToken;
  let adminToken;
  let testService;
  let testStaff;
  let testCustomer;

  beforeEach(async () => {
    // Create test customer
    const customerData = testUtils.createTestUser();
    const customerResponse = await request(app)
      .post('/api/auth/register')
      .send(customerData);
    customerToken = customerResponse.body.data.token;
    testCustomer = customerResponse.body.data.user;
    // Fix ID mapping for tests
    testCustomer._id = testCustomer.id;

    // Create test staff
    const staffData = {
      ...testUtils.createTestUser(),
      email: 'staff@test.com',
      role: 'staff',
      specialties: ['Saç Bakımı', 'Makyaj', 'Cilt Bakımı'] // Add specialties to match service
    };
    const staffResponse = await request(app)
      .post('/api/auth/register')
      .send(staffData);
    staffToken = staffResponse.body.data.token;
    testStaff = staffResponse.body.data.user;
    // Fix ID mapping for tests
    testStaff._id = testStaff.id;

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

    // Create test service
    testService = await Service.create(testUtils.createTestService());
  });

  describe('POST /api/appointments', () => {
    it('should create appointment with valid data', async () => {
      const appointmentData = {
        service: testService._id,
        staff: testStaff._id,
        date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        startTime: '10:00',
        endTime: '11:00',
        duration: 60,
        price: 150,
        notes: 'Test appointment'
      };

      const response = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(appointmentData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.appointment.service).toBe(testService._id.toString());
      expect(response.body.data.appointment.status).toBe('pending');
    });

    it('should not create appointment without authentication', async () => {
      const appointmentData = {
        service: testService._id,
        staff: testStaff._id,
        date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        startTime: '10:00',
        endTime: '11:00',
        duration: 60,
        price: 150
      };

      const response = await request(app)
        .post('/api/appointments')
        .send(appointmentData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should not create appointment with past date', async () => {
      const appointmentData = {
        service: testService._id,
        staff: testStaff._id,
        date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        startTime: '10:00',
        endTime: '11:00',
        duration: 60,
        price: 150
      };

      const response = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(appointmentData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/appointments', () => {
    beforeEach(async () => {
      // Create test appointments
      await Appointment.create({
        customer: testCustomer._id,
        service: testService._id,
        staff: testStaff._id,
        date: new Date(Date.now() + 24 * 60 * 60 * 1000),
        startTime: '10:00',
        endTime: '11:00',
        duration: 60,
        price: 150,
        status: 'pending'
      });
    });

    it('should get user appointments', async () => {
      const response = await request(app)
        .get('/api/appointments')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.appointments)).toBe(true);
      expect(response.body.data.appointments.length).toBeGreaterThan(0);
    });

    it('should not get appointments without authentication', async () => {
      const response = await request(app)
        .get('/api/appointments')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/appointments/:id', () => {
    let testAppointment;

    beforeEach(async () => {
      testAppointment = await Appointment.create({
        customer: testCustomer._id,
        service: testService._id,
        staff: testStaff._id,
        date: new Date(Date.now() + 24 * 60 * 60 * 1000),
        startTime: '10:00',
        endTime: '11:00',
        duration: 60,
        price: 150,
        status: 'pending'
      });
    });

    it('should update appointment status by staff', async () => {
      const response = await request(app)
        .put(`/api/appointments/${testAppointment._id}`)
        .set('Authorization', `Bearer ${staffToken}`)
        .send({ status: 'confirmed' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.appointment.status).toBe('confirmed');
    });

    it('should not update appointment by unauthorized user', async () => {
      const unauthorizedUser = await User.create({
        ...testUtils.createTestUser(),
        email: 'unauthorized@test.com'
      });
      
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'unauthorized@test.com',
          password: 'password123'
        });
      
      const unauthorizedToken = loginResponse.body.data.token;

      const response = await request(app)
        .put(`/api/appointments/${testAppointment._id}`)
        .set('Authorization', `Bearer ${unauthorizedToken}`)
        .send({ status: 'confirmed' })
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/appointments/:id', () => {
    let testAppointment;

    beforeEach(async () => {
      testAppointment = await Appointment.create({
        customer: testCustomer._id,
        service: testService._id,
        staff: testStaff._id,
        date: new Date(Date.now() + 24 * 60 * 60 * 1000),
        startTime: '10:00',
        endTime: '11:00',
        duration: 60,
        price: 150,
        status: 'pending'
      });
    });

    it('should cancel appointment by customer', async () => {
      const response = await request(app)
        .delete(`/api/appointments/${testAppointment._id}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should not cancel appointment by unauthorized user', async () => {
      const unauthorizedUser = await User.create({
        ...testUtils.createTestUser(),
        email: 'unauthorized@test.com'
      });
      
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'unauthorized@test.com',
          password: 'password123'
        });
      
      const unauthorizedToken = loginResponse.body.data.token;

      const response = await request(app)
        .delete(`/api/appointments/${testAppointment._id}`)
        .set('Authorization', `Bearer ${unauthorizedToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });
});