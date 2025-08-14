const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const morgan = require('morgan');
const path = require('path');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

// Import middleware
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { authenticateToken } = require('./middleware/auth');
const { initializeRedis, cacheMiddleware } = require('./middleware/cache');
const { performanceMonitor, startPerformanceMonitoring } = require('./middleware/performance');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const serviceRoutes = require('./routes/services');
const appointmentRoutes = require('./routes/appointments');
const staffRoutes = require('./routes/staff');
const dashboardRoutes = require('./routes/dashboard');
const uploadRoutes = require('./routes/upload');
const paymentRoutes = require('./routes/payments');
const favoriteRoutes = require('./routes/favorites');
const notificationRoutes = require('./routes/notifications');

// Import socket handler
const { initializeSocket } = require('./socket/socketHandler');

// Import services
const { notificationService } = require('./services/notificationService');
const { paymentService } = require('./services/paymentService');

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

// Initialize socket handlers
initializeSocket(io);

// Make io accessible throughout the app
app.set('io', io);

// Trust proxy (important for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", "wss:", "ws:"],
    },
  },
  crossOriginEmbedderPolicy: false
}));

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      process.env.FRONTEND_URL || 'http://localhost:3000',
      'http://localhost:3000',
      'http://localhost:5173', // Vite default port
      'https://your-production-domain.com'
    ];
    
    // Allow requests with no origin (mobile apps, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));

// Compression middleware
app.use(compression());

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Data sanitization against XSS
app.use(xss());

// Prevent parameter pollution
app.use(hpp({
  whitelist: ['sort', 'fields', 'page', 'limit', 'category', 'status', 'date']
}));

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Apply rate limiting to all requests
app.use('/api/', limiter);

// Stricter rate limiting for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: {
    error: 'Too many authentication attempts, please try again later.'
  },
  skipSuccessfulRequests: true
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Initialize Redis cache
initializeRedis().catch(err => {
  console.warn('Redis initialization failed:', err.message);
});

// Start performance monitoring
startPerformanceMonitoring();

// Add performance monitoring middleware
app.use(performanceMonitor);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '1.0.0'
  });
});

// Performance metrics endpoint
app.get('/api/metrics', cacheMiddleware.short, (req, res) => {
  const { getPerformanceStats, getHealthStatus } = require('./middleware/performance');
  const stats = getPerformanceStats();
  const health = getHealthStatus();
  
  res.json({
    performance: stats,
    health: health,
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/services', cacheMiddleware.medium, serviceRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/staff', cacheMiddleware.medium, staffRoutes);
app.use('/api/dashboard', cacheMiddleware.dashboard, dashboardRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/notifications', notificationRoutes);

// Stripe webhook endpoint (before body parser)
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    await paymentService.handleWebhookEvent(event);
    res.json({ received: true });
  } catch (error) {
    console.error('Error handling webhook:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    message: 'Z-Beauty API Documentation',
    version: '1.0.0',
    endpoints: {
      auth: {
        'POST /api/auth/register': 'Register a new user',
        'POST /api/auth/login': 'Login user',
        'POST /api/auth/logout': 'Logout user',
        'POST /api/auth/forgot-password': 'Request password reset',
        'POST /api/auth/reset-password': 'Reset password',
        'POST /api/auth/verify-email': 'Verify email address',
        'POST /api/auth/refresh-token': 'Refresh access token'
      },
      users: {
        'GET /api/users': 'Get all users (admin only)',
        'GET /api/users/profile': 'Get current user profile',
        'PUT /api/users/profile': 'Update user profile',
        'GET /api/users/:id': 'Get user by ID',
        'DELETE /api/users/:id': 'Delete user (admin only)',
        'GET /api/users/:id/appointments': 'Get user appointments',
        'PUT /api/users/preferences': 'Update user preferences'
      },
      services: {
        'GET /api/services': 'Get all services',
        'GET /api/services/:id': 'Get service by ID',
        'POST /api/services': 'Create new service (admin only)',
        'PUT /api/services/:id': 'Update service (admin only)',
        'DELETE /api/services/:id': 'Delete service (admin only)',
        'GET /api/services/popular': 'Get popular services',
        'GET /api/services/category/:category': 'Get services by category'
      },
      appointments: {
        'GET /api/appointments': 'Get appointments',
        'GET /api/appointments/:id': 'Get appointment by ID',
        'POST /api/appointments': 'Create new appointment',
        'PUT /api/appointments/:id': 'Update appointment',
        'DELETE /api/appointments/:id': 'Cancel appointment',
        'GET /api/appointments/available-slots': 'Get available time slots',
        'POST /api/appointments/:id/rate': 'Rate completed appointment'
      },
      staff: {
        'GET /api/staff/dashboard': 'Get staff dashboard data',
        'GET /api/staff/schedule': 'Get staff schedule',
        'PUT /api/staff/appointments/:id/status': 'Update appointment status',
        'GET /api/staff/availability': 'Check staff availability',
        'PUT /api/staff/working-hours': 'Update working hours',
        'GET /api/staff/analytics': 'Get staff performance analytics'
      },
      dashboard: {
        'GET /api/dashboard/overview': 'Get dashboard overview (admin only)',
        'GET /api/dashboard/revenue': 'Get revenue analytics (admin only)',
        'GET /api/dashboard/appointments': 'Get appointment analytics (admin only)',
        'GET /api/dashboard/customers': 'Get customer analytics (admin only)',
        'GET /api/dashboard/realtime': 'Get real-time statistics (admin only)'
      },
      upload: {
        'POST /api/upload/image': 'Upload single image',
        'POST /api/upload/images': 'Upload multiple images',
        'POST /api/upload/avatar': 'Upload user avatar',
        'DELETE /api/upload/:publicId': 'Delete uploaded file'
      }
    },
    websocket: {
      events: {
        'appointment:created': 'New appointment created',
        'appointment:updated': 'Appointment status updated',
        'appointment:reminder': 'Appointment reminder',
        'staff:availability': 'Staff availability changed',
        'chat:message': 'New chat message',
        'user:status': 'User online/offline status'
      }
    }
  });
});

// Catch 404 and forward to error handler
app.use(notFound);

// Error handling middleware (should be last)
app.use(errorHandler);

// Database connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      try {
        await mongoose.connection.close();
        console.log('MongoDB connection closed through app termination');
        process.exit(0);
      } catch (err) {
        console.error('Error during graceful shutdown:', err);
        process.exit(1);
      }
    });

  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};

// Initialize database connection (skip in test environment)
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

// Start server (skip in test environment)
if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 5001;

  server.listen(PORT, () => {
    console.log(`\n🚀 Z-Beauty Backend Server is running!`);
    console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 Server: http://localhost:${PORT}`);
    console.log(`📚 API Docs: http://localhost:${PORT}/api/docs`);
    console.log(`💊 Health Check: http://localhost:${PORT}/health`);
    console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
    console.log(`\n📋 Available API Endpoints:`);
    console.log(`   • Authentication: /api/auth/*`);
    console.log(`   • Users: /api/users/*`);
    console.log(`   • Services: /api/services/*`);
    console.log(`   • Appointments: /api/appointments/*`);
    console.log(`   • Staff: /api/staff/*`);
    console.log(`   • Dashboard: /api/dashboard/*`);
  console.log(`   • Upload: /api/upload/*`);
  console.log(`\n🔐 Security Features Enabled:`);
  console.log(`   • CORS Protection`);
  console.log(`   • Rate Limiting`);
  console.log(`   • Helmet Security Headers`);
  console.log(`   • XSS Protection`);
  console.log(`   • NoSQL Injection Protection`);
  console.log(`   • Parameter Pollution Protection`);
  console.log(`\n⚡ Real-time Features:`);
  console.log(`   • WebSocket Connections`);
  console.log(`   • Live Notifications`);
  console.log(`   • Real-time Dashboard Updates`);
  console.log(`   • Chat Messaging`);
  console.log(`\n💳 Payment Integration:`);
  console.log(`   • Stripe Payment Processing`);
  console.log(`   • Webhook Handling`);
  console.log(`   • Refund Management`);
  console.log(`\n📧 Communication Services:`);
  console.log(`   • Email Notifications`);
  console.log(`   • SMS Notifications (Twilio)`);
  console.log(`   • Push Notifications`);
  console.log(`\n===========================================\n`);
  });
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error('Unhandled Promise Rejection:', err.message);
  // Close server & exit process
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
  console.error(err.stack);
  process.exit(1);
});

// Export app for testing
module.exports = app;