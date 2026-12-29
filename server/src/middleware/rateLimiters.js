const rateLimit = require('express-rate-limit');

// Stricter limiter for brute-force targets (login / registration only).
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

module.exports = { authLimiter };
