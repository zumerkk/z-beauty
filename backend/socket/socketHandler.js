const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const moment = require('moment');

// Store connected users
const connectedUsers = new Map();

// Socket authentication middleware
const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return next(new Error('Authentication token required'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user || !user.isActive) {
      return next(new Error('User not found or inactive'));
    }

    socket.userId = user._id.toString();
    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Invalid authentication token'));
  }
};

// Initialize socket handlers
const initializeSocket = (io) => {
  // Apply authentication middleware
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    console.log(`User ${socket.user.firstName} ${socket.user.lastName} connected`);
    
    // Store user connection
    connectedUsers.set(socket.userId, {
      socketId: socket.id,
      user: socket.user,
      connectedAt: new Date()
    });

    // Join user to their personal room
    socket.join(`user_${socket.userId}`);
    
    // Join role-based rooms
    socket.join(`role_${socket.user.role}`);
    
    // If staff, join staff room
    if (socket.user.role === 'staff') {
      socket.join('staff_room');
    }
    
    // If admin, join admin room
    if (socket.user.role === 'admin') {
      socket.join('admin_room');
    }

    // Send welcome message
    socket.emit('connected', {
      message: 'Connected successfully',
      user: {
        id: socket.user._id,
        name: `${socket.user.firstName} ${socket.user.lastName}`,
        role: socket.user.role
      },
      timestamp: new Date()
    });

    // Handle appointment updates
    socket.on('appointment:update', async (data) => {
      try {
        const { appointmentId, status, notes } = data;
        
        // Verify appointment exists and user has permission
        const appointment = await Appointment.findById(appointmentId)
          .populate('customer', 'firstName lastName')
          .populate('staff', 'firstName lastName')
          .populate('service', 'name');
        
        if (!appointment) {
          socket.emit('error', { message: 'Appointment not found' });
          return;
        }
        
        // Check permissions
        const canUpdate = 
          socket.user.role === 'admin' ||
          (socket.user.role === 'staff' && appointment.staff._id.toString() === socket.userId) ||
          (socket.user.role === 'customer' && appointment.customer._id.toString() === socket.userId);
        
        if (!canUpdate) {
          socket.emit('error', { message: 'Permission denied' });
          return;
        }
        
        // Update appointment
        const oldStatus = appointment.status;
        if (status) appointment.status = status;
        if (notes) appointment.notes = notes;
        
        await appointment.save();
        
        // Notify relevant users
        const updateData = {
          appointmentId,
          appointment,
          oldStatus,
          newStatus: status,
          updatedBy: {
            id: socket.userId,
            name: `${socket.user.firstName} ${socket.user.lastName}`,
            role: socket.user.role
          },
          timestamp: new Date()
        };
        
        // Notify customer
        io.to(`user_${appointment.customer._id}`).emit('appointment:updated', updateData);
        
        // Notify staff
        io.to(`user_${appointment.staff._id}`).emit('appointment:updated', updateData);
        
        // Notify admins
        io.to('admin_room').emit('appointment:updated', updateData);
        
        socket.emit('appointment:update:success', { appointmentId, status });
        
      } catch (error) {
        console.error('Appointment update error:', error);
        socket.emit('error', { message: 'Failed to update appointment' });
      }
    });

    // Handle new appointment creation
    socket.on('appointment:create', async (data) => {
      try {
        const appointment = await Appointment.findById(data.appointmentId)
          .populate('customer', 'firstName lastName email phone')
          .populate('staff', 'firstName lastName')
          .populate('service', 'name duration price');
        
        if (!appointment) {
          socket.emit('error', { message: 'Appointment not found' });
          return;
        }
        
        const notificationData = {
          type: 'new_appointment',
          appointment,
          message: `New appointment scheduled for ${moment(appointment.date).format('MMMM Do, YYYY')} at ${appointment.startTime}`,
          timestamp: new Date()
        };
        
        // Notify assigned staff
        io.to(`user_${appointment.staff._id}`).emit('notification', notificationData);
        
        // Notify admins
        io.to('admin_room').emit('notification', notificationData);
        
        // Notify customer
        io.to(`user_${appointment.customer._id}`).emit('appointment:confirmed', {
          appointment,
          message: 'Your appointment has been confirmed',
          timestamp: new Date()
        });
        
      } catch (error) {
        console.error('Appointment creation notification error:', error);
      }
    });

    // Handle appointment reminders
    socket.on('appointment:reminder', async (data) => {
      try {
        const { appointmentId, reminderType } = data;
        
        const appointment = await Appointment.findById(appointmentId)
          .populate('customer', 'firstName lastName email phone')
          .populate('staff', 'firstName lastName')
          .populate('service', 'name');
        
        if (!appointment) {
          socket.emit('error', { message: 'Appointment not found' });
          return;
        }
        
        const reminderData = {
          type: 'appointment_reminder',
          reminderType, // '24h', '1h', '15min'
          appointment,
          message: `Reminder: You have an appointment ${reminderType === '24h' ? 'tomorrow' : reminderType === '1h' ? 'in 1 hour' : 'in 15 minutes'}`,
          timestamp: new Date()
        };
        
        // Send reminder to customer
        io.to(`user_${appointment.customer._id}`).emit('reminder', reminderData);
        
        // Send reminder to staff
        io.to(`user_${appointment.staff._id}`).emit('reminder', reminderData);
        
      } catch (error) {
        console.error('Appointment reminder error:', error);
      }
    });

    // Handle real-time chat messages
    socket.on('message:send', async (data) => {
      try {
        const { recipientId, message, appointmentId } = data;
        
        // Verify recipient exists
        const recipient = await User.findById(recipientId);
        if (!recipient) {
          socket.emit('error', { message: 'Recipient not found' });
          return;
        }
        
        const messageData = {
          id: require('uuid').v4(),
          senderId: socket.userId,
          senderName: `${socket.user.firstName} ${socket.user.lastName}`,
          recipientId,
          message,
          appointmentId,
          timestamp: new Date(),
          read: false
        };
        
        // Send message to recipient
        io.to(`user_${recipientId}`).emit('message:received', messageData);
        
        // Confirm to sender
        socket.emit('message:sent', messageData);
        
      } catch (error) {
        console.error('Message send error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle typing indicators
    socket.on('typing:start', (data) => {
      const { recipientId } = data;
      io.to(`user_${recipientId}`).emit('typing:start', {
        userId: socket.userId,
        userName: `${socket.user.firstName} ${socket.user.lastName}`
      });
    });

    socket.on('typing:stop', (data) => {
      const { recipientId } = data;
      io.to(`user_${recipientId}`).emit('typing:stop', {
        userId: socket.userId
      });
    });

    // Handle staff availability updates
    socket.on('staff:availability:update', async (data) => {
      try {
        if (socket.user.role !== 'staff' && socket.user.role !== 'admin') {
          socket.emit('error', { message: 'Permission denied' });
          return;
        }
        
        const { isAvailable, status } = data;
        
        // Update user status
        await User.findByIdAndUpdate(socket.userId, {
          'status.isAvailable': isAvailable,
          'status.currentStatus': status,
          'status.lastUpdated': new Date()
        });
        
        const updateData = {
          staffId: socket.userId,
          staffName: `${socket.user.firstName} ${socket.user.lastName}`,
          isAvailable,
          status,
          timestamp: new Date()
        };
        
        // Notify admins and other staff
        io.to('admin_room').emit('staff:availability:changed', updateData);
        io.to('staff_room').emit('staff:availability:changed', updateData);
        
      } catch (error) {
        console.error('Staff availability update error:', error);
        socket.emit('error', { message: 'Failed to update availability' });
      }
    });

    // Handle dashboard data requests
    socket.on('dashboard:subscribe', () => {
      if (socket.user.role === 'admin') {
        socket.join('dashboard_updates');
        socket.emit('dashboard:subscribed', { message: 'Subscribed to dashboard updates' });
      } else {
        socket.emit('error', { message: 'Permission denied' });
      }
    });

    socket.on('dashboard:unsubscribe', () => {
      socket.leave('dashboard_updates');
      socket.emit('dashboard:unsubscribed', { message: 'Unsubscribed from dashboard updates' });
    });

    // Handle user status updates
    socket.on('user:status:update', (data) => {
      const { status } = data; // 'online', 'away', 'busy', 'offline'
      
      connectedUsers.set(socket.userId, {
        ...connectedUsers.get(socket.userId),
        status,
        lastActivity: new Date()
      });
      
      // Broadcast status to relevant users
      socket.broadcast.emit('user:status:changed', {
        userId: socket.userId,
        userName: `${socket.user.firstName} ${socket.user.lastName}`,
        status,
        timestamp: new Date()
      });
    });

    // Handle disconnection
    socket.on('disconnect', (reason) => {
      console.log(`User ${socket.user.firstName} ${socket.user.lastName} disconnected: ${reason}`);
      
      // Remove from connected users
      connectedUsers.delete(socket.userId);
      
      // Broadcast offline status
      socket.broadcast.emit('user:status:changed', {
        userId: socket.userId,
        userName: `${socket.user.firstName} ${socket.user.lastName}`,
        status: 'offline',
        timestamp: new Date()
      });
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  // Periodic cleanup of inactive connections (skip in test environment)
  if (process.env.NODE_ENV !== 'test') {
    setInterval(() => {
      const now = new Date();
      const timeout = 30 * 60 * 1000; // 30 minutes
      
      for (const [userId, userData] of connectedUsers.entries()) {
        if (now - userData.lastActivity > timeout) {
          connectedUsers.delete(userId);
        }
      }
    }, 5 * 60 * 1000); // Check every 5 minutes
  }

  return io;
};

// Helper functions for external use
const emitToUser = (io, userId, event, data) => {
  io.to(`user_${userId}`).emit(event, data);
};

const emitToRole = (io, role, event, data) => {
  io.to(`role_${role}`).emit(event, data);
};

const emitToStaff = (io, event, data) => {
  io.to('staff_room').emit(event, data);
};

const emitToAdmins = (io, event, data) => {
  io.to('admin_room').emit(event, data);
};

const emitDashboardUpdate = (io, data) => {
  io.to('dashboard_updates').emit('dashboard:update', data);
};

const getConnectedUsers = () => {
  return Array.from(connectedUsers.values()).map(userData => ({
    userId: userData.user._id,
    name: `${userData.user.firstName} ${userData.user.lastName}`,
    role: userData.user.role,
    status: userData.status || 'online',
    connectedAt: userData.connectedAt,
    lastActivity: userData.lastActivity || userData.connectedAt
  }));
};

const isUserOnline = (userId) => {
  return connectedUsers.has(userId.toString());
};

module.exports = {
  initializeSocket,
  emitToUser,
  emitToRole,
  emitToStaff,
  emitToAdmins,
  emitDashboardUpdate,
  getConnectedUsers,
  isUserOnline
};