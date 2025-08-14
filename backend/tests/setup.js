// Set test environment
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.JWT_REFRESH_SECRET = 'test-jwt-refresh-secret';
process.env.PORT = '3001'; // Use different port for tests

// Mock Iyzico configuration to prevent initialization errors
process.env.IYZICO_API_KEY = 'test-api-key';
process.env.IYZICO_SECRET_KEY = 'test-secret-key';
process.env.IYZICO_BASE_URL = 'https://sandbox-api.iyzipay.com';

const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongoServer;

// Setup before all tests
beforeAll(async () => {
  try {
    // Start in-memory MongoDB instance
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    
    // Set the test database URI
    process.env.MONGODB_URI = mongoUri;
    
    // Connect to the in-memory database
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  } catch (error) {
    console.error('Test setup failed:', error);
    throw error;
  }
}, 30000);

// Cleanup after each test
afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      const collection = collections[key];
      try {
        await collection.deleteMany({});
      } catch (error) {
        // Ignore cleanup errors
      }
    }
  }
  
  // Clear any timers
  jest.clearAllTimers();
});

// Cleanup after all tests
afterAll(async () => {
  // Close any open handles
  if (global.server) {
    await new Promise((resolve) => {
      global.server.close(resolve);
    });
  }
  try {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
      await mongoose.connection.close();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  } catch (error) {
    console.error('Test cleanup failed:', error);
  }
});

// Global test utilities
const testUtils = {
  // Helper function to create test user
  createTestUser: () => ({
    firstName: 'Test',
    lastName: 'User',
    email: 'test@example.com',
    password: 'Password123!',
    phone: '5551234567',
    role: 'customer'
  }),
  
  // Helper function to create test service
  createTestService: () => ({
    name: 'Test Service',
    description: 'Test service description for testing purposes',
    duration: 60,
    price: 100,
    category: 'Saç Bakımı',
    isActive: true
  }),
  
  // Helper function to create test appointment
  createTestAppointment: (userId, serviceId, staffId) => ({
    customer: userId,
    service: serviceId,
    staff: staffId,
    date: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
    startTime: '10:00',
    endTime: '11:00',
    duration: 60,
    price: 150,
    status: 'scheduled',
    notes: 'Test appointment'
  })
};

// Export testUtils for use in test files
module.exports = { testUtils };