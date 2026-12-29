const express = require('express');
const router = express.Router();
const { getRooms, getRoomDetails, seedRooms } = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getRooms);
router.get('/:roomId', getRoomDetails);
router.post('/seed', protect, authorize('admin'), seedRooms);

module.exports = router;
