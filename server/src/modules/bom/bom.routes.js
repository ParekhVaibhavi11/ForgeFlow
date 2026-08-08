const express = require('express');
const router = express.Router();
const bomController = require('./bom.controller');
const authMiddleware = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(authMiddleware);

router.get('/', bomController.listBOMs);
router.get('/:id', bomController.getBOMById);
router.post('/', roleMiddleware('INVENTORY_MANAGER', 'MANUFACTURING_MANAGER'), bomController.createBOM);
router.put('/:id', roleMiddleware('INVENTORY_MANAGER', 'MANUFACTURING_MANAGER'), bomController.updateBOM);
router.patch('/:id/toggle-active', roleMiddleware('INVENTORY_MANAGER', 'MANUFACTURING_MANAGER'), bomController.toggleActiveBOM);

module.exports = router;
