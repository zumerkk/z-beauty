const express = require('express');
const { query, validationResult } = require('express-validator');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { asyncHandler, AppError, formatValidationErrors } = require('../middleware/errorHandler');
const moment = require('moment');

const router = express.Router();

// @desc    Get admin dashboard overview
// @route   GET /api/dashboard/overview
// @access  Private (Admin only)
router.get('/overview', authenticateToken, authorizeRoles('admin'), asyncHandler(async (req, res) => {
  const today = moment().startOf('day');
  const tomorrow = moment().add(1, 'day').startOf('day');
  const thisWeek = moment().startOf('week');
  const nextWeek = moment().add(1, 'week').startOf('week');
  const thisMonth = moment().startOf('month');
  const nextMonth = moment().add(1, 'month').startOf('month');
  const lastMonth = moment().subtract(1, 'month').startOf('month');
  const thisYear = moment().startOf('year');

  // Key Performance Indicators
  const [totalUsers, totalStaff, totalServices, totalAppointments] = await Promise.all([
    User.countDocuments({ role: 'customer', isActive: true }),
    User.countDocuments({ role: 'staff', isActive: true }),
    Service.countDocuments({ isActive: true }),
    Appointment.countDocuments()
  ]);

  // Today's statistics
  const todayStats = await Appointment.aggregate([
    {
      $match: {
        date: {
          $gte: today.toDate(),
          $lt: tomorrow.toDate()
        }
      }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        revenue: { $sum: '$price' }
      }
    }
  ]);

  // This week's statistics
  const weekStats = await Appointment.aggregate([
    {
      $match: {
        date: {
          $gte: thisWeek.toDate(),
          $lt: nextWeek.toDate()
        }
      }
    },
    {
      $group: {
        _id: null,
        totalAppointments: { $sum: 1 },
        totalRevenue: { $sum: '$price' },
        completedAppointments: {
          $sum: {
            $cond: [{ $eq: ['$status', 'completed'] }, 1, 0]
          }
        },
        cancelledAppointments: {
          $sum: {
            $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0]
          }
        }
      }
    }
  ]);

  // This month vs last month comparison
  const [thisMonthStats, lastMonthStats] = await Promise.all([
    Appointment.aggregate([
      {
        $match: {
          date: {
            $gte: thisMonth.toDate(),
            $lt: nextMonth.toDate()
          }
        }
      },
      {
        $group: {
          _id: null,
          appointments: { $sum: 1 },
          revenue: { $sum: '$price' },
          completed: {
            $sum: {
              $cond: [{ $eq: ['$status', 'completed'] }, 1, 0]
            }
          }
        }
      }
    ]),
    Appointment.aggregate([
      {
        $match: {
          date: {
            $gte: lastMonth.toDate(),
            $lt: thisMonth.toDate()
          }
        }
      },
      {
        $group: {
          _id: null,
          appointments: { $sum: 1 },
          revenue: { $sum: '$price' },
          completed: {
            $sum: {
              $cond: [{ $eq: ['$status', 'completed'] }, 1, 0]
            }
          }
        }
      }
    ])
  ]);

  // Calculate growth percentages
  const currentMonth = thisMonthStats[0] || { appointments: 0, revenue: 0, completed: 0 };
  const previousMonth = lastMonthStats[0] || { appointments: 0, revenue: 0, completed: 0 };
  
  const appointmentGrowth = previousMonth.appointments > 0 
    ? ((currentMonth.appointments - previousMonth.appointments) / previousMonth.appointments * 100).toFixed(1)
    : 0;
  
  const revenueGrowth = previousMonth.revenue > 0
    ? ((currentMonth.revenue - previousMonth.revenue) / previousMonth.revenue * 100).toFixed(1)
    : 0;

  // Recent appointments
  const recentAppointments = await Appointment.find({
    createdAt: { $gte: moment().subtract(7, 'days').toDate() }
  })
  .populate('customer', 'firstName lastName')
  .populate('staff', 'firstName lastName')
  .populate('service', 'name')
  .sort({ createdAt: -1 })
  .limit(10);

  // Top services this month
  const topServices = await Appointment.aggregate([
    {
      $match: {
        date: {
          $gte: thisMonth.toDate(),
          $lt: nextMonth.toDate()
        },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: '$service',
        count: { $sum: 1 },
        revenue: { $sum: '$price' }
      }
    },
    {
      $lookup: {
        from: 'services',
        localField: '_id',
        foreignField: '_id',
        as: 'serviceDetails'
      }
    },
    {
      $unwind: '$serviceDetails'
    },
    {
      $project: {
        name: '$serviceDetails.name',
        category: '$serviceDetails.category',
        count: 1,
        revenue: 1
      }
    },
    {
      $sort: { count: -1 }
    },
    {
      $limit: 5
    }
  ]);

  // Top performing staff
  const topStaff = await Appointment.aggregate([
    {
      $match: {
        date: {
          $gte: thisMonth.toDate(),
          $lt: nextMonth.toDate()
        },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: '$staff',
        appointments: { $sum: 1 },
        revenue: { $sum: '$price' },
        averageRating: { $avg: '$rating.score' }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'staffDetails'
      }
    },
    {
      $unwind: '$staffDetails'
    },
    {
      $project: {
        name: { $concat: ['$staffDetails.firstName', ' ', '$staffDetails.lastName'] },
        appointments: 1,
        revenue: 1,
        averageRating: { $ifNull: ['$averageRating', 0] }
      }
    },
    {
      $sort: { revenue: -1 }
    },
    {
      $limit: 5
    }
  ]);

  res.json({
    success: true,
    data: {
      kpis: {
        totalUsers,
        totalStaff,
        totalServices,
        totalAppointments
      },
      todayStats,
      weekStats: weekStats[0] || { totalAppointments: 0, totalRevenue: 0, completedAppointments: 0, cancelledAppointments: 0 },
      monthlyComparison: {
        current: currentMonth,
        previous: previousMonth,
        growth: {
          appointments: appointmentGrowth,
          revenue: revenueGrowth
        }
      },
      recentAppointments,
      topServices,
      topStaff
    }
  });
}));

// @desc    Get revenue analytics
// @route   GET /api/dashboard/revenue
// @access  Private (Admin only)
router.get('/revenue', authenticateToken, authorizeRoles('admin'), [
  query('period').optional().isIn(['week', 'month', 'quarter', 'year']).withMessage('Invalid period'),
  query('startDate').optional().isISO8601().withMessage('Invalid start date'),
  query('endDate').optional().isISO8601().withMessage('Invalid end date')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { period = 'month', startDate, endDate } = req.query;
  
  let dateRange = {};
  let groupBy = {};
  
  if (startDate && endDate) {
    dateRange = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  } else {
    const now = moment();
    switch (period) {
      case 'week':
        dateRange = {
          $gte: now.clone().subtract(12, 'weeks').startOf('week').toDate(),
          $lte: now.clone().endOf('week').toDate()
        };
        groupBy = {
          year: { $year: '$date' },
          week: { $week: '$date' }
        };
        break;
      case 'month':
        dateRange = {
          $gte: now.clone().subtract(12, 'months').startOf('month').toDate(),
          $lte: now.clone().endOf('month').toDate()
        };
        groupBy = {
          year: { $year: '$date' },
          month: { $month: '$date' }
        };
        break;
      case 'quarter':
        dateRange = {
          $gte: now.clone().subtract(8, 'quarters').startOf('quarter').toDate(),
          $lte: now.clone().endOf('quarter').toDate()
        };
        groupBy = {
          year: { $year: '$date' },
          quarter: { $ceil: { $divide: [{ $month: '$date' }, 3] } }
        };
        break;
      case 'year':
        dateRange = {
          $gte: now.clone().subtract(5, 'years').startOf('year').toDate(),
          $lte: now.clone().endOf('year').toDate()
        };
        groupBy = {
          year: { $year: '$date' }
        };
        break;
    }
  }

  // Revenue trend
  const revenueTrend = await Appointment.aggregate([
    {
      $match: {
        status: 'completed',
        date: dateRange
      }
    },
    {
      $group: {
        _id: groupBy,
        revenue: { $sum: '$price' },
        appointments: { $sum: 1 }
      }
    },
    {
      $sort: {
        '_id.year': 1,
        '_id.month': 1,
        '_id.quarter': 1,
        '_id.week': 1
      }
    }
  ]);

  // Revenue by service category
  const revenueByCategory = await Appointment.aggregate([
    {
      $match: {
        status: 'completed',
        date: dateRange
      }
    },
    {
      $lookup: {
        from: 'services',
        localField: 'service',
        foreignField: '_id',
        as: 'serviceDetails'
      }
    },
    {
      $unwind: '$serviceDetails'
    },
    {
      $group: {
        _id: '$serviceDetails.category',
        revenue: { $sum: '$price' },
        appointments: { $sum: 1 }
      }
    },
    {
      $sort: { revenue: -1 }
    }
  ]);

  // Revenue by staff
  const revenueByStaff = await Appointment.aggregate([
    {
      $match: {
        status: 'completed',
        date: dateRange
      }
    },
    {
      $group: {
        _id: '$staff',
        revenue: { $sum: '$price' },
        appointments: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'staffDetails'
      }
    },
    {
      $unwind: '$staffDetails'
    },
    {
      $project: {
        name: { $concat: ['$staffDetails.firstName', ' ', '$staffDetails.lastName'] },
        revenue: 1,
        appointments: 1
      }
    },
    {
      $sort: { revenue: -1 }
    }
  ]);

  // Total revenue summary
  const totalRevenue = await Appointment.aggregate([
    {
      $match: {
        status: 'completed',
        date: dateRange
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$price' },
        count: { $sum: 1 },
        average: { $avg: '$price' }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      period,
      dateRange: {
        start: dateRange.$gte,
        end: dateRange.$lte
      },
      revenueTrend,
      revenueByCategory,
      revenueByStaff,
      summary: totalRevenue[0] || { total: 0, count: 0, average: 0 }
    }
  });
}));

// @desc    Get appointment analytics
// @route   GET /api/dashboard/appointments
// @access  Private (Admin only)
router.get('/appointments', authenticateToken, authorizeRoles('admin'), [
  query('period').optional().isIn(['week', 'month', 'quarter', 'year']).withMessage('Invalid period')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatValidationErrors(errors.array())
    });
  }

  const { period = 'month' } = req.query;
  
  const now = moment();
  let dateRange = {};
  let groupBy = {};
  
  switch (period) {
    case 'week':
      dateRange = {
        $gte: now.clone().subtract(12, 'weeks').startOf('week').toDate(),
        $lte: now.clone().endOf('week').toDate()
      };
      groupBy = {
        year: { $year: '$date' },
        week: { $week: '$date' }
      };
      break;
    case 'month':
      dateRange = {
        $gte: now.clone().subtract(12, 'months').startOf('month').toDate(),
        $lte: now.clone().endOf('month').toDate()
      };
      groupBy = {
        year: { $year: '$date' },
        month: { $month: '$date' }
      };
      break;
    case 'quarter':
      dateRange = {
        $gte: now.clone().subtract(8, 'quarters').startOf('quarter').toDate(),
        $lte: now.clone().endOf('quarter').toDate()
      };
      groupBy = {
        year: { $year: '$date' },
        quarter: { $ceil: { $divide: [{ $month: '$date' }, 3] } }
      };
      break;
    case 'year':
      dateRange = {
        $gte: now.clone().subtract(5, 'years').startOf('year').toDate(),
        $lte: now.clone().endOf('year').toDate()
      };
      groupBy = {
        year: { $year: '$date' }
      };
      break;
  }

  // Appointment trends
  const appointmentTrends = await Appointment.aggregate([
    {
      $match: {
        date: dateRange
      }
    },
    {
      $group: {
        _id: {
          ...groupBy,
          status: '$status'
        },
        count: { $sum: 1 }
      }
    },
    {
      $group: {
        _id: {
          year: '$_id.year',
          month: '$_id.month',
          quarter: '$_id.quarter',
          week: '$_id.week'
        },
        total: { $sum: '$count' },
        statusBreakdown: {
          $push: {
            status: '$_id.status',
            count: '$count'
          }
        }
      }
    },
    {
      $sort: {
        '_id.year': 1,
        '_id.month': 1,
        '_id.quarter': 1,
        '_id.week': 1
      }
    }
  ]);

  // Status distribution
  const statusDistribution = await Appointment.aggregate([
    {
      $match: {
        date: dateRange
      }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);

  // Peak hours analysis
  const peakHours = await Appointment.aggregate([
    {
      $match: {
        date: dateRange,
        status: { $in: ['completed', 'confirmed', 'in-progress'] }
      }
    },
    {
      $addFields: {
        hour: {
          $hour: {
            $dateFromString: {
              dateString: {
                $concat: [
                  { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
                  'T',
                  '$startTime'
                ]
              }
            }
          }
        }
      }
    },
    {
      $group: {
        _id: '$hour',
        count: { $sum: 1 }
      }
    },
    {
      $sort: { '_id': 1 }
    }
  ]);

  // Day of week analysis
  const dayOfWeekAnalysis = await Appointment.aggregate([
    {
      $match: {
        date: dateRange,
        status: { $in: ['completed', 'confirmed', 'in-progress'] }
      }
    },
    {
      $group: {
        _id: { $dayOfWeek: '$date' },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { '_id': 1 }
    }
  ]);

  // Cancellation analysis
  const cancellationAnalysis = await Appointment.aggregate([
    {
      $match: {
        status: 'cancelled',
        date: dateRange
      }
    },
    {
      $group: {
        _id: '$cancellation.reason',
        count: { $sum: 1 }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);

  res.json({
    success: true,
    data: {
      period,
      appointmentTrends,
      statusDistribution,
      peakHours,
      dayOfWeekAnalysis,
      cancellationAnalysis
    }
  });
}));

// @desc    Get customer analytics
// @route   GET /api/dashboard/customers
// @access  Private (Admin only)
router.get('/customers', authenticateToken, authorizeRoles('admin'), asyncHandler(async (req, res) => {
  const now = moment();
  const thisMonth = now.clone().startOf('month');
  const lastMonth = now.clone().subtract(1, 'month').startOf('month');
  const thisYear = now.clone().startOf('year');

  // Customer growth
  const customerGrowth = await User.aggregate([
    {
      $match: {
        role: 'customer',
        createdAt: {
          $gte: now.clone().subtract(12, 'months').startOf('month').toDate()
        }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        newCustomers: { $sum: 1 }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1 }
    }
  ]);

  // Customer retention (customers with multiple appointments)
  const customerRetention = await Appointment.aggregate([
    {
      $match: {
        status: 'completed',
        date: {
          $gte: thisYear.toDate()
        }
      }
    },
    {
      $group: {
        _id: '$customer',
        appointmentCount: { $sum: 1 },
        totalSpent: { $sum: '$price' }
      }
    },
    {
      $group: {
        _id: {
          $switch: {
            branches: [
              { case: { $eq: ['$appointmentCount', 1] }, then: 'one-time' },
              { case: { $lte: ['$appointmentCount', 3] }, then: 'occasional' },
              { case: { $lte: ['$appointmentCount', 10] }, then: 'regular' },
              { case: { $gt: ['$appointmentCount', 10] }, then: 'loyal' }
            ],
            default: 'unknown'
          }
        },
        count: { $sum: 1 },
        averageSpent: { $avg: '$totalSpent' }
      }
    }
  ]);

  // Top customers by spending
  const topCustomers = await Appointment.aggregate([
    {
      $match: {
        status: 'completed',
        date: {
          $gte: thisYear.toDate()
        }
      }
    },
    {
      $group: {
        _id: '$customer',
        totalSpent: { $sum: '$price' },
        appointmentCount: { $sum: 1 },
        lastVisit: { $max: '$date' }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'customerDetails'
      }
    },
    {
      $unwind: '$customerDetails'
    },
    {
      $project: {
        name: { $concat: ['$customerDetails.firstName', ' ', '$customerDetails.lastName'] },
        email: '$customerDetails.email',
        totalSpent: 1,
        appointmentCount: 1,
        lastVisit: 1
      }
    },
    {
      $sort: { totalSpent: -1 }
    },
    {
      $limit: 10
    }
  ]);

  // Customer demographics
  const demographics = await User.aggregate([
    {
      $match: {
        role: 'customer',
        isActive: true
      }
    },
    {
      $group: {
        _id: {
          gender: '$gender',
          ageGroup: {
            $switch: {
              branches: [
                {
                  case: {
                    $lt: [
                      { $subtract: [new Date(), '$dateOfBirth'] },
                      631152000000 // 20 years in milliseconds
                    ]
                  },
                  then: 'under-20'
                },
                {
                  case: {
                    $lt: [
                      { $subtract: [new Date(), '$dateOfBirth'] },
                      946080000000 // 30 years in milliseconds
                    ]
                  },
                  then: '20-29'
                },
                {
                  case: {
                    $lt: [
                      { $subtract: [new Date(), '$dateOfBirth'] },
                      1261440000000 // 40 years in milliseconds
                    ]
                  },
                  then: '30-39'
                },
                {
                  case: {
                    $lt: [
                      { $subtract: [new Date(), '$dateOfBirth'] },
                      1576800000000 // 50 years in milliseconds
                    ]
                  },
                  then: '40-49'
                }
              ],
              default: '50+'
            }
          }
        },
        count: { $sum: 1 }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      customerGrowth,
      customerRetention,
      topCustomers,
      demographics
    }
  });
}));

// @desc    Get real-time statistics
// @route   GET /api/dashboard/realtime
// @access  Private (Admin only)
router.get('/realtime', authenticateToken, authorizeRoles('admin'), asyncHandler(async (req, res) => {
  const today = moment().startOf('day');
  const tomorrow = moment().add(1, 'day').startOf('day');
  const now = new Date();

  // Current active appointments (in-progress)
  const activeAppointments = await Appointment.countDocuments({
    status: 'in-progress'
  });

  // Today's appointments by status
  const todayAppointments = await Appointment.aggregate([
    {
      $match: {
        date: {
          $gte: today.toDate(),
          $lt: tomorrow.toDate()
        }
      }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  // Pending appointments requiring attention
  const pendingAppointments = await Appointment.countDocuments({
    status: 'pending',
    date: { $gte: today.toDate() }
  });

  // Staff currently working
  const workingStaff = await Appointment.aggregate([
    {
      $match: {
        date: {
          $gte: today.toDate(),
          $lt: tomorrow.toDate()
        },
        status: { $in: ['confirmed', 'in-progress'] }
      }
    },
    {
      $group: {
        _id: '$staff'
      }
    },
    {
      $count: 'workingStaff'
    }
  ]);

  // Recent activity (last 24 hours)
  const recentActivity = await Appointment.find({
    $or: [
      { createdAt: { $gte: moment().subtract(24, 'hours').toDate() } },
      { updatedAt: { $gte: moment().subtract(24, 'hours').toDate() } }
    ]
  })
  .populate('customer', 'firstName lastName')
  .populate('staff', 'firstName lastName')
  .populate('service', 'name')
  .sort({ updatedAt: -1 })
  .limit(20)
  .select('status date startTime customer staff service createdAt updatedAt');

  // Today's revenue
  const todayRevenue = await Appointment.aggregate([
    {
      $match: {
        date: {
          $gte: today.toDate(),
          $lt: tomorrow.toDate()
        },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$price' }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      activeAppointments,
      todayAppointments,
      pendingAppointments,
      workingStaff: workingStaff[0]?.workingStaff || 0,
      todayRevenue: todayRevenue[0]?.total || 0,
      recentActivity,
      lastUpdated: now
    }
  });
}));

module.exports = router;