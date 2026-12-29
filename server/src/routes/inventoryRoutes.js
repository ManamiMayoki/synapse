const express = require('express');
const router = express.Router();
const {
  getInventory,
  getEcLabEquipment,
  addInventoryItem,
  updateTableEquipment,
} = require('../controllers/inventoryController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getInventory);
router.get('/ec-lab', getEcLabEquipment);
router.post('/', protect, authorize('staff', 'admin'), addInventoryItem);
router.put('/ec-lab/table/:tableId', protect, authorize('staff', 'teacher', 'admin'), updateTableEquipment);

module.exports = router;
