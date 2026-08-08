const express = require('express');
const router = express.Router();
const reportsController = require('./reports.controller');
const authMiddleware = require('../../middlewares/authMiddleware');

router.use(authMiddleware);

router.get('/manufacturing-orders/export', reportsController.exportManufacturingOrders);
router.get('/stock-ledger/export', reportsController.exportStockLedger);
router.get('/my-work-log/export', reportsController.exportMyWorkLog);

module.exports = router;
