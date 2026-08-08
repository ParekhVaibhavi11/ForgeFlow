const express = require('express');
const router = express.Router();

const authRoutes = require('../modules/auth/auth.routes');
const userRoutes = require('../modules/users/user.routes');
const stockRoutes = require('../modules/stock/stock.routes');
const bomRoutes = require('../modules/bom/bom.routes');
const workCenterRoutes = require('../modules/workCenters/workCenter.routes');
const moRoutes = require('../modules/manufacturingOrders/mo.routes');
const woRoutes = require('../modules/workOrders/wo.routes');
const analyticsRoutes = require('../modules/analytics/analytics.routes');
const reportsRoutes = require('../modules/reports/reports.routes');

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/stock', stockRoutes);
router.use('/bom', bomRoutes);
router.use('/work-centers', workCenterRoutes);
router.use('/manufacturing-orders', moRoutes);
router.use('/work-orders', woRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/reports', reportsRoutes);

module.exports = router;
