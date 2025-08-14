const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Service = require('../models/Service');
const Appointment = require('../models/Appointment');

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected for migration');
  } catch (error) {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  }
};

// Migration functions
const migrations = {
  // Add new fields to existing users
  async addUserFields() {
    console.log('🔄 Adding new fields to users...');
    
    const result = await User.updateMany(
      { isEmailVerified: { $exists: false } },
      { 
        $set: { 
          isEmailVerified: false,
          preferences: {
            notifications: {
              email: true,
              sms: false,
              push: true
            },
            language: 'tr',
            timezone: 'Europe/Istanbul'
          }
        }
      }
    );
    
    console.log(`✅ Updated ${result.modifiedCount} users`);
  },
  
  // Add indexes for better performance
  async addIndexes() {
    console.log('🔄 Adding database indexes...');
    
    // User indexes
    await User.collection.createIndex({ email: 1 }, { unique: true });
    await User.collection.createIndex({ phone: 1 });
    await User.collection.createIndex({ role: 1 });
    
    // Service indexes
    await Service.collection.createIndex({ category: 1 });
    await Service.collection.createIndex({ isActive: 1 });
    await Service.collection.createIndex({ price: 1 });
    
    // Appointment indexes
    await Appointment.collection.createIndex({ customer: 1 });
    await Appointment.collection.createIndex({ staff: 1 });
    await Appointment.collection.createIndex({ date: 1 });
    await Appointment.collection.createIndex({ status: 1 });
    await Appointment.collection.createIndex({ date: 1, staff: 1 });
    
    console.log('✅ Database indexes created');
  },
  
  // Update service categories
  async updateServiceCategories() {
    console.log('🔄 Updating service categories...');
    
    const categoryMappings = {
      'hair': 'Saç Bakımı',
      'beauty': 'Güzellik',
      'skincare': 'Cilt Bakımı',
      'nails': 'Tırnak Bakımı'
    };
    
    for (const [oldCategory, newCategory] of Object.entries(categoryMappings)) {
      const result = await Service.updateMany(
        { category: oldCategory },
        { $set: { category: newCategory } }
      );
      
      if (result.modifiedCount > 0) {
        console.log(`✅ Updated ${result.modifiedCount} services from '${oldCategory}' to '${newCategory}'`);
      }
    }
  },
  
  // Add working hours to staff members
  async addStaffWorkingHours() {
    console.log('🔄 Adding working hours to staff members...');
    
    const defaultWorkingHours = {
      monday: { start: '09:00', end: '18:00', isWorking: true },
      tuesday: { start: '09:00', end: '18:00', isWorking: true },
      wednesday: { start: '09:00', end: '18:00', isWorking: true },
      thursday: { start: '09:00', end: '18:00', isWorking: true },
      friday: { start: '09:00', end: '18:00', isWorking: true },
      saturday: { start: '10:00', end: '16:00', isWorking: true },
      sunday: { start: '10:00', end: '16:00', isWorking: false }
    };
    
    const result = await User.updateMany(
      { 
        role: 'staff',
        workingHours: { $exists: false }
      },
      { 
        $set: { workingHours: defaultWorkingHours }
      }
    );
    
    console.log(`✅ Added working hours to ${result.modifiedCount} staff members`);
  },
  
  // Clean up old appointment statuses
  async cleanupAppointmentStatuses() {
    console.log('🔄 Cleaning up appointment statuses...');
    
    const statusMappings = {
      'pending': 'scheduled',
      'confirmed': 'scheduled',
      'done': 'completed'
    };
    
    for (const [oldStatus, newStatus] of Object.entries(statusMappings)) {
      const result = await Appointment.updateMany(
        { status: oldStatus },
        { $set: { status: newStatus } }
      );
      
      if (result.modifiedCount > 0) {
        console.log(`✅ Updated ${result.modifiedCount} appointments from '${oldStatus}' to '${newStatus}'`);
      }
    }
  }
};

// Main migration function
const runMigrations = async () => {
  try {
    console.log('🚀 Starting database migrations...');
    
    // Run all migrations
    await migrations.addUserFields();
    await migrations.addIndexes();
    await migrations.updateServiceCategories();
    await migrations.addStaffWorkingHours();
    await migrations.cleanupAppointmentStatuses();
    
    console.log('\n✅ All migrations completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

// Run specific migration
const runSpecificMigration = async (migrationName) => {
  try {
    if (migrations[migrationName]) {
      console.log(`🚀 Running migration: ${migrationName}`);
      await migrations[migrationName]();
      console.log(`✅ Migration '${migrationName}' completed successfully!`);
    } else {
      console.error(`❌ Migration '${migrationName}' not found`);
      console.log('Available migrations:', Object.keys(migrations).join(', '));
    }
  } catch (error) {
    console.error('❌ Migration error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

// Command line interface
if (require.main === module) {
  const migrationName = process.argv[2];
  
  connectDB().then(() => {
    if (migrationName) {
      runSpecificMigration(migrationName);
    } else {
      runMigrations();
    }
  });
}

module.exports = { runMigrations, migrations };