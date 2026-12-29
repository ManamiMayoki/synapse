const AuditLog = require('../models/AuditLog');

// Fail-open: an audit write error must never break the primary operation.
const recordAudit = async ({
  req,
  action,
  targetType = 'system',
  targetId = '',
  details = '',
}) => {
  try {
    await AuditLog.create({
      actorId: String(req?.user?._id || req?.user?.id || 'anonymous'),
      actorName: req?.user?.name || 'Anonymous',
      actorEmail: req?.user?.email || '',
      actorRole: req?.user?.role || 'anonymous',
      action,
      targetType,
      targetId: String(targetId),
      details: String(details).slice(0, 500),
    });
  } catch (error) {
    console.error('[Audit Error] Failed to record audit event:', error.message);
  }
};

module.exports = { recordAudit };
