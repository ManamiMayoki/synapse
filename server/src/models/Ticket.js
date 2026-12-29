const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    pcId: { type: String, required: true },
    category: { type: String, default: 'Hardware' },
    priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    status: { type: String, enum: ['pending', 'in_progress', 'resolved'], default: 'pending' },
    notes: { type: String, maxlength: 2000, default: '' },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reporterName: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ticket', ticketSchema);
