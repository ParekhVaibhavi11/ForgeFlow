const express = require('express');
const router = express.Router();
const workCenterController = require('./workCenter.controller');
const authMiddleware = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(authMiddleware);

router.get('/', workCenterController.listWorkCenters);
router.get('/utilization', workCenterController.getWorkCenterUtilization);
router.get('/:id', workCenterController.getWorkCenterById);
router.post('/', roleMiddleware('MANUFACTURING_MANAGER'), workCenterController.createWorkCenter);
router.put('/:id', roleMiddleware('MANUFACTURING_MANAGER'), workCenterController.updateWorkCenter);

module.exports = router;
