const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const prisma = require('../../config/db');

const listWorkOrders = asyncHandler(async (req, res) => {
  const { status, workCenterId, assignedOperatorId, moId } = req.query;

  const where = {
    ...(status && { status }),
    ...(workCenterId && { workCenterId }),
    ...(assignedOperatorId && { assignedOperatorId }),
    ...(moId && { moId })
  };

  const workOrders = await prisma.workOrder.findMany({
    where,
    include: {
      mo: {
        include: {
          product: { select: { id: true, name: true, sku: true, unit: true } }
        }
      },
      workCenter: { select: { id: true, name: true, code: true, location: true } },
      assignedOperator: { select: { id: true, name: true, email: true } },
      comments: {
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' }
      }
    },
    orderBy: [
      { sequence: 'asc' },
      { createdAt: 'desc' }
    ]
  });

  return ApiResponse.success(res, 'Work orders fetched', workOrders);
});

const updateWorkOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, assignedOperatorId } = req.body;

  if (!['PENDING', 'STARTED', 'PAUSED', 'COMPLETED'].includes(status)) {
    return ApiResponse.error(res, 'Invalid status value.', null, 400);
  }

  const wo = await prisma.workOrder.findUnique({
    where: { id },
    include: {
      mo: {
        include: {
          product: true,
          bom: {
            include: {
              components: {
                include: { componentProduct: true }
              }
            }
          },
          workOrders: true
        }
      }
    }
  });

  if (!wo) {
    return ApiResponse.error(res, 'Work Order not found', null, 404);
  }

  const now = new Date();
  let additionalMinutes = 0;

  // Compute elapsed minutes if transitioning from STARTED
  if (wo.status === 'STARTED' && (status === 'PAUSED' || status === 'COMPLETED')) {
    const startTime = wo.startedAt ? new Date(wo.startedAt) : now;
    const diffMs = now.getTime() - startTime.getTime();
    additionalMinutes = Math.max(1, Math.round(diffMs / 60000));
  }

  const updatedActualDuration = wo.actualDurationMinutes + additionalMinutes;

  const result = await prisma.$transaction(async (tx) => {
    // 1. Update Work Order
    const updatedWO = await tx.workOrder.update({
      where: { id },
      data: {
        status,
        actualDurationMinutes: updatedActualDuration,
        ...(assignedOperatorId && { assignedOperatorId }),
        ...(status === 'STARTED' && { startedAt: now }),
        ...(status === 'PAUSED' && { pausedAt: now }),
        ...(status === 'COMPLETED' && { completedAt: now })
      },
      include: {
        mo: true,
        workCenter: true,
        assignedOperator: true
      }
    });

    // 2. If transitioning to STARTED, ensure parent MO state is IN_PROGRESS
    if (status === 'STARTED' && wo.mo.state === 'PLANNED') {
      await tx.manufacturingOrder.update({
        where: { id: wo.moId },
        data: { state: 'IN_PROGRESS' }
      });
    }

    // 3. Check if this completion triggers final MO completion & Stock Ledger entries
    let stockLedgerCreated = false;
    if (status === 'COMPLETED') {
      const allWOsForMO = await tx.workOrder.findMany({
        where: { moId: wo.moId }
      });

      const allCompleted = allWOsForMO.every(w => w.id === id ? true : w.status === 'COMPLETED');

      if (allCompleted) {
        console.log(`⚡ All Work Orders completed for MO ${wo.mo.orderNumber}. Executing Stock Ledger Transaction...`);

        const mo = wo.mo;
        const bomComponents = mo.bom?.components || [];

        // A) OUT entries for raw material components
        for (const comp of bomComponents) {
          const totalQtyNeeded = comp.quantityRequired * mo.quantity;
          const currentStock = comp.componentProduct?.currentStock || 0;
          const newBalance = Math.max(0, currentStock - totalQtyNeeded);

          await tx.product.update({
            where: { id: comp.componentProductId },
            data: { currentStock: newBalance }
          });

          await tx.stockLedgerEntry.create({
            data: {
              productId: comp.componentProductId,
              moId: mo.id,
              workOrderId: id,
              movementType: 'OUT',
              quantity: totalQtyNeeded,
              balanceAfter: newBalance,
              referenceType: 'MO_CONSUMPTION',
              createdById: req.user.id
            }
          });
        }

        // B) IN entry for finished product
        const finishedProduct = await tx.product.findUnique({ where: { id: mo.productId } });
        const finishedStock = finishedProduct ? finishedProduct.currentStock : 0;
        const newFinishedBalance = finishedStock + mo.quantity;

        await tx.product.update({
          where: { id: mo.productId },
          data: { currentStock: newFinishedBalance }
        });

        await tx.stockLedgerEntry.create({
          data: {
            productId: mo.productId,
            moId: mo.id,
            workOrderId: id,
            movementType: 'IN',
            quantity: mo.quantity,
            balanceAfter: newFinishedBalance,
            referenceType: 'MO_PRODUCTION_OUTPUT',
            createdById: req.user.id
          }
        });

        // C) Update parent MO state to DONE
        await tx.manufacturingOrder.update({
          where: { id: mo.id },
          data: { state: 'DONE' }
        });

        stockLedgerCreated = true;
      }
    }

    return { updatedWO, stockLedgerCreated };
  });

  return ApiResponse.success(
    res,
    `Work Order updated to ${status}${result.stockLedgerCreated ? ' (MO Completed & Stock Ledger automatically updated!)' : ''}`,
    result.updatedWO
  );
});

const assignOperator = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { assignedOperatorId } = req.body;

  const wo = await prisma.workOrder.update({
    where: { id },
    data: { assignedOperatorId },
    include: { assignedOperator: true }
  });

  return ApiResponse.success(res, 'Operator assigned successfully', wo);
});

const addComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { comment, type } = req.body;

  if (!comment) {
    return ApiResponse.error(res, 'Comment text is required.', null, 400);
  }

  const newComment = await prisma.workOrderComment.create({
    data: {
      workOrderId: id,
      userId: req.user.id,
      comment,
      type: type || 'COMMENT'
    },
    include: {
      user: { select: { id: true, name: true, role: true } }
    }
  });

  return ApiResponse.success(res, 'Comment logged successfully', newComment, 201);
});

module.exports = {
  listWorkOrders,
  updateWorkOrderStatus,
  assignOperator,
  addComment
};
