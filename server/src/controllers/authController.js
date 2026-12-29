const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const getJwtSecret = require('../config/jwtSecret');
const { recordAudit } = require('../middleware/auditLog');
const { sendResetEmail } = require('../utils/sendEmail');

const VALID_ROLES = ['student', 'teacher', 'staff', 'admin'];
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      studentId: user.studentId,
      batch: user.batch,
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

// @desc    Register a new student user
// @route   POST /api/auth/register | POST /api/auth/signup
// @access  Public
const register = async (req, res, next) => {
  try {
    // Public signup always creates a Student account. Privileged roles are
    // granted only by seeding or by an admin via PATCH /api/auth/users/:id/role.
    const { name, email, password, studentId, batch, department } = req.body;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !EMAIL_REGEX.test(email.trim()) ||
      password.length < 6
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid name, email, and password (at least 6 characters).',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'A user with this university email already exists.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'student',
      studentId: studentId ? String(studentId).trim() : '',
      batch: batch ? String(batch).trim() : '',
      department: department ? String(department).trim() : 'Computer Science & Engineering',
    });

    await recordAudit({
      req,
      action: 'user.registered',
      targetType: 'user',
      targetId: user._id,
      details: `Self-registration created role: ${user.role}`,
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        batch: user.batch,
        seatingTag: user.studentId && user.batch ? `${user.studentId}-${user.batch}` : '',
        department: user.department,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !EMAIL_REGEX.test(email.trim()) ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email and password.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your email and password.',
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        batch: user.batch,
        seatingTag: user.studentId && user.batch ? `${user.studentId}-${user.batch}` : '',
        department: user.department,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Request password reset token
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (user) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
      const expiryMinutes = Math.max(Number(process.env.RESET_TOKEN_EXPIRES_MINUTES) || 15, 1);

      user.resetPasswordToken = hashedToken;
      user.resetPasswordExpires = new Date(Date.now() + expiryMinutes * 60 * 1000);
      await user.save({ validateBeforeSave: false });

      const baseUrl = (
        process.env.CLIENT_URL ||
        process.env.CORS_ORIGIN ||
        'http://localhost:5173'
      ).replace(/\/$/, '');
      const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;

      try {
        await sendResetEmail({ to: user.email, name: user.name, resetUrl });
      } catch (mailError) {
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        await user.save({ validateBeforeSave: false });
        return next(mailError);
      }

      await recordAudit({
        req,
        action: 'password.reset_requested',
        targetType: 'user',
        targetId: user._id,
        details: `Password reset requested for ${user.email}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'If an account with that email exists, password reset instructions have been sent.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password using token
// @route   POST /api/auth/reset-password | POST /api/auth/reset-password/:token
// @access  Public
const resetPassword = async (req, res, next) => {
  try {
    const rawToken = req.params.token || req.body.token;
    const newPassword = req.body.password || req.body.newPassword;

    if (typeof rawToken !== 'string' || !rawToken.trim()) {
      return res.status(400).json({
        success: false,
        message: 'A valid password reset token is required.',
      });
    }

    if (typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters.',
      });
    }

    const hashedToken = crypto.createHash('sha256').update(rawToken.trim()).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token.',
      });
    }

    user.password = newPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    await recordAudit({
      req,
      action: 'password.reset_completed',
      targetType: 'user',
      targetId: user._id,
      details: `Password reset completed for ${user.email}`,
    });

    return res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. You may now sign in.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        batch: user.batch,
        seatingTag: user.studentId && user.batch ? `${user.studentId}-${user.batch}` : '',
        department: user.department,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (for seating allocation & directory)
// @route   GET /api/auth/users
// @access  Private (Teacher/Staff/Admin)
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ name: 1 });
    return res.status(200).json({
      success: true,
      count: users.length,
      users: users.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        studentId: u.studentId,
        batch: u.batch,
        seatingTag: u.studentId && u.batch ? `${u.studentId}-${u.batch}` : '',
      })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a user's role (admin only)
// @route   PATCH /api/auth/users/:id/role
// @access  Private (Admin)
const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`,
      });
    }

    if (String(req.user._id) === String(id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role.',
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.role === 'admin' && role !== 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Cannot demote the last administrator.',
        });
      }
    }

    const previousRole = user.role;
    user.role = role;
    await user.save();

    await recordAudit({
      req,
      action: 'role.changed',
      targetType: 'user',
      targetId: user._id,
      details: `${previousRole} → ${role} (${user.email})`,
    });

    return res.status(200).json({
      success: true,
      message: `Role updated from ${previousRole} to ${role}.`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        batch: user.batch,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  forgotPassword,
  resetPassword,
  getMe,
  getUsers,
  updateUserRole,
};
