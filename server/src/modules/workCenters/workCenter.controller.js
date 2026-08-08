const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const prisma = require('../../config/db');

const listWorkCenters = asyncHandler(async (req, res) => {
  const workCenters = await prisma.workCenter.findMany({
    include: {
      workOrders: {
        where: { status: { in: ['STARTED', 'COMPLETED'] } },
        select: { id: true, status: true, actualDurationMinutes: true, plannedDurationMinutes: true }
      }
    },
    orderBy: { name: 'asc' }
  });

  return ApiResponse.success(res, 'Work centers fetched', workCenters);
});

const getWorkCenterById = asyncHandler(async (req, res) => {
  const wc = await prisma.workCenter.findUnique({
    where: { id: req.params.id },
    include: {
      workOrders: {
        include: {
          mo: { select: { id: true, orderNumber: true, state: true } },
          assignedOperator: { select: { id: true, name: true } }
        },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!wc) {
    return ApiResponse.error(res, 'Work Center not found', null, 404);
  }
  return ApiResponse.success(res, 'Work Center details fetched', wc);
});

const createWorkCenter = asyncHandler(async (req, res) => {
  const { name, code, costPerHour, capacityPerDay, location } = req.body;
  const wc = await prisma.workCenter.create({
    data: {
      name,
      code,
      costPerHour: parseFloat(costPerHour || 0),
      capacityPerDay: parseFloat(capacityPerDay || 480),
      location: location || null
    }
  });
  return ApiResponse.success(res, 'Work Center created successfully', wc, 201);
});

const updateWorkCenter = asyncHandler(async (req, res) => {
  const { name, code, costPerHour, capacityPerDay, location, isActive } = req.body;
  const wc = await prisma.workCenter.update({
    where: { id: req.params.id },
    data: {
      ...(name && { name }),
      ...(code && { code }),
      ...(costPerHour !== undefined && { costPerHour: parseFloat(costPerHour) }),
      ...(capacityPerDay !== undefined && { capacityPerDay: parseFloat(capacityPerDay) }),
      ...(location !== undefined && { location }),
      ...(isActive !== undefined && { isActive })
    }
  });
  return ApiResponse.success(res, 'Work Center updated successfully', wc);
});

const getWorkCenterUtilization = asyncHandler(async (req, res) => {
  const workCenters = await prisma.workCenter.findMany({
    where: { isActive: true },
    include: {
      workOrders: {
        select: {
          id: true,
          status: true,
          actualDurationMinutes: true,
          plannedDurationMinutes: true,
          completedAt: true
        }
      }
    }
  });

  const utilizationData = workCenters.map(wc => {
    const totalActualMinutes = wc.workOrders.reduce((sum, wo) => sum + (wo.actualDurationMinutes || wo.plannedDurationMinutes || 0), 0);
    const capacity = wc.capacityPerDay || 480;
    // Percentage calculated relative to total logged work vs standard 1-day capacity baseline
    const utilizationRate = Math.min(100, Math.round((totalActualMinutes / capacity) * 100));

    return {
      id: wc.id,
      name: wc.name,
      code: wc.code,
      capacityPerDayMinutes: capacity,
      totalActualMinutesLogged: totalActualMinutes,
      completedWorkOrdersCount: wc.workOrders.filter(w => w.status === 'COMPLETED').length,
      activeWorkOrdersCount: wc.workOrders.filter(w => w.status === 'STARTED' || w.status === 'PAUSED').length,
      utilizationPercentage: utilizationRate
    };
  });

  return ApiResponse.success(res, 'Work center utilization computed', utilizationData);
});

module.exports = {
  listWorkCenters,
  getWorkCenterById,
  createWorkCenter,
  updateWorkCenter,
  getWorkCenterUtilization
};
