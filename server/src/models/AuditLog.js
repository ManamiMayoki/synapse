const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    actorId: { type: String, default: 'anonymous' },
    actorName: { type: String, default: 'Anonymous' },
    actorEmail: { type: String, default: '' },
    actorRole: { type: String, default: 'anonymous' },
    action: { type: String, required: true, trim: true },
    targetType: { type: String, default: 'system' },
    targetId: { type: String, default: '' },
    details: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
