const rateLimit = require('express-rate-limit');

// Stricter limiter for login and registration attempts.
// Successful logins don't count, so legitimate users are never locked out;
// repeated bad credentials or signup spam hit 429 after 10 attempts / 15 min.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    status: 429,
    message: 'Too many authentication attempts from this IP. Please try again in 15 minutes.',
  },
});

// Strict limiter for forgot-password / reset-password (counts every request
// so email flooding and token brute-forcing hit 429 promptly).
const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  message: {
    status: 429,
    message: 'Too many password reset requests from this IP. Please try again in 15 minutes.',
  },
});

module.exports = { authLimiter, passwordResetLimiter };
