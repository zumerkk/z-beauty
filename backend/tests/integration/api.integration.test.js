const request = require('supertest');
const app = require('../../app');
const User = require('../../models/User');
const Service = require('../../models/Service');
const Appointment = require('../../models/Appointment');
const { testUtils } = require('../setup');

describe('API Integration Tests', () => {
  let adminToken;
  let staffToken;
  let customerToken;
  let testService;
  let testStaff;
  let testCustomer;

  beforeAll(async () => {
    // Create test users
    const adminData = {
      ...testUtils.createTestUser(),
      email: 'admin@integration.test',
      role: 'admin'
    };
    const adminResponse = await request(app)
      .post('/api/auth/register')
      .send(adminData);
    adminToken = adminResponse.body.data.token;

    const staffData = {
      ...testUtils.createTestUser(),
      email: 'staff@integration.test',
      role: 'staff'
    };
    const staffResponse = await request(app)
      .post('/api/auth/register')
      .send(staffData);
    staffToken = staffResponse.body.data.token;
    testStaff = staffResponse.body.data.user;

    const customerData = {
      ...testUtils.createTestUser(),
      email: 'customer@integration.test'
    };
    const customerResponse = await request(app)
      .post('/api/auth/register')
      .send(customerData);
    customerToken = customerResponse.body.data.token;
    testCustomer = customerResponse.body.data.user;

    // Create test service
    const serviceData = testUtils.createTestService();
    const serviceResponse = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(serviceData);
    testService = serviceResponse.body.data.service;
  });

  describe('Complete User Journey Integration', () => {
    it('should complete full user registration and booking flow', async () => {
      // 1. Register new customer
      const newCustomerData = {
        firstName: 'Integration',
        lastName: 'Test',
        email: 'newcustomer@integration.test',
        password: 'Password123!',
        phone: '5551234567'
      };

      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(newCustomerData)
        .expect(201);

      expect(registerResponse.body.success).toBe(true);
      expect(registerResponse.body.data.token).toBeDefined();
      const newCustomerToken = registerResponse.body.data.token;
      const newCustomerId = registerResponse.body.data.user.id;

      // 2. Login with new credentials
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: newCustomerData.email,
          password: newCustomerData.password
        })
        .expect(200);

      expect(loginResponse.body.success).toBe(true);
      expect(loginResponse.body.data.token).toBeDefined();

      // 3. Get available services
      const servicesResponse = await request(app)
        .get('/api/services')
        .expect(200);

      expect(servicesResponse.body.success).toBe(true);
      expect(Array.isArray(servicesResponse.body.data.services)).toBe(true);
      expect(servicesResponse.body.data.services.length).toBeGreaterThan(0);

      // 4. Get available staff
      const staffResponse = await request(app)
        .get('/api/staff')
        .expect(200);

      expect(staffResponse.body.success).toBe(true);
      expect(Array.isArray(staffResponse.body.data.staff)).toBe(true);

      // 5. Create appointment
      const appointmentData = {
        service: testService._id,
        staff: testStaff.id,
        date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        startTime: '10:00',
        endTime: '11:00',
        duration: 60,
        price: 150,
        notes: 'Integration test appointment'
      };

      const appointmentResponse = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${newCustomerToken}`)
        .send(appointmentData)
        .expect(201);

      expect(appointmentResponse.body.success).toBe(true);
      expect(appointmentResponse.body.data.appointment).toBeDefined();
      const appointmentId = appointmentResponse.body.data.appointment._id;

      // 6. Get user appointments
      const userAppointmentsResponse = await request(app)
        .get('/api/appointments')
        .set('Authorization', `Bearer ${newCustomerToken}`)
        .expect(200);

      expect(userAppointmentsResponse.body.success).toBe(true);
      expect(userAppointmentsResponse.body.data.appointments.length).toBe(1);

      // 7. Update appointment status (staff)
      const statusUpdateResponse = await request(app)
        .put(`/api/appointments/${appointmentId}/status`)
        .set('Authorization', `Bearer ${staffToken}`)
        .send({ status: 'confirmed' })
        .expect(200);

      expect(statusUpdateResponse.body.success).toBe(true);
      expect(statusUpdateResponse.body.data.appointment.status).toBe('confirmed');

      // 8. Get updated appointment
      const updatedAppointmentResponse = await request(app)
        .get(`/api/appointments/${appointmentId}`)
        .set('Authorization', `Bearer ${newCustomerToken}`)
        .expect(200);

      expect(updatedAppointmentResponse.body.success).toBe(true);
      expect(updatedAppointmentResponse.body.data.appointment.status).toBe('confirmed');

      // 9. Update user profile
      const profileUpdateResponse = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${newCustomerToken}`)
        .send({
          firstName: 'Updated Integration',
          phone: '5559876543'
        })
        .expect(200);

      expect(profileUpdateResponse.body.success).toBe(true);
      expect(profileUpdateResponse.body.data.user.firstName).toBe('Updated Integration');

      // 10. Change password
      const passwordChangeResponse = await request(app)
        .post('/api/users/change-password')
        .set('Authorization', `Bearer ${newCustomerToken}`)
        .send({
          currentPassword: 'Password123!',
          newPassword: 'NewPassword123!'
        })
        .expect(200);

      expect(passwordChangeResponse.body.success).toBe(true);

      // 11. Login with new password
      const newLoginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: newCustomerData.email,
          password: 'NewPassword123!'
        })
        .expect(200);

      expect(newLoginResponse.body.success).toBe(true);

      // 12. Logout
      const logoutResponse = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${newCustomerToken}`)
        .expect(200);

      expect(logoutResponse.body.success).toBe(true);
    });
  });

  describe('Staff Management Integration', () => {
    it('should complete staff management workflow', async () => {
      // 1. Admin creates new staff member
      const newStaffData = {
        firstName: 'New',
        lastName: 'Staff',
        email: 'newstaff@integration.test',
        password: 'Password123!',
        phone: '5551234567',
        specialties: ['Saç Bakımı', 'Makyaj'],
        workingHours: {
          monday: { start: '09:00', end: '17:00', isWorking: true },
          tuesday: { start: '09:00', end: '17:00', isWorking: true },
          wednesday: { start: '09:00', end: '17:00', isWorking: true },
          thursday: { start: '09:00', end: '17:00', isWorking: true },
          friday: { start: '09:00', end: '17:00', isWorking: true },
          saturday: { start: '10:00', end: '16:00', isWorking: true },
          sunday: { start: '10:00', end: '16:00', isWorking: false }
        }
      };

      const createStaffResponse = await request(app)
        .post('/api/staff')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newStaffData)
        .expect(201);

      expect(createStaffResponse.body.success).toBe(true);
      const newStaffId = createStaffResponse.body.data.staff.id;

      // 2. Get staff member details
      const staffDetailsResponse = await request(app)
        .get(`/api/staff/${newStaffId}`)
        .expect(200);

      expect(staffDetailsResponse.body.success).toBe(true);
      expect(staffDetailsResponse.body.data.staff.email).toBe(newStaffData.email);

      // 3. Update staff member
      const updateStaffResponse = await request(app)
        .put(`/api/staff/${newStaffId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          specialties: ['Saç Bakımı', 'Cilt Bakımı', 'Makyaj'],
          bio: 'Updated bio for integration test'
        })
        .expect(200);

      expect(updateStaffResponse.body.success).toBe(true);
      expect(updateStaffResponse.body.data.staff.specialties).toContain('Cilt Bakımı');

      // 4. Get staff schedule
      const scheduleResponse = await request(app)
        .get(`/api/staff/${newStaffId}/schedule`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(scheduleResponse.body.success).toBe(true);
      expect(scheduleResponse.body.data.schedule).toBeDefined();

      // 5. Update staff schedule
      const scheduleUpdateResponse = await request(app)
        .post(`/api/staff/${newStaffId}/schedule`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          startTime: '08:00',
          endTime: '16:00',
          isAvailable: true,
          breaks: [{ start: '12:00', end: '13:00', type: 'lunch' }]
        })
        .expect(200);

      expect(scheduleUpdateResponse.body.success).toBe(true);

      // 6. Get staff performance
      const performanceResponse = await request(app)
        .get(`/api/staff/${newStaffId}/performance`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(performanceResponse.body.success).toBe(true);
      expect(performanceResponse.body.data.performance).toBeDefined();
    });
  });

  describe('Service Management Integration', () => {
    it('should complete service management workflow', async () => {
      // 1. Create new service
      const newServiceData = {
        name: 'Integration Test Service',
        description: 'Service created for integration testing',
        duration: 90,
        price: 200,
        category: 'Test Category',
        isActive: true
      };

      const createServiceResponse = await request(app)
        .post('/api/services')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newServiceData)
        .expect(201);

      expect(createServiceResponse.body.success).toBe(true);
      const newServiceId = createServiceResponse.body.data.service._id;

      // 2. Get service details
      const serviceDetailsResponse = await request(app)
        .get(`/api/services/${newServiceId}`)
        .expect(200);

      expect(serviceDetailsResponse.body.success).toBe(true);
      expect(serviceDetailsResponse.body.data.service.name).toBe(newServiceData.name);

      // 3. Update service
      const updateServiceResponse = await request(app)
        .put(`/api/services/${newServiceId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          price: 250,
          description: 'Updated description for integration test'
        })
        .expect(200);

      expect(updateServiceResponse.body.success).toBe(true);
      expect(updateServiceResponse.body.data.service.price).toBe(250);

      // 4. Get all services (public)
      const allServicesResponse = await request(app)
        .get('/api/services')
        .expect(200);

      expect(allServicesResponse.body.success).toBe(true);
      const services = allServicesResponse.body.data.services;
      expect(services.some(service => service._id === newServiceId)).toBe(true);

      // 5. Filter services by category
      const filteredServicesResponse = await request(app)
        .get('/api/services?category=Test Category')
        .expect(200);

      expect(filteredServicesResponse.body.success).toBe(true);
      expect(filteredServicesResponse.body.data.services.length).toBeGreaterThan(0);
    });
  });

  describe('Dashboard Integration', () => {
    it('should provide comprehensive dashboard data', async () => {
      // 1. Get dashboard stats (admin)
      const statsResponse = await request(app)
        .get('/api/dashboard/stats')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(statsResponse.body.success).toBe(true);
      expect(statsResponse.body.data.stats).toBeDefined();
      expect(typeof statsResponse.body.data.stats.totalCustomers).toBe('number');
      expect(typeof statsResponse.body.data.stats.totalAppointments).toBe('number');
      expect(typeof statsResponse.body.data.stats.totalRevenue).toBe('number');

      // 2. Get recent appointments
      const recentAppointmentsResponse = await request(app)
        .get('/api/dashboard/recent-appointments')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(recentAppointmentsResponse.body.success).toBe(true);
      expect(Array.isArray(recentAppointmentsResponse.body.data.appointments)).toBe(true);

      // 3. Get revenue chart data
      const revenueChartResponse = await request(app)
        .get('/api/dashboard/revenue-chart')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(revenueChartResponse.body.success).toBe(true);
      expect(revenueChartResponse.body.data.chartData).toBeDefined();

      // 4. Get popular services
      const popularServicesResponse = await request(app)
        .get('/api/dashboard/popular-services')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(popularServicesResponse.body.success).toBe(true);
      expect(Array.isArray(popularServicesResponse.body.data.services)).toBe(true);
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle various error scenarios gracefully', async () => {
      // 1. Invalid authentication
      const invalidAuthResponse = await request(app)
        .get('/api/dashboard/stats')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(invalidAuthResponse.body.success).toBe(false);

      // 2. Insufficient permissions
      const insufficientPermResponse = await request(app)
        .post('/api/staff')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(testUtils.createTestUser())
        .expect(403);

      expect(insufficientPermResponse.body.success).toBe(false);

      // 3. Resource not found
      const notFoundResponse = await request(app)
        .get('/api/services/507f1f77bcf86cd799439011')
        .expect(404);

      expect(notFoundResponse.body.success).toBe(false);

      // 4. Validation errors
      const validationErrorResponse = await request(app)
        .post('/api/auth/register')
        .send({
          firstName: 'A', // Too short
          email: 'invalid-email', // Invalid format
          password: '123' // Too short
        })
        .expect(400);

      expect(validationErrorResponse.body.success).toBe(false);
      expect(validationErrorResponse.body.errors).toBeDefined();

      // 5. Duplicate resource
      const duplicateResponse = await request(app)
        .post('/api/auth/register')
        .send({
          firstName: 'Test',
          lastName: 'User',
          email: 'customer@integration.test', // Already exists
          password: 'Password123!',
          phone: '5551234567'
        })
        .expect(400);

      expect(duplicateResponse.body.success).toBe(false);
    });
  });

  describe('Performance and Rate Limiting', () => {
    it('should handle concurrent requests properly', async () => {
      // Create multiple concurrent requests
      const promises = [];
      for (let i = 0; i < 10; i++) {
        promises.push(
          request(app)
            .get('/api/services')
            .expect(200)
        );
      }

      const responses = await Promise.all(promises);
      
      // All requests should succeed
      responses.forEach(response => {
        expect(response.body.success).toBe(true);
      });
    });

    it('should enforce rate limiting on sensitive endpoints', async () => {
      // Test rate limiting on login endpoint
      const loginData = {
        email: 'nonexistent@test.com',
        password: 'wrongpassword'
      };

      // Make multiple failed login attempts
      const promises = [];
      for (let i = 0; i < 6; i++) {
        promises.push(
          request(app)
            .post('/api/auth/login')
            .send(loginData)
        );
      }

      const responses = await Promise.all(promises);
      
      // Some requests should be rate limited
      const rateLimitedResponses = responses.filter(response => response.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });
  });
});