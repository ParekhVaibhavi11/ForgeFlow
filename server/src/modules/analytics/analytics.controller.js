const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const prisma = require('../../config/db');

const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const [
    totalMOs,
    completedMOs,
    inProgressMOs,
    totalProducts,
    lowStockProducts,
    workCenters,
    recentMOs
  ] = await Promise.all([
    prisma.manufacturingOrder.count(),
    prisma.manufacturingOrder.count({ where: { state: 'DONE' } }),
    prisma.manufacturingOrder.count({ where: { state: 'IN_PROGRESS' } }),
    prisma.product.count(),
    prisma.product.findMany({
      where: {
        currentStock: { lte: prisma.product.fields.reorderLevel }
      }
    }),
    prisma.workCenter.findMany({
      include: {
        workOrders: {
          select: { status: true, actualDurationMinutes: true, plannedDurationMinutes: true }
        }
      }
    }),
    prisma.manufacturingOrder.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        product: { select: { name: true, sku: true } },
        workOrders: { select: { status: true } }
      }
    })
  ]);

  // Delayed MOs calculation
  const allMos = await prisma.manufacturingOrder.findMany({
    select: { id: true, deadline: true, state: true }
  });
  const delayedMOs = allMos.filter(mo => new Date() > new Date(mo.deadline) && mo.state !== 'DONE' && mo.state !== 'CANCELED').length;

  // Resource utilization mapping
  const resourceUtilization = workCenters.map(wc => {
    const totalMinutesLogged = wc.workOrders.reduce((sum, wo) => sum + (wo.actualDurationMinutes || wo.plannedDurationMinutes || 0), 0);
    const capacity = wc.capacityPerDay || 480;
    return {
      workCenterName: wc.name,
      code: wc.code,
      totalMinutesLogged,
      capacityPerDay: capacity,
      utilizationPercentage: Math.min(100, Math.round((totalMinutesLogged / capacity) * 100))
    };
  });

  return ApiResponse.success(res, 'Analytics aggregated successfully', {
    kpis: {
      totalMOs,
      completedMOs,
      inProgressMOs,
      delayedMOs,
      totalProducts,
      lowStockCount: lowStockProducts.length
    },
    resourceUtilization,
    recentMOs
  });
});

const getThroughputAnalytics = asyncHandler(async (req, res) => {
  // Aggregate completed MOs over time
  const mos = await prisma.manufacturingOrder.findMany({
    where: { state: 'DONE' },
    select: { updatedAt: true, quantity: true }
  });

  // Group by Date (YYYY-MM-DD)
  const dateMap = {};
  mos.forEach(mo => {
    const dateStr = new Date(mo.updatedAt).toISOString().split('T')[0];
    if (!dateMap[dateStr]) {
      dateMap[dateStr] = 0;
    }
    dateMap[dateStr] += mo.quantity;
  });

  const throughput = Object.keys(dateMap).sort().map(date => ({
    date,
    completedQuantity: dateMap[date]
  }));

  return ApiResponse.success(res, 'Throughput metrics aggregated', throughput);
});

const getDelayAnalytics = asyncHandler(async (req, res) => {
  const mos = await prisma.manufacturingOrder.findMany({
    include: { product: { select: { name: true } } }
  });

  const now = new Date();
  const onTime = mos.filter(m => m.state === 'DONE' && new Date(m.updatedAt) <= new Date(m.deadline)).length;
  const completedDelayed = mos.filter(m => m.state === 'DONE' && new Date(m.updatedAt) > new Date(m.deadline)).length;
  const currentlyOverdue = mos.filter(m => m.state !== 'DONE' && m.state !== 'CANCELED' && now > new Date(m.deadline)).length;
  const onTrack = mos.filter(m => m.state !== 'DONE' && m.state !== 'CANCELED' && now <= new Date(m.deadline)).length;

  return ApiResponse.success(res, 'Delay breakdown aggregated', {
    onTime,
    completedDelayed,
    currentlyOverdue,
    onTrack
  });
});

module.exports = {
  getDashboardAnalytics,
  getThroughputAnalytics,
  getDelayAnalytics
};
