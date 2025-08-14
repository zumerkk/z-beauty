const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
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
    console.log('✅ MongoDB connected for seeding');
  } catch (error) {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  }
};

// Sample data
const sampleUsers = [
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@zbeauty.com',
    password: 'Admin123!',
    phone: '+905551234567',
    role: 'admin',
    isEmailVerified: true
  },
  {
    firstName: 'Staff',
    lastName: 'Member',
    email: 'staff@zbeauty.com',
    password: 'Staff123!',
    phone: '+905551234568',
    role: 'staff',
    isEmailVerified: true,
    specialties: ['Saç Kesimi', 'Saç Boyama'],
    workingHours: {
      monday: { start: '09:00', end: '18:00', isWorking: true },
      tuesday: { start: '09:00', end: '18:00', isWorking: true },
      wednesday: { start: '09:00', end: '18:00', isWorking: true },
      thursday: { start: '09:00', end: '18:00', isWorking: true },
      friday: { start: '09:00', end: '18:00', isWorking: true },
      saturday: { start: '10:00', end: '16:00', isWorking: true },
      sunday: { start: '10:00', end: '16:00', isWorking: false }
    }
  },
  {
    firstName: 'Ayşe',
    lastName: 'Yılmaz',
    email: 'ayse@example.com',
    password: 'Customer123!',
    phone: '+905551234569',
    role: 'customer',
    isEmailVerified: true
  },
  {
    firstName: 'Mehmet',
    lastName: 'Demir',
    email: 'mehmet@example.com',
    password: 'Customer123!',
    phone: '+905551234570',
    role: 'customer',
    isEmailVerified: true
  }
];

const sampleServices = [
  {
    name: 'Saç Kesimi',
    description: 'Profesyonel saç kesimi hizmeti',
    duration: 45,
    price: 150,
    category: 'Saç Bakımı',
    isActive: true,
    image: 'https://example.com/hair-cut.jpg'
  },
  {
    name: 'Saç Boyama',
    description: 'Kaliteli boyalarla saç boyama',
    duration: 120,
    price: 300,
    category: 'Saç Bakımı',
    isActive: true,
    image: 'https://example.com/hair-color.jpg'
  },
  {
    name: 'Makyaj',
    description: 'Özel gün makyajı',
    duration: 60,
    price: 200,
    category: 'Güzellik',
    isActive: true,
    image: 'https://example.com/makeup.jpg'
  },
  {
    name: 'Cilt Bakımı',
    description: 'Derin temizlik ve cilt bakımı',
    duration: 90,
    price: 250,
    category: 'Cilt Bakımı',
    isActive: true,
    image: 'https://example.com/skincare.jpg'
  },
  {
    name: 'Manikür',
    description: 'El ve tırnak bakımı',
    duration: 30,
    price: 80,
    category: 'Tırnak Bakımı',
    isActive: true,
    image: 'https://example.com/manicure.jpg'
  },
  {
    name: 'Pedikür',
    description: 'Ayak ve tırnak bakımı',
    duration: 45,
    price: 100,
    category: 'Tırnak Bakımı',
    isActive: true,
    image: 'https://example.com/pedicure.jpg'
  }
];

// Seed function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Clear existing data
    await User.deleteMany({});
    await Service.deleteMany({});
    await Appointment.deleteMany({});
    console.log('🗑️  Cleared existing data');
    
    // Hash passwords for users
    for (let user of sampleUsers) {
      user.password = await bcrypt.hash(user.password, 12);
    }
    
    // Create users
    const createdUsers = await User.insertMany(sampleUsers);
    console.log(`👥 Created ${createdUsers.length} users`);
    
    // Create services
    const createdServices = await Service.insertMany(sampleServices);
    console.log(`🛍️  Created ${createdServices.length} services`);
    
    // Create sample appointments
    const staffUser = createdUsers.find(user => user.role === 'staff');
    const customerUser = createdUsers.find(user => user.role === 'customer');
    const service = createdServices[0];
    
    if (staffUser && customerUser && service) {
      const sampleAppointments = [
        {
          customer: customerUser._id,
          service: service._id,
          staff: staffUser._id,
          date: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
          time: '10:00',
          status: 'scheduled',
          notes: 'İlk randevu'
        },
        {
          customer: customerUser._id,
          service: createdServices[1]._id,
          staff: staffUser._id,
          date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day after tomorrow
          time: '14:00',
          status: 'scheduled',
          notes: 'Saç boyama randevusu'
        }
      ];
      
      const createdAppointments = await Appointment.insertMany(sampleAppointments);
      console.log(`📅 Created ${createdAppointments.length} appointments`);
    }
    
    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📋 Sample Login Credentials:');
    console.log('Admin: admin@zbeauty.com / Admin123!');
    console.log('Staff: staff@zbeauty.com / Staff123!');
    console.log('Customer: ayse@example.com / Customer123!');
    
  } catch (error) {
    console.error('❌ Seeding error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

// Run seeding
if (require.main === module) {
  connectDB().then(() => {
    seedDatabase();
  });
}

module.exports = { seedDatabase };