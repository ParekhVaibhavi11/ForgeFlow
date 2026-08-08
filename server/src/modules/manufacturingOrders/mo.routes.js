const express = require('express');
const router = express.Router();
const moController = require('./mo.controller');
const authMiddleware = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(authMiddleware);

router.get('/', moController.listManufacturingOrders);
router.get('/:id', moController.getManufacturingOrderById);
router.post('/', roleMiddleware('MANUFACTURING_MANAGER'), moController.createManufacturingOrder);
router.patch('/:id/state', roleMiddleware('MANUFACTURING_MANAGER'), moController.updateManufacturingOrderState);

module.exports = router;
