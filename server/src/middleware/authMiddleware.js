const jwt = require('jsonwebtoken');
const User = require('../models/User');
const getJwtSecret = require('../config/jwtSecret');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      // Dev demo tokens (e.g. synapse_jwt_staff_12345) allow role-based
      // evaluation without a live Mongo user record; disabled in production.
      if (token.startsWith('synapse_jwt_')) {
        if (process.env.NODE_ENV === 'production') {
          throw new Error('Demo tokens are not allowed in production');
        }
        const rawRole = token.replace('synapse_jwt_', '').split('_')[0];
        const demoRole = ['student', 'teacher', 'staff', 'admin'].includes(rawRole)
          ? rawRole
          : 'student';
        req.user = {
          id: 'usr_demo',
          name:
            demoRole === 'staff'
              ? 'Marcus Holloway'
              : demoRole === 'admin'
              ? 'Marufa'
              : 'Alex Vance',
          email: `${demoRole}@synapse.edu`,
          role: demoRole,
          studentId: 'CSE-2022-042',
          batch: '32',
        };
        return next();
      }

      const decoded = jwt.verify(token, getJwtSecret());

      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        if (process.env.NODE_ENV === 'production') {
          return res.status(401).json({
            success: false,
            error: 'Unauthorized',
            message: 'User associated with token no longer exists.',
          });
        }
        // Fallback for DB-free unit tests in dev/test mode
        req.user = {
          id: decoded.id || 'usr_demo',
          name: decoded.name || 'Academic User',
          email: decoded.email || 'user@synapse.edu',
          role: decoded.role || 'student',
          studentId: decoded.studentId || '364',
          batch: decoded.batch || '32',
        };
        return next();
      }

      req.user = user;
      return next();
    } catch (error) {
      console.warn('[Auth Middleware] Invalid token:', error.message);
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Token verification failed. Please sign in again.',
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'No authorization token provided in Bearer header.',
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User authentication required.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: `Role [${req.user.role}] is not permitted to perform this administrative action. Required: ${roles.join(', ')}`,
      });
    }

    next();
  };
};

module.exports = { protect, authenticate: protect, authorize };
