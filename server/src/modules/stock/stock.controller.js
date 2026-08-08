const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const prisma = require('../../config/db');

// Products CRUD
const listProducts = asyncHandler(async (req, res) => {
  const { type, search } = req.query;
  const where = {
    ...(type && { type }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } }
      ]
    })
  };

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });
  return ApiResponse.success(res, 'Products fetched successfully', products);
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { id: req.params.id },
    include: {
      boms: true,
      stockLedgerEntries: {
        take: 10,
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!product) {
    return ApiResponse.error(res, 'Product not found', null, 404);
  }
  return ApiResponse.success(res, 'Product details fetched', product);
});

const createProduct = asyncHandler(async (req, res) => {
  const { name, sku, unit, type, currentStock, reorderLevel } = req.body;
  const initialStock = parseFloat(currentStock || 0);

  const product = await prisma.product.create({
    data: {
      name,
      sku,
      unit: unit || 'pcs',
      type: type || 'RAW_MATERIAL',
      currentStock: initialStock,
      reorderLevel: parseFloat(reorderLevel || 10)
    }
  });

  // Record initial stock entry if stock > 0
  if (initialStock > 0) {
    await prisma.stockLedgerEntry.create({
      data: {
        productId: product.id,
        movementType: 'IN',
        quantity: initialStock,
        balanceAfter: initialStock,
        referenceType: 'INITIAL_STOCK',
        createdById: req.user.id
      }
    });
  }

  return ApiResponse.success(res, 'Product created successfully', product, 201);
});

const updateProduct = asyncHandler(async (req, res) => {
  const { name, sku, unit, type, reorderLevel } = req.body;
  const product = await prisma.product.update({
    where: { id: req.params.id },
    data: {
      ...(name && { name }),
      ...(sku && { sku }),
      ...(unit && { unit }),
      ...(type && { type }),
      ...(reorderLevel !== undefined && { reorderLevel: parseFloat(reorderLevel) })
    }
  });
  return ApiResponse.success(res, 'Product updated successfully', product);
});

const deleteProduct = asyncHandler(async (req, res) => {
  await prisma.product.delete({ where: { id: req.params.id } });
  return ApiResponse.success(res, 'Product deleted successfully', null);
});

// Stock Ledger
const listStockLedger = asyncHandler(async (req, res) => {
  const { productId, movementType, startDate, endDate } = req.query;

  const where = {
    ...(productId && { productId }),
    ...(movementType && { movementType }),
    ...(startDate || endDate ? {
      createdAt: {
        ...(startDate && { gte: new Date(startDate) }),
        ...(endDate && { lte: new Date(endDate) })
      }
    } : {})
  };

  const ledgerEntries = await prisma.stockLedgerEntry.findMany({
    where,
    include: {
      product: { select: { id: true, name: true, sku: true, unit: true } },
      mo: { select: { id: true, orderNumber: true } },
      createdBy: { select: { id: true, name: true, email: true } }
    },
    orderBy: { createdAt: 'desc' }
  });

  return ApiResponse.success(res, 'Stock ledger entries fetched', ledgerEntries);
});

const manualStockAdjustment = asyncHandler(async (req, res) => {
  const { productId, adjustmentQuantity, reason } = req.body;
  const qty = parseFloat(adjustmentQuantity);

  if (isNaN(qty) || qty === 0) {
    return ApiResponse.error(res, 'Adjustment quantity must be a non-zero number.', null, 400);
  }

  const result = await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new Error('Product not found');
    }

    const newStock = product.currentStock + qty;
    if (newStock < 0) {
      throw new Error(`Insufficient stock. Current: ${product.currentStock}, requested adjustment: ${qty}`);
    }

    const updatedProduct = await tx.product.update({
      where: { id: productId },
      data: { currentStock: newStock }
    });

    const entry = await tx.stockLedgerEntry.create({
      data: {
        productId,
        movementType: 'ADJUSTMENT',
        quantity: qty,
        balanceAfter: newStock,
        referenceType: reason || 'MANUAL_ADJUSTMENT',
        createdById: req.user.id
      },
      include: {
        product: true,
        createdBy: true
      }
    });

    return { product: updatedProduct, entry };
  });

  return ApiResponse.success(res, 'Stock adjusted successfully', result);
});

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  listStockLedger,
  manualStockAdjustment
};
