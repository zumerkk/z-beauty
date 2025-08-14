# Z-Beauty Backend API

A comprehensive backend API for Z-Beauty salon management system built with Node.js, Express, and MongoDB.

## 🚀 Features

### Core Features
- **User Management**: Registration, authentication, profile management
- **Service Management**: CRUD operations for beauty services
- **Appointment Booking**: Complete appointment lifecycle management
- **Staff Management**: Staff scheduling, availability, and performance tracking
- **Payment Processing**: Stripe integration with refund support
- **Real-time Communication**: WebSocket support for live updates
- **File Upload**: Cloudinary integration for image management
- **Notification System**: Email, SMS, and push notifications

### Security Features
- JWT-based authentication with refresh tokens
- Rate limiting and DDoS protection
- Input validation and sanitization
- XSS and NoSQL injection protection
- CORS configuration
- Security headers with Helmet

### Advanced Features
- Real-time dashboard analytics
- Automated appointment reminders
- Staff performance analytics
- Customer retention analysis
- Revenue tracking and reporting
- Comprehensive logging system

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.IO
- **Payment**: Stripe
- **File Storage**: Cloudinary
- **Email**: Nodemailer
- **SMS**: Twilio
- **Validation**: Joi & Express Validator
- **Security**: Helmet, CORS, Rate Limiting
- **Testing**: Jest & Supertest
- **Documentation**: JSDoc

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn
- Git

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/z-beauty-backend.git
   cd z-beauty-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   NODE_ENV=development
   PORT=5001
   MONGODB_URI=mongodb://localhost:27017/z-beauty
   JWT_SECRET=your-super-secret-jwt-key
   # ... other configurations
   ```

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   
   # Or if using MongoDB service
   sudo systemctl start mongod
   ```

5. **Run the application**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## 🌐 API Endpoints

### Authentication
```
POST   /api/auth/register          # Register new user
POST   /api/auth/login             # User login
POST   /api/auth/logout            # User logout
POST   /api/auth/forgot-password   # Request password reset
POST   /api/auth/reset-password    # Reset password
POST   /api/auth/verify-email      # Verify email address
POST   /api/auth/refresh-token     # Refresh access token
```

### Users
```
GET    /api/users                  # Get all users (admin)
GET    /api/users/profile          # Get current user profile
PUT    /api/users/profile          # Update user profile
GET    /api/users/:id              # Get user by ID
DELETE /api/users/:id              # Delete user (admin)
GET    /api/users/:id/appointments # Get user appointments
PUT    /api/users/preferences      # Update user preferences
```

### Services
```
GET    /api/services               # Get all services
GET    /api/services/:id           # Get service by ID
POST   /api/services               # Create service (admin)
PUT    /api/services/:id           # Update service (admin)
DELETE /api/services/:id           # Delete service (admin)
GET    /api/services/popular       # Get popular services
GET    /api/services/category/:cat # Get services by category
```

### Appointments
```
GET    /api/appointments           # Get appointments
GET    /api/appointments/:id       # Get appointment by ID
POST   /api/appointments           # Create appointment
PUT    /api/appointments/:id       # Update appointment
DELETE /api/appointments/:id       # Cancel appointment
GET    /api/appointments/available # Get available slots
POST   /api/appointments/:id/rate  # Rate appointment
```

### Staff
```
GET    /api/staff/dashboard        # Staff dashboard data
GET    /api/staff/schedule         # Staff schedule
PUT    /api/staff/appointments/:id # Update appointment status
GET    /api/staff/availability     # Check availability
PUT    /api/staff/working-hours    # Update working hours
GET    /api/staff/analytics        # Performance analytics
```

### Dashboard (Admin)
```
GET    /api/dashboard/overview     # Dashboard overview
GET    /api/dashboard/revenue      # Revenue analytics
GET    /api/dashboard/appointments # Appointment analytics
GET    /api/dashboard/customers    # Customer analytics
GET    /api/dashboard/realtime     # Real-time statistics
```

### File Upload
```
POST   /api/upload/image           # Upload single image
POST   /api/upload/images          # Upload multiple images
POST   /api/upload/avatar          # Upload user avatar
DELETE /api/upload/:publicId       # Delete uploaded file
```

## 🔌 WebSocket Events

### Client to Server
```javascript
// Join user room
socket.emit('join', { userId, role });

// Send chat message
socket.emit('chat:send', { to, message });

// Update staff availability
socket.emit('staff:availability', { available });

// Subscribe to dashboard updates
socket.emit('dashboard:subscribe');
```

### Server to Client
```javascript
// Appointment notifications
socket.on('appointment:created', (data) => {});
socket.on('appointment:updated', (data) => {});
socket.on('appointment:reminder', (data) => {});

// Chat messages
socket.on('chat:message', (data) => {});
socket.on('chat:typing', (data) => {});

// Staff updates
socket.on('staff:availability', (data) => {});

// Dashboard updates
socket.on('dashboard:update', (data) => {});

// User status
socket.on('user:online', (data) => {});
socket.on('user:offline', (data) => {});
```

## 🗃️ Database Schema

### User Model
```javascript
{
  firstName: String,
  lastName: String,
  email: String,
  password: String,
  phone: String,
  role: ['customer', 'staff', 'admin'],
  avatar: String,
  dateOfBirth: Date,
  gender: ['male', 'female', 'other'],
  address: Object,
  preferences: Object,
  workingHours: Object, // for staff
  specialties: [String], // for staff
  isActive: Boolean,
  lastLogin: Date
}
```

### Service Model
```javascript
{
  name: String,
  description: String,
  category: String,
  duration: Number,
  price: Number,
  images: [Object],
  staff: [ObjectId],
  requirements: [String],
  benefits: [String],
  aftercare: [String],
  isActive: Boolean,
  popularity: Number,
  bookingCount: Number,
  rating: Object
}
```

### Appointment Model
```javascript
{
  customer: ObjectId,
  staff: ObjectId,
  service: ObjectId,
  date: Date,
  startTime: String,
  endTime: String,
  status: String,
  totalPrice: Number,
  duration: Number,
  notes: String,
  payment: Object,
  reminders: Object,
  rating: Object,
  cancellation: Object,
  reschedule: Object
}
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run linting
npm run lint

# Fix linting issues
npm run lint:fix

# Run all checks
npm run check
```

## 📊 Monitoring & Logging

### Health Check
```bash
GET /health
```

Response:
```json
{
  "status": "OK",
  "timestamp": "2023-10-01T12:00:00.000Z",
  "uptime": 3600,
  "environment": "development",
  "version": "1.0.0"
}
```

### Logging
- **Development**: Console logging with colors
- **Production**: File-based logging with rotation
- **Error Tracking**: Integration with Sentry (optional)

## 🔐 Security

### Authentication Flow
1. User registers/logs in
2. Server returns access token (15min) + refresh token (7d)
3. Client includes access token in Authorization header
4. When access token expires, use refresh token to get new tokens

### Rate Limiting
- General API: 100 requests per 15 minutes
- Auth endpoints: 5 requests per 15 minutes
- File uploads: 10 requests per hour

### Data Validation
- Input sanitization against XSS
- NoSQL injection protection
- Parameter pollution prevention
- File type and size validation

## 🚀 Deployment

### Environment Variables
Ensure all required environment variables are set:
```bash
# Check required variables
node scripts/check-env.js
```

### Production Setup
1. **Database**: Use MongoDB Atlas or dedicated MongoDB server
2. **File Storage**: Configure Cloudinary for production
3. **Email**: Set up production email service (SendGrid, Mailgun)
4. **Payment**: Use Stripe live keys
5. **Monitoring**: Set up logging and error tracking

### Docker Deployment
```bash
# Build image
docker build -t z-beauty-backend .

# Run container
docker run -p 5001:5001 --env-file .env z-beauty-backend
```

### PM2 Deployment
```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start ecosystem.config.js

# Monitor
pm2 monit

# Logs
pm2 logs
```

## 📚 API Documentation

Access interactive API documentation at:
```
http://localhost:5000/api/docs
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Follow ESLint configuration
- Use meaningful variable names
- Add JSDoc comments for functions
- Write tests for new features
- Maintain test coverage above 70%

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@z-beauty.com or create an issue on GitHub.

## 🔄 Changelog

### v1.0.0 (2023-10-01)
- Initial release
- User authentication and management
- Service and appointment management
- Payment integration
- Real-time notifications
- Staff dashboard
- Admin analytics

## 🎯 Roadmap

- [ ] Mobile app API enhancements
- [ ] Advanced analytics dashboard
- [ ] Multi-location support
- [ ] Inventory management
- [ ] Customer loyalty program
- [ ] Advanced reporting
- [ ] Integration with calendar apps
- [ ] AI-powered recommendations

---

**Made with ❤️ by the Z-Beauty Team**