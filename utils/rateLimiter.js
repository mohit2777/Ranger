const rateLimit = require('express-rate-limit');
const logger = require('./logger');

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests',
    message: 'You have exceeded the rate limit. Please try again later.'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req, res) => {
    logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      error: 'Too many requests',
      message: 'You have exceeded the rate limit. Please try again later.',
      retryAfter: req.rateLimit.resetTime
    });
  }
});

// Strict rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  skipSuccessfulRequests: true, // Don't count successful requests
  message: {
    error: 'Too many login attempts',
    message: 'Too many failed login attempts. Please try again later.'
  },
  handler: (req, res) => {
    logger.warn(`Auth rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      error: 'Too many login attempts',
      message: 'Too many failed login attempts. Please try again later.',
      retryAfter: req.rateLimit.resetTime
    });
  }
});

// Message sending rate limiter
const messageLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // limit each IP to 30 messages per minute
  message: {
    error: 'Too many messages',
    message: 'You are sending messages too quickly. Please slow down.'
  },
  handler: (req, res) => {
    logger.warn(`Message rate limit exceeded for IP: ${req.ip}, Account: ${req.body.account_id}`);
    res.status(429).json({
      error: 'Too many messages',
      message: 'You are sending messages too quickly. Please slow down.',
      retryAfter: req.rateLimit.resetTime
    });
  }
});

// Webhook creation rate limiter
const webhookLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // limit each IP to 20 webhook operations per hour
  message: {
    error: 'Too many webhook operations',
    message: 'You have exceeded the webhook operation limit. Please try again later.'
  }
});

// Account creation rate limiter
const accountLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit each IP to 10 account creations per hour
  message: {
    error: 'Too many account operations',
    message: 'You have exceeded the account creation limit. Please try again later.'
  }
});

module.exports = {
  apiLimiter,
  authLimiter,
  messageLimiter,
  webhookLimiter,
  accountLimiter
};
