const redis = require('redis');
const NodeCache = require('node-cache');

// Redis client configuration
let redisClient;
let isRedisConnected = false;

// Fallback to in-memory cache if Redis is not available
const memoryCache = new NodeCache({ stdTTL: 600 }); // 10 minutes default TTL

// Initialize Redis client
const initializeRedis = async () => {
  // Skip Redis in test environment
  if (process.env.NODE_ENV === 'test') {
    console.log('Skipping Redis connection in test environment');
    isRedisConnected = false;
    return;
  }
  
  try {
    redisClient = redis.createClient({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
    });

    redisClient.on('error', (err) => {
      console.warn('Redis connection error:', err.message);
      isRedisConnected = false;
    });

    redisClient.on('connect', () => {
      console.log('Redis connected successfully');
      isRedisConnected = true;
    });

    redisClient.on('disconnect', () => {
      console.warn('Redis disconnected');
      isRedisConnected = false;
    });

    await redisClient.connect();
  } catch (error) {
    console.warn('Failed to initialize Redis, falling back to memory cache:', error.message);
    isRedisConnected = false;
  }
};

// Cache operations
const cacheOperations = {
  async get(key) {
    try {
      if (isRedisConnected && redisClient) {
        const value = await redisClient.get(key);
        return value ? JSON.parse(value) : null;
      } else {
        return memoryCache.get(key) || null;
      }
    } catch (error) {
      console.warn('Cache get error:', error.message);
      return memoryCache.get(key) || null;
    }
  },

  async set(key, value, ttl = 600) {
    try {
      if (isRedisConnected && redisClient) {
        await redisClient.setEx(key, ttl, JSON.stringify(value));
      } else {
        memoryCache.set(key, value, ttl);
      }
    } catch (error) {
      console.warn('Cache set error:', error.message);
      memoryCache.set(key, value, ttl);
    }
  },

  async del(key) {
    try {
      if (isRedisConnected && redisClient) {
        await redisClient.del(key);
      } else {
        memoryCache.del(key);
      }
    } catch (error) {
      console.warn('Cache delete error:', error.message);
      memoryCache.del(key);
    }
  },

  async flush() {
    try {
      if (isRedisConnected && redisClient) {
        await redisClient.flushAll();
      } else {
        memoryCache.flushAll();
      }
    } catch (error) {
      console.warn('Cache flush error:', error.message);
      memoryCache.flushAll();
    }
  },

  async exists(key) {
    try {
      if (isRedisConnected && redisClient) {
        return await redisClient.exists(key);
      } else {
        return memoryCache.has(key);
      }
    } catch (error) {
      console.warn('Cache exists error:', error.message);
      return memoryCache.has(key);
    }
  }
};

// Cache middleware factory
const createCacheMiddleware = (options = {}) => {
  const {
    ttl = 600, // 10 minutes default
    keyGenerator = (req) => `${req.method}:${req.originalUrl}`,
    condition = () => true,
    skipCache = () => false
  } = options;

  return async (req, res, next) => {
    // Skip caching for non-GET requests by default
    if (req.method !== 'GET' || skipCache(req)) {
      return next();
    }

    // Check condition
    if (!condition(req)) {
      return next();
    }

    const cacheKey = keyGenerator(req);

    try {
      // Try to get from cache
      const cachedData = await cacheOperations.get(cacheKey);
      
      if (cachedData) {
        // Add cache headers
        res.set({
          'X-Cache': 'HIT',
          'X-Cache-Key': cacheKey,
          'Cache-Control': `public, max-age=${ttl}`
        });
        
        return res.json(cachedData);
      }

      // Store original json method
      const originalJson = res.json;
      
      // Override json method to cache the response
      res.json = function(data) {
        // Cache the response
        cacheOperations.set(cacheKey, data, ttl).catch(err => {
          console.warn('Failed to cache response:', err.message);
        });
        
        // Add cache headers
        res.set({
          'X-Cache': 'MISS',
          'X-Cache-Key': cacheKey,
          'Cache-Control': `public, max-age=${ttl}`
        });
        
        // Call original json method
        return originalJson.call(this, data);
      };

      next();
    } catch (error) {
      console.warn('Cache middleware error:', error.message);
      next();
    }
  };
};

// Predefined cache middleware for common use cases
const cacheMiddleware = {
  // Short cache for frequently changing data (5 minutes)
  short: createCacheMiddleware({ ttl: 300 }),
  
  // Medium cache for moderately changing data (10 minutes)
  medium: createCacheMiddleware({ ttl: 600 }),
  
  // Long cache for rarely changing data (1 hour)
  long: createCacheMiddleware({ ttl: 3600 }),
  
  // Very long cache for static data (24 hours)
  static: createCacheMiddleware({ ttl: 86400 }),
  
  // Custom cache with user-specific keys
  user: (ttl = 600) => createCacheMiddleware({
    ttl,
    keyGenerator: (req) => `user:${req.user?.id || 'anonymous'}:${req.method}:${req.originalUrl}`
  }),
  
  // Analytics cache with longer TTL
  analytics: createCacheMiddleware({
    ttl: 1800, // 30 minutes
    keyGenerator: (req) => `analytics:${req.originalUrl}:${JSON.stringify(req.query)}`
  }),
  
  // Dashboard cache
  dashboard: createCacheMiddleware({
    ttl: 900, // 15 minutes
    keyGenerator: (req) => `dashboard:${req.user?.role || 'guest'}:${req.originalUrl}`
  })
};

// Cache invalidation helpers
const invalidateCache = {
  async pattern(pattern) {
    try {
      if (isRedisConnected && redisClient) {
        const keys = await redisClient.keys(pattern);
        if (keys.length > 0) {
          await redisClient.del(keys);
        }
      } else {
        // For memory cache, we need to iterate through all keys
        const keys = memoryCache.keys();
        keys.forEach(key => {
          if (key.includes(pattern.replace('*', ''))) {
            memoryCache.del(key);
          }
        });
      }
    } catch (error) {
      console.warn('Cache invalidation error:', error.message);
    }
  },

  async user(userId) {
    await this.pattern(`user:${userId}:*`);
  },

  async analytics() {
    await this.pattern('analytics:*');
  },

  async dashboard() {
    await this.pattern('dashboard:*');
  },

  async all() {
    await cacheOperations.flush();
  }
};

// Performance monitoring
const cacheStats = {
  hits: 0,
  misses: 0,
  errors: 0,
  
  getStats() {
    const total = this.hits + this.misses;
    return {
      hits: this.hits,
      misses: this.misses,
      errors: this.errors,
      hitRate: total > 0 ? (this.hits / total * 100).toFixed(2) + '%' : '0%',
      total
    };
  },
  
  reset() {
    this.hits = 0;
    this.misses = 0;
    this.errors = 0;
  }
};

module.exports = {
  initializeRedis,
  cacheOperations,
  createCacheMiddleware,
  cacheMiddleware,
  invalidateCache,
  cacheStats,
  isRedisConnected: () => isRedisConnected
};