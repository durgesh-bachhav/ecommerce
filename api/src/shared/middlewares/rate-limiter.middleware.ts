import rateLimit from 'express-rate-limit'

export const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { status: 'failure', message: 'Too many login attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
})

export const registerLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 3,
  message: { status: 'failure', message: 'Too many registration attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
})

export const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: { status: 'failure', message: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
})

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: { status: 'failure', message: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
})
