const express = require('express');
const router = express.Router();
const {
  updatePcStatus,
  addPcNote,
  getPcTickets,
  getAllTickets,
} = require('../controllers/ticketController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getAllTickets);
router.get('/pc/:pcId', getPcTickets);
// Only staff/teachers/admins may change workstation health (keeps 3D map trustworthy)
router.post('/pc/:pcId/status', protect, authorize('staff', 'teacher', 'admin'), updatePcStatus);
// Students may report issues via notes, but cannot change PC status (enforced in controller)
router.post('/pc/:pcId/note', protect, addPcNote);

module.exports = router;
