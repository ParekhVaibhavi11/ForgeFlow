const express = require('express');
const router = express.Router();
const woController = require('./wo.controller');
const authMiddleware = require('../../middlewares/authMiddleware');

router.use(authMiddleware);

router.get('/', woController.listWorkOrders);
router.patch('/:id/status', woController.updateWorkOrderStatus);
router.patch('/:id/assign', woController.assignOperator);
router.post('/:id/comments', woController.addComment);

module.exports = router;
