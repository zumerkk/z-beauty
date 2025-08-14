const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { testUtils } = require('./setup');

describe('Staff Endpoints', () => {
  let adminToken;
  let staffToken;
  let customerToken;
  let testStaff;
  let server;
  
  afterAll(async () => {
    // Close server to prevent open handles
    if (server && server.close) {
      await new Promise((resolve) => {
        server.close(resolve);
      });
    }
  });

  beforeEach(async () => {
    // Create admin user
    const adminData = {
      ...testUtils.createTestUser(),
      email: 'admin@test.com',
      role: 'admin'
    };
    const adminResponse = await request(app)
      .post('/api/auth/register')
      .send(adminData);
    adminToken = adminResponse.body.data.token;

    // Create staff user
    const staffData = {
      ...testUtils.createTestUser(),
      email: 'staff@test.com',
      role: 'staff',
      specialties: ['Saç Bakımı', 'Makyaj'],
      bio: 'Experienced hair stylist and makeup artist'
    };
    const staffResponse = await request(app)
      .post('/api/auth/register')
      .send(staffData);
    staffToken = staffResponse.body.data.token;
    testStaff = staffResponse.body.data.user;
    // Fix ID mapping for tests
    testStaff._id = testStaff.id;

    // Create customer user
    const customerData = testUtils.createTestUser();
    const customerResponse = await request(app)
      .post('/api/auth/register')
      .send(customerData);
    customerToken = customerResponse.body.data.token;
  });

  describe('GET /api/staff', () => {
    it('should get all staff members', async () => {
      const response = await request(app)
        .get('/api/staff')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.staff)).toBe(true);
      expect(response.body.data.staff.length).toBeGreaterThan(0);
      
      // Check if staff member is in the list
      const staffMember = response.body.data.staff.find(s => s._id === testStaff._id);
      expect(staffMember).toBeDefined();
      expect(staffMember.role).toBe('staff');
    });

    it('should filter staff by specialties', async () => {
      const response = await request(app)
        .get('/api/staff?specialty=' + encodeURIComponent('Saç Bakımı'))
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.staff)).toBe(true);
    });

    it('should get available staff for specific date and time', async () => {
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
      const dateStr = tomorrow.toISOString().split('T')[0];
      
      const response = await request(app)
        .get(`/api/staff/available?date=${dateStr}&time=10:00&duration=60`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.staff)).toBe(true);
    });
  });

  describe('GET /api/staff/:id', () => {
    it('should get staff member by id', async () => {
      const response = await request(app)
        .get(`/api/staff/${testStaff._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.staff._id).toBe(testStaff._id);
      expect(response.body.data.staff.role).toBe('staff');
    });

    it('should return 404 for non-existent staff', async () => {
      const response = await request(app)
        .get('/api/staff/507f1f77bcf86cd799439011')
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-staff user', async () => {
      // Try to get customer as staff
      const customerData = {
        ...testUtils.createTestUser(),
        email: 'customer2@test.com'
      };
      const customerResponse = await request(app)
        .post('/api/auth/register')
        .send(customerData);
      const customerId = customerResponse.body.data.user._id;

      const response = await request(app)
        .get(`/api/staff/${customerId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/staff', () => {
    it('should create staff member with admin token', async () => {
      const staffData = {
        firstName: 'New',
        lastName: 'Staff',
        email: 'newstaff@test.com',
        password: 'Password123!',
        phone: '5551234567',
        role: 'staff',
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

      const response = await request(app)
        .post('/api/staff')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(staffData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.staff.email).toBe('newstaff@test.com');
      expect(response.body.data.staff.role).toBe('staff');
      expect(Array.isArray(response.body.data.staff.specialties)).toBe(true);
    });

    it('should not create staff without admin token', async () => {
      const staffData = {
        firstName: 'New',
        lastName: 'Staff',
        email: 'newstaff@test.com',
        password: 'Password123!',
        role: 'staff'
      };

      const response = await request(app)
        .post('/api/staff')
        .set('Authorization', `Bearer ${staffToken}`)
        .send(staffData)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('should not create staff without authentication', async () => {
      const staffData = {
        firstName: 'New',
        lastName: 'Staff',
        email: 'newstaff@test.com',
        password: 'Password123!',
        role: 'staff'
      };

      const response = await request(app)
        .post('/api/staff')
        .send(staffData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/staff/:id', () => {
    it('should update staff member with admin token', async () => {
      const updateData = {
        specialties: ['Saç Bakımı', 'Cilt Bakımı'],
        workingHours: {
          monday: { start: '08:00', end: '16:00', isWorking: true }
        }
      };

      const response = await request(app)
        .put(`/api/staff/${testStaff._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.staff.specialties).toContain('Cilt Bakımı');
    });

    it('should allow staff to update their own profile', async () => {
      const updateData = {
        phone: '5559876543',
        bio: 'Updated bio'
      };

      const response = await request(app)
        .put(`/api/staff/${testStaff._id}`)
        .set('Authorization', `Bearer ${staffToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.staff.phone).toBe('5559876543');
    });

    it('should not allow customer to update staff profile', async () => {
      const updateData = {
        specialties: ['Unauthorized']
      };

      const response = await request(app)
        .put(`/api/staff/${testStaff._id}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send(updateData)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/staff/:id', () => {
    it('should delete staff member with admin token', async () => {
      const response = await request(app)
        .delete(`/api/staff/${testStaff._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify staff is deleted (or role changed)
      const deletedStaff = await User.findById(testStaff._id);
      expect(deletedStaff).toBeNull();
    });

    it('should not allow non-admin to delete staff', async () => {
      const response = await request(app)
        .delete(`/api/staff/${testStaff._id}`)
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/staff/:id/schedule', () => {
    it('should get staff schedule', async () => {
      const response = await request(app)
        .get(`/api/staff/${testStaff._id}/schedule`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.schedule).toBeDefined();
    });

    it('should allow staff to view their own schedule', async () => {
      const response = await request(app)
        .get(`/api/staff/${testStaff._id}/schedule`)
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should not allow customer to view staff schedule', async () => {
      const response = await request(app)
        .get(`/api/staff/${testStaff._id}/schedule`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/staff/:id/schedule', () => {
    it('should update staff schedule with admin token', async () => {
      const scheduleData = {
        date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '17:00',
        isAvailable: true,
        breaks: [
          { start: '12:00', end: '13:00', type: 'lunch' }
        ]
      };

      const response = await request(app)
        .post(`/api/staff/${testStaff._id}/schedule`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(scheduleData)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should allow staff to update their own schedule', async () => {
      const scheduleData = {
        date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        startTime: '10:00',
        endTime: '18:00',
        isAvailable: true
      };

      const response = await request(app)
        .post(`/api/staff/${testStaff._id}/schedule`)
        .set('Authorization', `Bearer ${staffToken}`)
        .send(scheduleData)
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /api/staff/:id/performance', () => {
    it('should get staff performance metrics with admin token', async () => {
      const response = await request(app)
        .get(`/api/staff/${testStaff._id}/performance`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.performance).toBeDefined();
    });

    it('should allow staff to view their own performance', async () => {
      const response = await request(app)
        .get(`/api/staff/${testStaff._id}/performance`)
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should not allow customer to view staff performance', async () => {
      const response = await request(app)
        .get(`/api/staff/${testStaff._id}/performance`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });
});