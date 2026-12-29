const Workstation = require('../models/Workstation');
const Ticket = require('../models/Ticket');
const { recordAudit } = require('../middleware/auditLog');

// @desc    Update PC status (Working / Needs Repair / Fixed) with optional descriptive note
// @route   POST /api/tickets/pc/:pcId/status
// @access  Public / Protected
const updatePcStatus = async (req, res, next) => {
  try {
    const { pcId } = req.params;
    const { status, title, description, reportedBy, role } = req.body;

    const validStatuses = ['Working', 'Needs Repair', 'Fixed'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const workstation = await Workstation.findOne({ pcId });
    if (!workstation) {
      return res.status(404).json({ success: false, message: `Workstation ${pcId} not found.` });
    }

    const previousStatus = workstation.status;
    workstation.status = status;

    // If student/staff leaves a note along with status update
    if (description && description.trim()) {
      workstation.notes.unshift({
        title: title ? title.trim() : `Status changed to ${status}`,
        description: description.trim(),
        previousStatus,
        newStatus: status,
        reportedBy: reportedBy || req.user?.name || 'Anonymous Member',
        role: role || req.user?.role || 'student',
        createdAt: new Date(),
      });
    }

    // If status became "Needs Repair", and the seat was claimed, warn or notify
    let seatingNotice = null;
    if (status === 'Needs Repair' && workstation.allocatedTo?.tag) {
      seatingNotice = `Warning: Workstation ${pcId} is claimed by [${workstation.allocatedTo.tag}]. For exams, student will need reallocation to a verified working PC.`;
    }

    await workstation.save();

    return res.status(200).json({
      success: true,
      message: `Workstation ${pcId} status updated from '${previousStatus}' to '${status}'.`,
      seatingNotice,
      workstation,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a custom descriptive note explaining exact problem or fix
// @route   POST /api/tickets/pc/:pcId/note
// @access  Public / Protected
const addPcNote = async (req, res, next) => {
  try {
    const { pcId } = req.params;
    const { title, description, newStatus, reportedBy, role } = req.body;

    if (!description || !description.trim()) {
      return res.status(400).json({
        success: false,
        message: 'A descriptive note explaining the exact problem or fix is required.',
      });
    }

    const workstation = await Workstation.findOne({ pcId });
    if (!workstation) {
      return res.status(404).json({ success: false, message: `Workstation ${pcId} not found.` });
    }

    const previousStatus = workstation.status;
    const canChangeStatus = ['staff', 'teacher', 'admin'].includes(req.user?.role);
    const validNewStatus =
      canChangeStatus && ['Working', 'Needs Repair', 'Fixed'].includes(newStatus)
        ? newStatus
        : null;
    if (validNewStatus) {
      workstation.status = validNewStatus;
    }

    const note = {
      title: title ? title.trim() : (validNewStatus ? `Status updated to ${validNewStatus}` : 'Hardware Maintenance Note'),
      description: description.trim(),
      previousStatus,
      newStatus: validNewStatus || previousStatus,
      reportedBy: reportedBy || req.user?.name || 'Academic Lab User',
      role: role || req.user?.role || 'student',
      createdAt: new Date(),
    };

    workstation.notes.unshift(note);
    await workstation.save();

    await recordAudit({
      req,
      action: validNewStatus ? 'ticket.status_changed' : 'ticket.note_added',
      targetType: 'workstation',
      targetId: pcId,
      details: `${previousStatus} → ${workstation.status}${description.trim() ? ` | ${description.trim()}` : ''}`.slice(0, 500),
    });

    return res.status(201).json({
      success: true,
      message: `Descriptive note successfully logged for workstation ${pcId}.`,
      note,
      currentStatus: workstation.status,
      workstation,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get ticket & notes history for a specific PC
// @route   GET /api/tickets/pc/:pcId
// @access  Public
const getPcTickets = async (req, res, next) => {
  try {
    const { pcId } = req.params;
    const workstation = await Workstation.findOne({ pcId });

    if (!workstation) {
      return res.status(404).json({ success: false, message: `Workstation ${pcId} not found.` });
    }

    return res.status(200).json({
      success: true,
      pcId: workstation.pcId,
      status: workstation.status,
      allocatedTo: workstation.allocatedTo,
      count: workstation.notes.length,
      notes: workstation.notes,
    });
  } catch (error) {
    next(error);
  }
};

const toClient = (t) => ({
  dbId: String(t._id),
  id: `TCK-${String(t._id).slice(-6).toUpperCase()}`,
  workstationId: t.pcId,
  category: t.category,
  priority: t.priority,
  title: t.title,
  description: t.description,
  status: t.status,
  notes: t.notes,
  reporter: t.reporterName,
  assignedTo: 'Unassigned',
  createdAt: t.createdAt,
});

// GET /api/tickets  (students see only their own)
const getAllTickets = async (req, res, next) => {
  try {
    const query = req.user.role === 'student' ? { reportedBy: req.user._id } : {};
    const tickets = await Ticket.find(query).sort({ createdAt: -1 });
    return res.json({ success: true, tickets: tickets.map(toClient) });
  } catch (error) {
    next(error);
  }
};

// POST /api/tickets  (any logged-in user)
const createTicket = async (req, res, next) => {
  try {
    const { workstationId, category, priority, title, description } = req.body;
    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Title is required.' });
    }
    if (!(await Workstation.exists({ pcId: String(workstationId) }))) {
      return res.status(404).json({ success: false, message: 'Workstation not found.' });
    }
    const ticket = await Ticket.create({
      pcId: workstationId,
      category,
      priority,
      title,
      description,
      reportedBy: req.user._id,
      reporterName: req.user.name,
    });
    await recordAudit({
      req,
      action: 'ticket.created',
      targetType: 'ticket',
      targetId: String(ticket._id),
      details: `${ticket.pcId} | ${ticket.status}`,
    });
    return res.status(201).json({ success: true, ticket: toClient(ticket) });
  } catch (error) {
    if (error.name === 'ValidationError') error.status = 400;
    next(error);
  }
};

// PATCH /api/tickets/:id  (staff, teacher, admin)
const updateTicket = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    if (status) ticket.status = status;
    if (notes) ticket.notes = notes;
    await ticket.save();

    // Keep the PC health in step with its open tickets
    if (ticket.status === 'in_progress') {
      await Workstation.updateOne({ pcId: ticket.pcId }, { status: 'Needs Repair' });
    } else if (ticket.status === 'resolved') {
      const stillOpen = await Ticket.exists({ pcId: ticket.pcId, status: { $ne: 'resolved' } });
      if (!stillOpen) await Workstation.updateOne({ pcId: ticket.pcId }, { status: 'Fixed' });
    }
    await recordAudit({
      req,
      action: 'ticket.status_changed',
      targetType: 'ticket',
      targetId: String(ticket._id),
      details: `${ticket.pcId} | ${ticket.status}`,
    });
    return res.json({ success: true, ticket: toClient(ticket) });
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') error.status = 400;
    next(error);
  }
};

module.exports = {
  updatePcStatus,
  addPcNote,
  getPcTickets,
  getAllTickets,
  createTicket,
  updateTicket,
};
