const mongoose = require('mongoose');
const fs = require('fs').promises;
const path = require('path');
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
    console.log('✅ MongoDB connected for backup');
  } catch (error) {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  }
};

// Create backup directory
const createBackupDir = async () => {
  const backupDir = path.join(__dirname, '../backups');
  try {
    await fs.access(backupDir);
  } catch {
    await fs.mkdir(backupDir, { recursive: true });
    console.log('📁 Created backup directory');
  }
  return backupDir;
};

// Generate backup filename
const generateBackupFilename = (type = 'full') => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  return `backup-${type}-${timestamp}.json`;
};

// Backup functions
const backupOperations = {
  // Full database backup
  async fullBackup() {
    console.log('🔄 Creating full database backup...');
    
    const [users, services, appointments] = await Promise.all([
      User.find({}).lean(),
      Service.find({}).lean(),
      Appointment.find({}).populate('customer service staff').lean()
    ]);
    
    const backup = {
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      collections: {
        users: {
          count: users.length,
          data: users.map(user => ({
            ...user,
            password: '[REDACTED]' // Don't backup passwords
          }))
        },
        services: {
          count: services.length,
          data: services
        },
        appointments: {
          count: appointments.length,
          data: appointments
        }
      },
      metadata: {
        totalRecords: users.length + services.length + appointments.length,
        backupType: 'full'
      }
    };
    
    return backup;
  },
  
  // Users only backup
  async usersBackup() {
    console.log('🔄 Creating users backup...');
    
    const users = await User.find({}).lean();
    
    const backup = {
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      collections: {
        users: {
          count: users.length,
          data: users.map(user => ({
            ...user,
            password: '[REDACTED]'
          }))
        }
      },
      metadata: {
        totalRecords: users.length,
        backupType: 'users'
      }
    };
    
    return backup;
  },
  
  // Services only backup
  async servicesBackup() {
    console.log('🔄 Creating services backup...');
    
    const services = await Service.find({}).lean();
    
    const backup = {
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      collections: {
        services: {
          count: services.length,
          data: services
        }
      },
      metadata: {
        totalRecords: services.length,
        backupType: 'services'
      }
    };
    
    return backup;
  },
  
  // Appointments only backup
  async appointmentsBackup() {
    console.log('🔄 Creating appointments backup...');
    
    const appointments = await Appointment.find({}).populate('customer service staff').lean();
    
    const backup = {
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      collections: {
        appointments: {
          count: appointments.length,
          data: appointments
        }
      },
      metadata: {
        totalRecords: appointments.length,
        backupType: 'appointments'
      }
    };
    
    return backup;
  }
};

// Save backup to file
const saveBackup = async (backup, filename) => {
  const backupDir = await createBackupDir();
  const filePath = path.join(backupDir, filename);
  
  await fs.writeFile(filePath, JSON.stringify(backup, null, 2), 'utf8');
  
  const stats = await fs.stat(filePath);
  const fileSizeKB = (stats.size / 1024).toFixed(2);
  
  console.log(`💾 Backup saved: ${filename} (${fileSizeKB} KB)`);
  return filePath;
};

// List existing backups
const listBackups = async () => {
  try {
    const backupDir = path.join(__dirname, '../backups');
    const files = await fs.readdir(backupDir);
    const backupFiles = files.filter(file => file.startsWith('backup-') && file.endsWith('.json'));
    
    if (backupFiles.length === 0) {
      console.log('📂 No backups found');
      return [];
    }
    
    console.log('📂 Available backups:');
    const backupInfo = [];
    
    for (const file of backupFiles) {
      const filePath = path.join(backupDir, file);
      const stats = await fs.stat(filePath);
      const fileSizeKB = (stats.size / 1024).toFixed(2);
      
      console.log(`  - ${file} (${fileSizeKB} KB, ${stats.mtime.toLocaleString()})`);
      backupInfo.push({
        filename: file,
        path: filePath,
        size: fileSizeKB,
        created: stats.mtime
      });
    }
    
    return backupInfo;
  } catch (error) {
    console.log('📂 No backups directory found');
    return [];
  }
};

// Restore from backup
const restoreBackup = async (backupFilename) => {
  try {
    const backupDir = path.join(__dirname, '../backups');
    const filePath = path.join(backupDir, backupFilename);
    
    console.log(`🔄 Restoring from backup: ${backupFilename}`);
    
    const backupData = JSON.parse(await fs.readFile(filePath, 'utf8'));
    
    if (!backupData.collections) {
      throw new Error('Invalid backup file format');
    }
    
    // Clear existing data (be careful!)
    console.log('⚠️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Service.deleteMany({}),
      Appointment.deleteMany({})
    ]);
    
    // Restore data
    let restoredCount = 0;
    
    if (backupData.collections.users) {
      const users = backupData.collections.users.data.map(user => {
        delete user.password; // Don't restore redacted passwords
        return user;
      });
      await User.insertMany(users);
      restoredCount += users.length;
      console.log(`✅ Restored ${users.length} users`);
    }
    
    if (backupData.collections.services) {
      await Service.insertMany(backupData.collections.services.data);
      restoredCount += backupData.collections.services.data.length;
      console.log(`✅ Restored ${backupData.collections.services.data.length} services`);
    }
    
    if (backupData.collections.appointments) {
      // Note: Appointments with populated data need special handling
      const appointments = backupData.collections.appointments.data.map(apt => {
        // Convert populated references back to ObjectIds
        if (apt.customer && apt.customer._id) apt.customer = apt.customer._id;
        if (apt.service && apt.service._id) apt.service = apt.service._id;
        if (apt.staff && apt.staff._id) apt.staff = apt.staff._id;
        return apt;
      });
      
      await Appointment.insertMany(appointments);
      restoredCount += appointments.length;
      console.log(`✅ Restored ${appointments.length} appointments`);
    }
    
    console.log(`\n✅ Backup restoration completed! Total records restored: ${restoredCount}`);
    
  } catch (error) {
    console.error('❌ Restore error:', error.message);
    throw error;
  }
};

// Main backup function
const createBackup = async (type = 'full') => {
  try {
    if (!backupOperations[`${type}Backup`]) {
      throw new Error(`Unknown backup type: ${type}`);
    }
    
    console.log(`🚀 Starting ${type} backup...`);
    
    const backup = await backupOperations[`${type}Backup`]();
    const filename = generateBackupFilename(type);
    const filePath = await saveBackup(backup, filename);
    
    console.log(`\n✅ ${type} backup completed successfully!`);
    console.log(`📁 File: ${filePath}`);
    console.log(`📊 Records: ${backup.metadata.totalRecords}`);
    
    return filePath;
    
  } catch (error) {
    console.error('❌ Backup error:', error);
    throw error;
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
};

// Command line interface
if (require.main === module) {
  const command = process.argv[2];
  const argument = process.argv[3];
  
  connectDB().then(async () => {
    try {
      switch (command) {
        case 'create':
          await createBackup(argument || 'full');
          break;
        case 'list':
          await listBackups();
          process.exit(0);
          break;
        case 'restore':
          if (!argument) {
            console.error('❌ Please specify backup filename to restore');
            process.exit(1);
          }
          await restoreBackup(argument);
          process.exit(0);
          break;
        default:
          console.log('📋 Usage:');
          console.log('  node backup.js create [full|users|services|appointments]');
          console.log('  node backup.js list');
          console.log('  node backup.js restore <backup-filename>');
          process.exit(0);
      }
    } catch (error) {
      console.error('❌ Operation failed:', error.message);
      process.exit(1);
    }
  });
}

module.exports = { createBackup, listBackups, restoreBackup };