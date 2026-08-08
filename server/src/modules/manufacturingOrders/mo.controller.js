const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const prisma = require('../../config/db');

// Helper to calculate component availability for an MO
const checkComponentAvailability = (components, moQuantity) => {
  if (!components || components.length === 0) {
    return { status: 'AVAILABLE', componentsCheck: [] };
  }

  let totalSufficient = 0;
  const componentsCheck = components.map(c => {
    const totalRequired = c.quantityRequired * moQuantity;
    const currentStock = c.componentProduct?.currentStock || 0;
    const isSufficient = currentStock >= totalRequired;
    if (isSufficient) totalSufficient++;

    return {
      componentProductId: c.componentProductId,
      name: c.componentProduct?.name || 'Unknown',
      sku: c.componentProduct?.sku,
      unit: c.unit,
      requiredPerUnit: c.quantityRequired,
      totalRequired,
      currentStock,
      isSufficient
    };
  });

  let status = 'UNAVAILABLE';
  if (totalSufficient === componentsCheck.length) {
    status = 'AVAILABLE';
  } else if (totalSufficient > 0) {
    status = 'PARTIAL';
  }

  return { status, componentsCheck };
};

const listManufacturingOrders = asyncHandler(async (req, res) => {
  const { state, productId, assignedManagerId, search } = req.query;

  const validStates = ['PLANNED', 'IN_PROGRESS', 'DONE', 'CANCELED'];
  const filterState = validStates.includes(state) ? state : undefined;

  const where = {
    ...(filterState && { state: filterState }),
    ...(productId && { productId }),
    ...(assignedManagerId && { assignedManagerId }),
    ...(search && {
      OR: [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { product: { name: { contains: search, mode: 'insensitive' } } }
      ]
    })
  };

  const mos = await prisma.manufacturingOrder.findMany({
    where,
    include: {
      product: { select: { id: true, name: true, sku: true, unit: true, currentStock: true } },
      bom: {
        include: {
          components: {
            include: { componentProduct: { select: { id: true, name: true, sku: true, currentStock: true } } }
          }
        }
      },
      assignedManager: { select: { id: true, name: true, email: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      workOrders: {
        select: { id: true, status: true, operationName: true, sequence: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const formattedMOs = mos.map(mo => {
    const availability = checkComponentAvailability(mo.bom?.components || [], mo.quantity);
    const totalWOs = mo.workOrders.length;
    const completedWOs = mo.workOrders.filter(w => w.status === 'COMPLETED').length;
    const progressPercent = totalWOs > 0 ? Math.round((completedWOs / totalWOs) * 100) : 0;
    const isDelayed = new Date() > new Date(mo.deadline) && mo.state !== 'DONE' && mo.state !== 'CANCELED';

    return {
      ...mo,
      availabilityStatus: availability.status,
      componentsAvailability: availability.componentsCheck,
      progressPercent,
      isDelayed
    };
  });

  return ApiResponse.success(res, 'Manufacturing orders fetched', formattedMOs);
});

const getManufacturingOrderById = asyncHandler(async (req, res) => {
  const mo = await prisma.manufacturingOrder.findUnique({
    where: { id: req.params.id },
    include: {
      product: true,
      bom: {
        include: {
          components: {
            include: { componentProduct: true }
          },
          operations: {
            include: { workCenter: true },
            orderBy: { sequence: 'asc' }
          }
        }
      },
      assignedManager: true,
      createdBy: true,
      workOrders: {
        include: {
          workCenter: true,
          assignedOperator: { select: { id: true, name: true, email: true } },
          comments: {
            include: { user: { select: { id: true, name: true } } },
            orderBy: { createdAt: 'asc' }
          }
        },
        orderBy: { sequence: 'asc' }
      },
      stockLedgerEntries: {
        include: { product: true },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!mo) {
    return ApiResponse.error(res, 'Manufacturing Order not found', null, 404);
  }

  const availability = checkComponentAvailability(mo.bom?.components || [], mo.quantity);
  const totalWOs = mo.workOrders.length;
  const completedWOs = mo.workOrders.filter(w => w.status === 'COMPLETED').length;
  const progressPercent = totalWOs > 0 ? Math.round((completedWOs / totalWOs) * 100) : 0;
  const isDelayed = new Date() > new Date(mo.deadline) && mo.state !== 'DONE' && mo.state !== 'CANCELED';

  return ApiResponse.success(res, 'Manufacturing Order fetched', {
    ...mo,
    availabilityStatus: availability.status,
    componentsAvailability: availability.componentsCheck,
    progressPercent,
    isDelayed
  });
});

const createManufacturingOrder = asyncHandler(async (req, res) => {
  const { productId, bomId, quantity, deadline, scheduledStartDate, assignedManagerId } = req.body;

  if (!productId || !quantity || !deadline) {
    return ApiResponse.error(res, 'Product ID, quantity, and deadline are required.', null, 400);
  }

  // Find target product and its active BOM
  let activeBomId = bomId;
  if (!activeBomId) {
    const activeBom = await prisma.bOM.findFirst({
      where: { productId, isActive: true },
      include: { operations: true }
    });
    if (!activeBom) {
      return ApiResponse.error(res, 'No active Bill of Materials (BOM) found for this product. Please create/activate a BOM first.', null, 400);
    }
    activeBomId = activeBom.id;
  }

  const selectedBom = await prisma.bOM.findUnique({
    where: { id: activeBomId },
    include: { operations: { orderBy: { sequence: 'asc' } } }
  });

  if (!selectedBom || selectedBom.operations.length === 0) {
    return ApiResponse.error(res, 'The selected BOM has no operations configured.', null, 400);
  }

  // Auto-generate Order Number
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const countToday = await prisma.manufacturingOrder.count();
  const orderNumber = `MO-${dateStr}-${(countToday + 1).toString().padStart(4, '0')}`;

  const moQuantity = parseFloat(quantity);

  const newMO = await prisma.$transaction(async (tx) => {
    const mo = await tx.manufacturingOrder.create({
      data: {
        orderNumber,
        productId,
        bomId: activeBomId,
        quantity: moQuantity,
        state: 'PLANNED',
        scheduledStartDate: scheduledStartDate ? new Date(scheduledStartDate) : new Date(),
        deadline: new Date(deadline),
        assignedManagerId: assignedManagerId || req.user.id,
        createdById: req.user.id
      }
    });

    // Auto-generate Work Orders based on BOM sequence of operations
    const workOrdersData = selectedBom.operations.map(op => ({
      moId: mo.id,
      workCenterId: op.workCenterId,
      operationName: op.operationName,
      sequence: op.sequence,
      status: 'PENDING',
      plannedDurationMinutes: Math.round(op.expectedDurationMinutes * moQuantity),
      actualDurationMinutes: 0
    }));

    await tx.workOrder.createMany({
      data: workOrdersData
    });

    return await tx.manufacturingOrder.findUnique({
      where: { id: mo.id },
      include: {
        product: true,
        bom: true,
        workOrders: { orderBy: { sequence: 'asc' } }
      }
    });
  });

  return ApiResponse.success(res, 'Manufacturing Order created successfully with auto-generated Work Orders', newMO, 201);
});

const updateManufacturingOrderState = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { state } = req.body;

  if (!['PLANNED', 'IN_PROGRESS', 'DONE', 'CANCELED'].includes(state)) {
    return ApiResponse.error(res, 'Invalid state value.', null, 400);
  }

  const mo = await prisma.manufacturingOrder.findUnique({
    where: { id },
    include: { workOrders: true }
  });

  if (!mo) {
    return ApiResponse.error(res, 'Manufacturing Order not found', null, 404);
  }

  // Guard: Cannot transition to DONE unless all Work Orders are COMPLETED
  if (state === 'DONE') {
    const pendingOrIncompleteWOs = mo.workOrders.filter(wo => wo.status !== 'COMPLETED');
    if (pendingOrIncompleteWOs.length > 0) {
      return ApiResponse.error(
        res,
        `Cannot mark MO as DONE. ${pendingOrIncompleteWOs.length} Work Order(s) are still incomplete. All Work Orders must be completed first.`,
        null,
        400
      );
    }
  }

  const updatedMO = await prisma.manufacturingOrder.update({
    where: { id },
    data: { state },
    include: {
      product: true,
      workOrders: true
    }
  });

  return ApiResponse.success(res, `Manufacturing Order state updated to ${state}`, updatedMO);
});

module.exports = {
  listManufacturingOrders,
  getManufacturingOrderById,
  createManufacturingOrder,
  updateManufacturingOrderState
};
