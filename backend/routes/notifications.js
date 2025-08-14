const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const Notification = require('../models/NotificationSystem');
const { emitToUser } = require('../socket/socketHandler');
const { v4: uuidv4 } = require('uuid');

// Get user notifications
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, type, unreadOnly } = req.query;
    const skip = (page - 1) * limit;
    
    let query = { 'recipient.userId': req.user.id };
    
    if (status) {
      query['channels.inApp.status'] = status;
    }
    
    if (type) {
      query.type = type;
    }
    
    if (unreadOnly === 'true') {
      query['channels.inApp.status'] = { $ne: 'read' };
    }
    
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select({
        notificationId: 1,
        'content.title': 1,
        'content.message': 1,
        type: 1,
        category: 1,
        priority: 1,
        'channels.inApp.status': 1,
        'channels.inApp.readAt': 1,
        'context.entityType': 1,
        'context.entityId': 1,
        createdAt: 1
      });
    
    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({
      'recipient.userId': req.user.id,
      'channels.inApp.status': { $ne: 'read' }
    });
    
    res.json({
      success: true,
      data: {
        notifications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        },
        unreadCount
      }
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Mark notification as read
router.patch('/:notificationId/read', authenticateToken, async (req, res) => {
  try {
    const notification = await Notification.findOne({
      notificationId: req.params.notificationId,
      'recipient.userId': req.user.id
    });
    
    if (!notification) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }
    
    notification.markAsOpened('inApp');
    await notification.save();
    
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Mark all notifications as read
router.patch('/mark-all-read', authenticateToken, async (req, res) => {
  try {
    await Notification.updateMany(
      {
        'recipient.userId': req.user.id,
        'channels.inApp.status': { $ne: 'read' }
      },
      {
        $set: {
          'channels.inApp.status': 'read',
          'channels.inApp.readAt': new Date()
        }
      }
    );
    
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications as read error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Delete notification
router.delete('/:notificationId', authenticateToken, async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      notificationId: req.params.notificationId,
      'recipient.userId': req.user.id
    });
    
    if (!notification) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }
    
    res.json({ success: true, message: 'Notification deleted' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Clear all notifications
router.delete('/clear-all', authenticateToken, async (req, res) => {
  try {
    await Notification.deleteMany({ 'recipient.userId': req.user.id });
    res.json({ success: true, message: 'All notifications cleared' });
  } catch (error) {
    console.error('Clear all notifications error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Create real-time notification (for testing or manual creation)
router.post('/create', authenticateToken, async (req, res) => {
  try {
    const { title, message, type = 'custom', priority = 'normal', targetUserId } = req.body;
    
    if (!title || !message) {
      return res.status(400).json({ success: false, error: 'Title and message are required' });
    }
    
    const userId = targetUserId || req.user.id;
    
    const notification = new Notification({
      notificationId: uuidv4(),
      recipient: {
        userId,
        userRole: req.user.role
      },
      content: {
        title,
        message
      },
      type,
      category: 'informational',
      priority,
      channels: {
        inApp: {
          enabled: true,
          status: 'delivered',
          deliveredAt: new Date()
        }
      },
      context: {
        source: 'manual',
        triggeredBy: req.user.id
      }
    });
    
    await notification.save();
    
    // Emit real-time notification via WebSocket
    const io = req.app.get('io');
    if (io) {
      emitToUser(io, userId, 'notification:new', {
        notificationId: notification.notificationId,
        title: notification.content.title,
        message: notification.content.message,
        type: notification.type,
        priority: notification.priority,
        createdAt: notification.createdAt
      });
    }
    
    res.status(201).json({
      success: true,
      data: {
        notificationId: notification.notificationId,
        message: 'Notification created and sent'
      }
    });
  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Get notification statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const stats = await Notification.aggregate([
      { $match: { 'recipient.userId': userId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          unread: {
            $sum: {
              $cond: [
                { $ne: ['$channels.inApp.status', 'read'] },
                1,
                0
              ]
            }
          },
          byType: {
            $push: {
              type: '$type',
              priority: '$priority'
            }
          }
        }
      }
    ]);
    
    const result = stats[0] || { total: 0, unread: 0, byType: [] };
    
    // Group by type
    const typeStats = result.byType.reduce((acc, item) => {
      acc[item.type] = (acc[item.type] || 0) + 1;
      return acc;
    }, {});
    
    res.json({
      success: true,
      data: {
        total: result.total,
        unread: result.unread,
        read: result.total - result.unread,
        byType: typeStats
      }
    });
  } catch (error) {
    console.error('Get notification stats error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;