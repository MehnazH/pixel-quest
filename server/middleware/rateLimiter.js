
import rateLimit from 'express-rate-limit'

// =====================================
// GENERAL API RATE LIMITER
// =====================================

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 300,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      'Too many requests. Please try again later.',
  },
})

// =====================================
// AUTHENTICATION RATE LIMITER
// =====================================

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 20,

  standardHeaders: true,
  legacyHeaders: false,

  skipSuccessfulRequests: true,

  message: {
    success: false,
    message:
      'Too many authentication attempts. Please try again after 15 minutes.',
  },
})

// =====================================
// SCORE SUBMISSION RATE LIMITER
// =====================================

export const scoreLimiter = rateLimit({
  windowMs: 60 * 1000,

  max: 60,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      'Too many score submissions. Please wait a minute before playing again.',
  },
})
