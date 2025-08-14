const mongoose = require('mongoose');
const User = require('../models/User');
const Service = require('../models/Service');
const Appointment = require('../models/Appointment');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected for test data seeding');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const seedTestData = async () => {
  try {
    console.log('🌱 Starting test data seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Service.deleteMany({});
    await Appointment.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@test.com',
      password: 'admin123',
      phone: '5551234567',
      role: 'admin',
      isEmailVerified: true,
      isActive: true
    });
    console.log('👑 Created admin user');

    // Create staff users
    const staff1 = await User.create({
      firstName: 'Ayşe',
      lastName: 'Yılmaz',
      email: 'ayse@test.com',
      password: 'staff123',
      phone: '5551234568',
      role: 'staff',
      isEmailVerified: true,
      isActive: true,
      specialties: ['Saç Bakımı', 'Saç Boyama'],
      workingHours: {
        monday: { start: '09:00', end: '17:00', isWorking: true },
        tuesday: { start: '09:00', end: '17:00', isWorking: true },
        wednesday: { start: '09:00', end: '17:00', isWorking: true },
        thursday: { start: '09:00', end: '17:00', isWorking: true },
        friday: { start: '09:00', end: '17:00', isWorking: true },
        saturday: { start: '10:00', end: '16:00', isWorking: true },
        sunday: { start: '10:00', end: '16:00', isWorking: false }
      },
      bio: 'Deneyimli kuaför, 10 yıllık tecrübe'
    });

    const staff2 = await User.create({
      firstName: 'Mehmet',
      lastName: 'Kaya',
      email: 'mehmet@test.com',
      password: 'staff123',
      phone: '5551234569',
      role: 'staff',
      isEmailVerified: true,
      isActive: true,
      specialties: ['Cilt Bakımı', 'Makyaj'],
      workingHours: {
        monday: { start: '10:00', end: '18:00', isWorking: true },
        tuesday: { start: '10:00', end: '18:00', isWorking: true },
        wednesday: { start: '10:00', end: '18:00', isWorking: true },
        thursday: { start: '10:00', end: '18:00', isWorking: true },
        friday: { start: '10:00', end: '18:00', isWorking: true },
        saturday: { start: '09:00', end: '17:00', isWorking: true },
        sunday: { start: '09:00', end: '17:00', isWorking: true }
      },
      bio: 'Cilt bakımı uzmanı, sertifikalı estetisyen'
    });

    const staff3 = await User.create({
      firstName: 'Zeynep',
      lastName: 'Demir',
      email: 'zeynep@test.com',
      password: 'staff123',
      phone: '5551234570',
      role: 'staff',
      isEmailVerified: true,
      isActive: true,
      specialties: ['Nail Art', 'Manikür', 'Pedikür'],
      workingHours: {
        monday: { start: '09:00', end: '17:00', isWorking: true },
        tuesday: { start: '09:00', end: '17:00', isWorking: true },
        wednesday: { start: '09:00', end: '17:00', isWorking: false },
        thursday: { start: '09:00', end: '17:00', isWorking: true },
        friday: { start: '09:00', end: '17:00', isWorking: true },
        saturday: { start: '10:00', end: '16:00', isWorking: true },
        sunday: { start: '10:00', end: '16:00', isWorking: true }
      },
      bio: 'Nail art uzmanı, yaratıcı tasarımlar'
    });
    console.log('👥 Created staff users');

    // Create customer users
    const customers = [];
    const customerData = [
      { firstName: 'Elif', lastName: 'Özkan', email: 'elif@test.com' },
      { firstName: 'Murat', lastName: 'Aydın', email: 'murat@test.com' },
      { firstName: 'Seda', lastName: 'Çelik', email: 'seda@test.com' },
      { firstName: 'Emre', lastName: 'Şahin', email: 'emre@test.com' },
      { firstName: 'Büşra', lastName: 'Arslan', email: 'busra@test.com' }
    ];

    for (let i = 0; i < customerData.length; i++) {
      const customer = await User.create({
        firstName: customerData[i].firstName,
        lastName: customerData[i].lastName,
        email: customerData[i].email,
        password: 'customer123',
        phone: `555123457${i + 1}`,
        role: 'customer',
        isEmailVerified: true,
        isActive: true
      });
      customers.push(customer);
    }
    console.log('👤 Created customer users');

    // Create services
    const services = [
      {
        name: 'Saç Kesimi',
        description: 'Profesyonel saç kesimi ve şekillendirme',
        duration: 60,
        price: 150,
        category: 'Saç Bakımı',
        isActive: true,
        images: ['/images/services/sac-kesimi.jpg']
      },
      {
        name: 'Saç Boyama',
        description: 'Kaliteli boyalarla saç boyama hizmeti',
        duration: 120,
        price: 300,
        category: 'Saç Bakımı',
        isActive: true,
        images: ['/images/services/sac-boyama.jpg']
      },
      {
        name: 'Cilt Bakımı',
        description: 'Derin temizlik ve nemlendirme',
        duration: 90,
        price: 250,
        category: 'Cilt Bakımı',
        isActive: true,
        images: ['/images/services/cilt-bakimi.jpg']
      },
      {
        name: 'Makyaj',
        description: 'Özel gün makyajı',
        duration: 75,
        price: 200,
        category: 'Makyaj',
        isActive: true,
        images: ['/images/services/makyaj.jpg']
      },
      {
        name: 'Manikür',
        description: 'El bakımı ve oje uygulaması',
        duration: 45,
        price: 100,
        category: 'Nail Art',
        isActive: true,
        images: ['/images/services/manikur.jpg']
      },
      {
        name: 'Pedikür',
        description: 'Ayak bakımı ve oje uygulaması',
        duration: 60,
        price: 120,
        category: 'Nail Art',
        isActive: true,
        images: ['/images/services/pedikur.jpg']
      },
      {
        name: 'Kaş Dizaynı',
        description: 'Profesyonel kaş şekillendirme',
        duration: 30,
        price: 80,
        category: 'Kaş Bakımı',
        isActive: true,
        images: ['/images/services/kas-dizayni.jpg']
      },
      {
        name: 'Kirpik Lifting',
        description: 'Doğal kirpik kaldırma işlemi',
        duration: 90,
        price: 180,
        category: 'Kirpik Bakımı',
        isActive: true,
        images: ['/images/services/kirpik-lifting.jpg']
      }
    ];

    const createdServices = [];
    for (const serviceData of services) {
      const service = await Service.create(serviceData);
      createdServices.push(service);
    }
    console.log('💄 Created services');

    // Create sample appointments
    const appointments = [];
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfterTomorrow = new Date(today);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

    // Past appointments
    for (let i = 1; i <= 5; i++) {
      const pastDate = new Date(today);
      pastDate.setDate(pastDate.getDate() - i);
      
      const appointment = await Appointment.create({
        customer: customers[i % customers.length]._id,
        staff: [staff1, staff2, staff3][i % 3]._id,
        service: createdServices[i % createdServices.length]._id,
        date: pastDate,
        startTime: `${9 + (i % 6)}:00`,
        endTime: `${10 + (i % 6)}:00`,
        duration: 60,
        price: createdServices[i % createdServices.length].price,
        status: 'completed',
        notes: `Test randevu ${i}`,
        rating: {
          score: 4 + (i % 2),
          comment: 'Çok memnun kaldım, teşekkürler!',
          ratedAt: new Date()
        }
      });
      appointments.push(appointment);
    }

    // Today's appointments
    for (let i = 0; i < 3; i++) {
      const appointment = await Appointment.create({
        customer: customers[i]._id,
        staff: [staff1, staff2, staff3][i]._id,
        service: createdServices[i]._id,
        date: today,
        startTime: `${10 + i * 2}:00`,
        endTime: `${11 + i * 2}:00`,
        duration: 60,
        price: createdServices[i].price,
        status: i === 0 ? 'confirmed' : i === 1 ? 'in-progress' : 'pending',
        notes: `Bugünkü randevu ${i + 1}`
      });
      appointments.push(appointment);
    }

    // Future appointments
    for (let i = 0; i < 4; i++) {
      const futureDate = i < 2 ? tomorrow : dayAfterTomorrow;
      const appointment = await Appointment.create({
        customer: customers[(i + 2) % customers.length]._id,
        staff: [staff1, staff2, staff3][i % 3]._id,
        service: createdServices[(i + 3) % createdServices.length]._id,
        date: futureDate,
        startTime: `${9 + i * 2}:00`,
        endTime: `${10 + i * 2}:00`,
        duration: 60,
        price: createdServices[(i + 3) % createdServices.length].price,
        status: 'pending',
        notes: `Gelecek randevu ${i + 1}`
      });
      appointments.push(appointment);
    }
    console.log('📅 Created sample appointments');

    console.log('\n✅ Test data seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`👑 Admin users: 1`);
    console.log(`👥 Staff users: 3`);
    console.log(`👤 Customer users: ${customers.length}`);
    console.log(`💄 Services: ${createdServices.length}`);
    console.log(`📅 Appointments: ${appointments.length}`);
    
    console.log('\n🔑 Test Credentials:');
    console.log('Admin: admin@test.com / admin123');
    console.log('Staff: ayse@test.com / staff123');
    console.log('Customer: elif@test.com / customer123');

  } catch (error) {
    console.error('❌ Error seeding test data:', error);
    throw error;
  }
};

const main = async () => {
  try {
    await connectDB();
    await seedTestData();
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

if (require.main === module) {
  main();
}

module.exports = { seedTestData };