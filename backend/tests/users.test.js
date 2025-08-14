const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { testUtils } = require('./setup');

describe('Users Endpoints', () => {
  let adminToken;
  let userToken;
  let testUser;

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

    // Create regular user
    const userData = testUtils.createTestUser();
    const userResponse = await request(app)
      .post('/api/auth/register')
      .send(userData);
    userToken = userResponse.body.data.token;
    testUser = userResponse.body.data.user;
    // Fix ID mapping for tests
    testUser._id = testUser.id;
  });

  describe('GET /api/users', () => {
    it('should get all users with admin token', async () => {
      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.users)).toBe(true);
      expect(response.body.data.users.length).toBeGreaterThan(0);
    });

    it('should not allow non-admin to get all users', async () => {
      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('should not get users without authentication', async () => {
      const response = await request(app)
        .get('/api/users')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/users/:id', () => {
    it('should get user by id with admin token', async () => {
      const response = await request(app)
        .get(`/api/users/${testUser._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user._id).toBe(testUser._id);
    });

    it('should allow user to get their own profile', async () => {
      const response = await request(app)
        .get(`/api/users/${testUser._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user._id).toBe(testUser._id);
    });

    it('should not allow user to get other user profile', async () => {
      // Create another user
      const otherUserData = {
        ...testUtils.createTestUser(),
        email: 'other@test.com'
      };
      const otherUserResponse = await request(app)
        .post('/api/auth/register')
        .send(otherUserData);
      const otherUser = otherUserResponse.body.data.user;
      const otherUserId = otherUser.id; // Use id instead of _id

      const response = await request(app)
        .get(`/api/users/${otherUserId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent user', async () => {
      const response = await request(app)
        .get('/api/users/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/users/:id', () => {
    it('should update user with admin token', async () => {
      const updateData = {
        firstName: 'Updated',
        lastName: 'Name'
      };

      const response = await request(app)
        .put(`/api/users/${testUser._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.firstName).toBe('Updated');
      expect(response.body.data.user.lastName).toBe('Name');
    });

    it('should allow user to update their own profile', async () => {
      const updateData = {
        firstName: 'Self Updated'
      };

      const response = await request(app)
        .put(`/api/users/${testUser._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.firstName).toBe('Self Updated');
    });

    it('should not allow user to update other user profile', async () => {
      // Create another user
      const otherUserData = {
        ...testUtils.createTestUser(),
        email: 'other@test.com'
      };
      const otherUserResponse = await request(app)
        .post('/api/auth/register')
        .send(otherUserData);
      const otherUser = otherUserResponse.body.data.user;
      const otherUserId = otherUser.id; // Use id instead of _id

      const updateData = {
        firstName: 'Unauthorized Update'
      };

      const response = await request(app)
        .put(`/api/users/${otherUserId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('should not allow updating email to existing email', async () => {
      // Create another user
      const otherUserData = {
        ...testUtils.createTestUser(),
        email: 'existing@test.com'
      };
      await request(app)
        .post('/api/auth/register')
        .send(otherUserData);

      const updateData = {
        email: 'existing@test.com'
      };

      const response = await request(app)
        .put(`/api/users/${testUser._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/users/:id', () => {
    it('should delete user with admin token', async () => {
      const response = await request(app)
        .delete(`/api/users/${testUser._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify user is deleted
      const deletedUser = await User.findById(testUser._id);
      expect(deletedUser).toBeNull();
    });

    it('should not allow non-admin to delete users', async () => {
      const response = await request(app)
        .delete(`/api/users/${testUser._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent user', async () => {
      const response = await request(app)
        .delete('/api/users/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/users/profile', () => {
    it('should get current user profile', async () => {
      const response = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user._id).toBe(testUser._id);
      expect(response.body.data.user.email).toBe(testUser.email);
    });

    it('should not get profile without authentication', async () => {
      const response = await request(app)
        .get('/api/users/profile')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/users/profile', () => {
    it('should update current user profile', async () => {
      const updateData = {
        firstName: 'Profile Updated',
        phone: '5559876543'
      };

      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.firstName).toBe('Profile Updated');
      expect(response.body.data.user.phone).toBe('5559876543');
    });

    it('should not update profile without authentication', async () => {
      const updateData = {
        firstName: 'Unauthorized Update'
      };

      const response = await request(app)
        .put('/api/users/profile')
        .send(updateData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/users/change-password', () => {
    it('should change password with correct current password', async () => {
      const passwordData = {
        currentPassword: 'Password123!',
        newPassword: 'NewPassword123!'
      };

      const response = await request(app)
        .post('/api/users/change-password')
        .set('Authorization', `Bearer ${userToken}`)
        .send(passwordData)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should not change password with incorrect current password', async () => {
      const passwordData = {
        currentPassword: 'WrongPassword',
        newPassword: 'NewPassword123!'
      };

      const response = await request(app)
        .post('/api/users/change-password')
        .set('Authorization', `Bearer ${userToken}`)
        .send(passwordData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should not change password without authentication', async () => {
      const passwordData = {
        currentPassword: 'Password123!',
        newPassword: 'NewPassword123!'
      };

      const response = await request(app)
        .post('/api/users/change-password')
        .send(passwordData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});