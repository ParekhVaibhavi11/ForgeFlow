const express = require('express');
const router = express.Router();
const analyticsController = require('./analytics.controller');
const authMiddleware = require('../../middlewares/authMiddleware');

router.use(authMiddleware);

router.get('/dashboard', analyticsController.getDashboardAnalytics);
router.get('/throughput', analyticsController.getThroughputAnalytics);
router.get('/delays', analyticsController.getDelayAnalytics);

module.exports = router;
