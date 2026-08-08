const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const prisma = require('../../config/db');

const listBOMs = asyncHandler(async (req, res) => {
  const { productId, isActive } = req.query;
  const where = {
    ...(productId && { productId }),
    ...(isActive !== undefined && { isActive: isActive === 'true' })
  };

  const boms = await prisma.bOM.findMany({
    where,
    include: {
      product: { select: { id: true, name: true, sku: true, type: true, currentStock: true, unit: true } },
      components: {
        include: { componentProduct: { select: { id: true, name: true, sku: true, unit: true, currentStock: true } } }
      },
      operations: {
        include: { workCenter: true },
        orderBy: { sequence: 'asc' }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return ApiResponse.success(res, 'Bills of Materials fetched', boms);
});

const getBOMById = asyncHandler(async (req, res) => {
  const bom = await prisma.bOM.findUnique({
    where: { id: req.params.id },
    include: {
      product: true,
      components: {
        include: { componentProduct: true }
      },
      operations: {
        include: { workCenter: true },
        orderBy: { sequence: 'asc' }
      }
    }
  });

  if (!bom) {
    return ApiResponse.error(res, 'BOM not found', null, 404);
  }
  return ApiResponse.success(res, 'BOM fetched', bom);
});

const createBOM = asyncHandler(async (req, res) => {
  const { productId, name, version, quantityProduced, isActive, components, operations } = req.body;

  if (!productId || !name || !components || !components.length || !operations || !operations.length) {
    return ApiResponse.error(res, 'BOM requires a target product, name, at least 1 component, and at least 1 operation.', null, 400);
  }

  const shouldBeActive = isActive !== undefined ? isActive : true;

  const createdBom = await prisma.$transaction(async (tx) => {
    // Single Active BOM Rule: Deactivate existing active BOMs for this product if new one is active
    if (shouldBeActive) {
      await tx.bOM.updateMany({
        where: { productId, isActive: true },
        data: { isActive: false }
      });
    }

    const newBom = await tx.bOM.create({
      data: {
        productId,
        name,
        version: version || 'v1.0',
        quantityProduced: parseFloat(quantityProduced || 1),
        isActive: shouldBeActive,
        components: {
          create: components.map(c => ({
            componentProductId: c.componentProductId,
            quantityRequired: parseFloat(c.quantityRequired),
            unit: c.unit || 'pcs'
          }))
        },
        operations: {
          create: operations.map((op, index) => ({
            workCenterId: op.workCenterId,
            operationName: op.operationName,
            sequence: op.sequence || index + 1,
            expectedDurationMinutes: parseInt(op.expectedDurationMinutes || 60, 10)
          }))
        }
      },
      include: {
        product: true,
        components: { include: { componentProduct: true } },
        operations: { include: { workCenter: true } }
      }
    });

    return newBom;
  });

  return ApiResponse.success(res, 'BOM created successfully', createdBom, 201);
});

const updateBOM = asyncHandler(async (req, res) => {
  const { name, version, quantityProduced, isActive, components, operations } = req.body;
  const { id } = req.params;

  const existing = await prisma.bOM.findUnique({ where: { id } });
  if (!existing) {
    return ApiResponse.error(res, 'BOM not found', null, 404);
  }

  const updatedBom = await prisma.$transaction(async (tx) => {
    if (isActive === true) {
      await tx.bOM.updateMany({
        where: { productId: existing.productId, isActive: true, NOT: { id } },
        data: { isActive: false }
      });
    }

    // Delete existing components and operations if replacing
    if (components) {
      await tx.bOMComponent.deleteMany({ where: { bomId: id } });
    }
    if (operations) {
      await tx.bOMOperation.deleteMany({ where: { bomId: id } });
    }

    const bom = await tx.bOM.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(version && { version }),
        ...(quantityProduced && { quantityProduced: parseFloat(quantityProduced) }),
        ...(isActive !== undefined && { isActive }),
        ...(components && {
          components: {
            create: components.map(c => ({
              componentProductId: c.componentProductId,
              quantityRequired: parseFloat(c.quantityRequired),
              unit: c.unit || 'pcs'
            }))
          }
        }),
        ...(operations && {
          operations: {
            create: operations.map((op, index) => ({
              workCenterId: op.workCenterId,
              operationName: op.operationName,
              sequence: op.sequence || index + 1,
              expectedDurationMinutes: parseInt(op.expectedDurationMinutes || 60, 10)
            }))
          }
        })
      },
      include: {
        product: true,
        components: { include: { componentProduct: true } },
        operations: { include: { workCenter: true } }
      }
    });

    return bom;
  });

  return ApiResponse.success(res, 'BOM updated successfully', updatedBom);
});

const toggleActiveBOM = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await prisma.bOM.findUnique({ where: { id } });
  if (!existing) {
    return ApiResponse.error(res, 'BOM not found', null, 404);
  }

  const result = await prisma.$transaction(async (tx) => {
    // If activating, deactivate others for same product
    if (!existing.isActive) {
      await tx.bOM.updateMany({
        where: { productId: existing.productId, isActive: true },
        data: { isActive: false }
      });
    }

    return await tx.bOM.update({
      where: { id },
      data: { isActive: !existing.isActive }
    });
  });

  return ApiResponse.success(res, `BOM ${result.isActive ? 'activated' : 'deactivated'} successfully`, result);
});

module.exports = {
  listBOMs,
  getBOMById,
  createBOM,
  updateBOM,
  toggleActiveBOM
};
