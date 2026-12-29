const AuditLog = require('../models/AuditLog');

// @desc    Get recent audit events (admin only)
// @route   GET /api/audit?limit=100&action=...&actorId=...
// @access  Private (Admin)
const getAuditLogs = async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 200);
    const query = {};
    if (req.query.action) query.action = String(req.query.action);
    if (req.query.actorId) query.actorId = String(req.query.actorId);

    const logs = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAuditLogs };
