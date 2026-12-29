const jwt = require('jsonwebtoken');
const User = require('../models/User');
const getJwtSecret = require('../config/jwtSecret');
const { recordAudit } = require('../middleware/auditLog');

const VALID_ROLES = ['student', 'teacher', 'staff', 'admin'];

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

// @desc    Register a new user
// @route   POST /api/auth/register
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
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      });
    }

    const userExists = await User.findOne({ email: email.toLowerCase().trim() });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'A user with this university email already exists.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'student',
      studentId: studentId ? String(studentId).trim() : '',
      batch: batch ? String(batch).trim() : '',
      department: department || 'Computer Science & Engineering',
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
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.',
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

// @desc    Get all users (for seating allocation selection)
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

module.exports = { register, login, getMe, getUsers, updateUserRole };
