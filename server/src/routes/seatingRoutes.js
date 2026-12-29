const express = require('express');
const router = express.Router();
const {
  claimSeat,
  vacateSeat,
  getUnallocatedSeats,
  teacherRandomReallocate,
  teacherManualAllocate,
  resetAllocations,
} = require('../controllers/seatingController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Student Seating Claim & Vacate
router.post('/claim', protect, claimSeat);
router.post('/vacate', protect, vacateSeat);

// Unallocated Tracker for day-one latecomers
router.get('/unallocated/:roomId', getUnallocatedSeats);

// Teacher Exam Override Endpoints (for teachers, staff, and admin)
router.post('/exam-reallocate', protect, authorize('teacher', 'staff', 'admin'), teacherRandomReallocate);
router.post('/manual-allocate', protect, authorize('teacher', 'staff', 'admin'), teacherManualAllocate);
router.post('/reset/:roomId', protect, authorize('teacher', 'staff', 'admin'), resetAllocations);

module.exports = router;
