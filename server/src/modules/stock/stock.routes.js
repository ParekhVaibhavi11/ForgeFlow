const express = require('express');
const router = express.Router();
const stockController = require('./stock.controller');
const authMiddleware = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(authMiddleware);

// Products
router.get('/products', stockController.listProducts);
router.get('/products/:id', stockController.getProductById);
router.post('/products', roleMiddleware('INVENTORY_MANAGER'), stockController.createProduct);
router.put('/products/:id', roleMiddleware('INVENTORY_MANAGER'), stockController.updateProduct);
router.delete('/products/:id', roleMiddleware('INVENTORY_MANAGER'), stockController.deleteProduct);

// Stock Ledger & Adjustments
router.get('/ledger', stockController.listStockLedger);
router.post('/adjust', roleMiddleware('INVENTORY_MANAGER'), stockController.manualStockAdjustment);

module.exports = router;
