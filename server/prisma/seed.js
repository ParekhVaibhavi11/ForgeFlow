// Prisma Seeder for ForgeFlow Demo & Verification Data
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// ============================================================================
// 👤 CONFIGURABLE DEMO PEOPLE NAMES (EDIT HERE AS NEEDED)
// ============================================================================
const DEMO_PEOPLE = {
  ADMIN: {
    name: 'Rushikesh (Admin)',
    email: 'admin@flowmanufact.com',
    password: 'Admin@123',
    phone: '+1-555-0100'
  },
  MANAGER: {
    name: 'Ramakant (Mfg Manager)',
    email: 'manager@flowmanufact.com',
    password: 'Manager@123',
    phone: '+1-555-0101'
  },
  OPERATOR: {
    name: 'Falguni (Shop Operator)',
    email: 'operator@flowmanufact.com',
    password: 'Operator@123',
    phone: '+1-555-0102'
  },
  INVENTORY: {
    name: 'Vaibhavi (Inventory Lead)',
    email: 'inventory@flowmanufact.com',
    password: 'Inventory@123',
    phone: '+1-555-0103'
  }
};
// ============================================================================

async function main() {
  console.log('🌱 Starting ForgeFlow Database Seeding...');

  // Clean existing data
  await prisma.stockLedgerEntry.deleteMany();
  await prisma.workOrderComment.deleteMany();
  await prisma.workOrder.deleteMany();
  await prisma.manufacturingOrder.deleteMany();
  await prisma.bOMOperation.deleteMany();
  await prisma.bOMComponent.deleteMany();
  await prisma.bOM.deleteMany();
  await prisma.workCenter.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned up existing database records.');

  // 1. Seed Configurable Demo Accounts
  const adminPass = await bcrypt.hash(DEMO_PEOPLE.ADMIN.password, 10);
  const managerPass = await bcrypt.hash(DEMO_PEOPLE.MANAGER.password, 10);
  const operatorPass = await bcrypt.hash(DEMO_PEOPLE.OPERATOR.password, 10);
  const inventoryPass = await bcrypt.hash(DEMO_PEOPLE.INVENTORY.password, 10);

  const admin = await prisma.user.create({
    data: {
      name: DEMO_PEOPLE.ADMIN.name,
      email: DEMO_PEOPLE.ADMIN.email.toLowerCase().trim(),
      passwordHash: adminPass,
      role: 'ADMIN',
      phone: DEMO_PEOPLE.ADMIN.phone,
      isVerified: true
    }
  });

  const manager = await prisma.user.create({
    data: {
      name: DEMO_PEOPLE.MANAGER.name,
      email: DEMO_PEOPLE.MANAGER.email.toLowerCase().trim(),
      passwordHash: managerPass,
      role: 'MANUFACTURING_MANAGER',
      phone: DEMO_PEOPLE.MANAGER.phone,
      isVerified: true
    }
  });

  const operator = await prisma.user.create({
    data: {
      name: DEMO_PEOPLE.OPERATOR.name,
      email: DEMO_PEOPLE.OPERATOR.email.toLowerCase().trim(),
      passwordHash: operatorPass,
      role: 'OPERATOR',
      phone: DEMO_PEOPLE.OPERATOR.phone,
      isVerified: true
    }
  });

  const inventoryManager = await prisma.user.create({
    data: {
      name: DEMO_PEOPLE.INVENTORY.name,
      email: DEMO_PEOPLE.INVENTORY.email.toLowerCase().trim(),
      passwordHash: inventoryPass,
      role: 'INVENTORY_MANAGER',
      phone: DEMO_PEOPLE.INVENTORY.phone,
      isVerified: true
    }
  });

  console.log(`👥 Created 4 Demo Accounts for ${admin.name}, ${manager.name}, ${operator.name}, and ${inventoryManager.name}.`);

  // 2. Seed Master Products
  const rawSteel = await prisma.product.create({
    data: { name: 'Heavy Duty Steel Sheet 4mm', sku: 'RAW-STEEL-001', unit: 'sq.m', type: 'RAW_MATERIAL', currentStock: 350, reorderLevel: 50 }
  });

  const rawMotor = await prisma.product.create({
    data: { name: 'Industrial Electric Motor 5HP', sku: 'RAW-MOTOR-002', unit: 'pcs', type: 'RAW_MATERIAL', currentStock: 45, reorderLevel: 10 }
  });

  const rawScrews = await prisma.product.create({
    data: { name: 'Stainless Steel Fastener Kit M8', sku: 'RAW-SCREW-003', unit: 'sets', type: 'RAW_MATERIAL', currentStock: 1500, reorderLevel: 200 }
  });

  const rawWire = await prisma.product.create({
    data: { name: 'Industrial Copper Cabling 2.5mm', sku: 'RAW-WIRE-004', unit: 'meters', type: 'RAW_MATERIAL', currentStock: 800, reorderLevel: 100 }
  });

  const rawBelting = await prisma.product.create({
    data: { name: 'Reinforced Rubber Conveyor Belting', sku: 'RAW-BELT-005', unit: 'meters', type: 'RAW_MATERIAL', currentStock: 120, reorderLevel: 20 }
  });

  const rawPaint = await prisma.product.create({
    data: { name: 'Industrial Epoxy Powder Coating Paint', sku: 'RAW-PAINT-006', unit: 'liters', type: 'RAW_MATERIAL', currentStock: 60, reorderLevel: 15 }
  });

  const sfgChassis = await prisma.product.create({
    data: { name: 'Machined Chassis Sub-Assembly', sku: 'SFG-CHASSIS-001', unit: 'pcs', type: 'SEMI_FINISHED', currentStock: 18, reorderLevel: 5 }
  });

  const sfgDriveBracket = await prisma.product.create({
    data: { name: 'Motor & Drive Bracket Assembly', sku: 'SFG-BRACKET-002', unit: 'pcs', type: 'SEMI_FINISHED', currentStock: 25, reorderLevel: 8 }
  });

  const fgConveyor = await prisma.product.create({
    data: { name: 'Automated Conveyor Belt System V2', sku: 'FG-CONVEYOR-001', unit: 'units', type: 'FINISHED_GOOD', currentStock: 12, reorderLevel: 3 }
  });

  console.log('📦 Created 9 Master Products.');

  // Initial Stock Ledger Entries for Products
  const initialStockData = [
    { productId: rawSteel.id, quantity: 350, balanceAfter: 350 },
    { productId: rawMotor.id, quantity: 45, balanceAfter: 45 },
    { productId: rawScrews.id, quantity: 1500, balanceAfter: 1500 },
    { productId: rawWire.id, quantity: 800, balanceAfter: 800 },
    { productId: rawBelting.id, quantity: 120, balanceAfter: 120 },
    { productId: rawPaint.id, quantity: 60, balanceAfter: 60 },
    { productId: sfgChassis.id, quantity: 18, balanceAfter: 18 },
    { productId: sfgDriveBracket.id, quantity: 25, balanceAfter: 25 },
    { productId: fgConveyor.id, quantity: 12, balanceAfter: 12 }
  ];

  for (const s of initialStockData) {
    await prisma.stockLedgerEntry.create({
      data: {
        productId: s.productId,
        movementType: 'IN',
        quantity: s.quantity,
        balanceAfter: s.balanceAfter,
        referenceType: 'INITIAL_STOCK_OPENING',
        createdById: inventoryManager.id
      }
    });
  }

  // 1 Manual Stock Adjustment entry
  await prisma.stockLedgerEntry.create({
    data: {
      productId: rawSteel.id,
      movementType: 'ADJUSTMENT',
      quantity: 50,
      balanceAfter: 350,
      referenceType: 'PHYSICAL_INVENTORY_AUDIT',
      createdById: inventoryManager.id
    }
  });

  // 3. Seed 5 Work Centers
  const wcCutting = await prisma.workCenter.create({
    data: { name: 'CNC Laser Cutting Bay 1', code: 'WC-CUT-01', costPerHour: 65.0, capacityPerDay: 480, location: 'Workshop Bay A1' }
  });

  const wcFab = await prisma.workCenter.create({
    data: { name: 'Heavy Bending & Welding Station', code: 'WC-FAB-01', costPerHour: 50.0, capacityPerDay: 480, location: 'Workshop Bay A2' }
  });

  const wcAssembly = await prisma.workCenter.create({
    data: { name: 'Main Mechanical Assembly Line', code: 'WC-ASM-01', costPerHour: 42.0, capacityPerDay: 480, location: 'Workshop Bay B1' }
  });

  const wcElec = await prisma.workCenter.create({
    data: { name: 'Electrical & Motor Integration Rig', code: 'WC-ELE-01', costPerHour: 55.0, capacityPerDay: 480, location: 'Workshop Bay B2' }
  });

  const wcTesting = await prisma.workCenter.create({
    data: { name: 'Quality & Load Testing Bay', code: 'WC-TST-01', costPerHour: 70.0, capacityPerDay: 480, location: 'Workshop Bay C1' }
  });

  console.log('🏭 Created 5 Work Centers.');

  // 4. Seed 3 BOM Recipes
  const bomConveyor = await prisma.bOM.create({
    data: {
      productId: fgConveyor.id,
      name: 'Standard Conveyor Assembly Recipe v2.0',
      version: 'v2.0',
      quantityProduced: 1,
      isActive: true,
      components: {
        create: [
          { componentProductId: rawSteel.id, quantityRequired: 4.0, unit: 'sq.m' },
          { componentProductId: rawMotor.id, quantityRequired: 1.0, unit: 'pcs' },
          { componentProductId: rawScrews.id, quantityRequired: 6.0, unit: 'sets' },
          { componentProductId: rawWire.id, quantityRequired: 15.0, unit: 'meters' },
          { componentProductId: sfgChassis.id, quantityRequired: 1.0, unit: 'pcs' }
        ]
      },
      operations: {
        create: [
          { workCenterId: wcCutting.id, operationName: 'Frame Laser Cutting & Bending', sequence: 1, expectedDurationMinutes: 90 },
          { workCenterId: wcAssembly.id, operationName: 'Chassis & Belting Assembly', sequence: 2, expectedDurationMinutes: 120 },
          { workCenterId: wcElec.id, operationName: 'Motor & Control Panel Wiring', sequence: 3, expectedDurationMinutes: 60 },
          { workCenterId: wcTesting.id, operationName: 'Full Load & Speed Calibration Test', sequence: 4, expectedDurationMinutes: 45 }
        ]
      }
    }
  });

  const bomChassis = await prisma.bOM.create({
    data: {
      productId: sfgChassis.id,
      name: 'Chassis Sub-Assembly Recipe v1.0',
      version: 'v1.0',
      quantityProduced: 1,
      isActive: true,
      components: {
        create: [
          { componentProductId: rawSteel.id, quantityRequired: 2.0, unit: 'sq.m' },
          { componentProductId: rawScrews.id, quantityRequired: 4.0, unit: 'sets' },
          { componentProductId: rawPaint.id, quantityRequired: 1.5, unit: 'liters' }
        ]
      },
      operations: {
        create: [
          { workCenterId: wcCutting.id, operationName: 'Sheet Cutting & Hole Punching', sequence: 1, expectedDurationMinutes: 45 },
          { workCenterId: wcFab.id, operationName: 'Welding & Powder Coating', sequence: 2, expectedDurationMinutes: 75 }
        ]
      }
    }
  });

  const bomBracket = await prisma.bOM.create({
    data: {
      productId: sfgDriveBracket.id,
      name: 'Drive Bracket Assembly Recipe v1.0',
      version: 'v1.0',
      quantityProduced: 1,
      isActive: true,
      components: {
        create: [
          { componentProductId: rawSteel.id, quantityRequired: 1.0, unit: 'sq.m' },
          { componentProductId: rawScrews.id, quantityRequired: 2.0, unit: 'sets' }
        ]
      },
      operations: {
        create: [
          { workCenterId: wcCutting.id, operationName: 'Precision CNC Machining', sequence: 1, expectedDurationMinutes: 30 }
        ]
      }
    }
  });

  console.log('📋 Created 3 Active BOM Recipes.');

  // 5. Seed 6 Manufacturing Orders
  const now = new Date();
  const pastDeadline = new Date(now.getTime() - 86400000 * 2);
  const futureDeadline1 = new Date(now.getTime() + 86400000 * 3);
  const futureDeadline2 = new Date(now.getTime() + 86400000 * 5);

  const mo1 = await prisma.manufacturingOrder.create({
    data: {
      orderNumber: 'MO-2026-0001',
      productId: fgConveyor.id,
      bomId: bomConveyor.id,
      quantity: 2,
      state: 'DONE',
      scheduledStartDate: new Date(now.getTime() - 86400000 * 5),
      deadline: new Date(now.getTime() - 86400000 * 1),
      assignedManagerId: manager.id,
      createdById: admin.id,
      workOrders: {
        create: [
          { workCenterId: wcCutting.id, operationName: 'Frame Laser Cutting & Bending', sequence: 1, status: 'COMPLETED', plannedDurationMinutes: 180, actualDurationMinutes: 170, completedAt: new Date(now.getTime() - 86400000 * 4), assignedOperatorId: operator.id },
          { workCenterId: wcAssembly.id, operationName: 'Chassis & Belting Assembly', sequence: 2, status: 'COMPLETED', plannedDurationMinutes: 240, actualDurationMinutes: 235, completedAt: new Date(now.getTime() - 86400000 * 3), assignedOperatorId: operator.id },
          { workCenterId: wcElec.id, operationName: 'Motor & Control Panel Wiring', sequence: 3, status: 'COMPLETED', plannedDurationMinutes: 120, actualDurationMinutes: 125, completedAt: new Date(now.getTime() - 86400000 * 2), assignedOperatorId: operator.id },
          { workCenterId: wcTesting.id, operationName: 'Full Load & Speed Calibration Test', sequence: 4, status: 'COMPLETED', plannedDurationMinutes: 90, actualDurationMinutes: 85, completedAt: new Date(now.getTime() - 86400000 * 1), assignedOperatorId: operator.id }
        ]
      }
    }
  });

  const mo2 = await prisma.manufacturingOrder.create({
    data: {
      orderNumber: 'MO-2026-0002',
      productId: sfgChassis.id,
      bomId: bomChassis.id,
      quantity: 5,
      state: 'DONE',
      scheduledStartDate: new Date(now.getTime() - 86400000 * 4),
      deadline: new Date(now.getTime() - 86400000 * 2),
      assignedManagerId: manager.id,
      createdById: admin.id,
      workOrders: {
        create: [
          { workCenterId: wcCutting.id, operationName: 'Sheet Cutting & Hole Punching', sequence: 1, status: 'COMPLETED', plannedDurationMinutes: 225, actualDurationMinutes: 220, completedAt: new Date(now.getTime() - 86400000 * 3), assignedOperatorId: operator.id },
          { workCenterId: wcFab.id, operationName: 'Welding & Powder Coating', sequence: 2, status: 'COMPLETED', plannedDurationMinutes: 375, actualDurationMinutes: 360, completedAt: new Date(now.getTime() - 86400000 * 2), assignedOperatorId: operator.id }
        ]
      }
    }
  });

  const mo3 = await prisma.manufacturingOrder.create({
    data: {
      orderNumber: 'MO-2026-0003',
      productId: fgConveyor.id,
      bomId: bomConveyor.id,
      quantity: 1,
      state: 'IN_PROGRESS',
      scheduledStartDate: new Date(now.getTime() - 86400000 * 1),
      deadline: futureDeadline1,
      assignedManagerId: manager.id,
      createdById: admin.id,
      workOrders: {
        create: [
          { workCenterId: wcCutting.id, operationName: 'Frame Laser Cutting & Bending', sequence: 1, status: 'COMPLETED', plannedDurationMinutes: 90, actualDurationMinutes: 88, completedAt: new Date(now.getTime() - 3600000 * 12), assignedOperatorId: operator.id },
          { workCenterId: wcAssembly.id, operationName: 'Chassis & Belting Assembly', sequence: 2, status: 'STARTED', plannedDurationMinutes: 120, actualDurationMinutes: 45, startedAt: new Date(now.getTime() - 3600000 * 2), assignedOperatorId: operator.id },
          { workCenterId: wcElec.id, operationName: 'Motor & Control Panel Wiring', sequence: 3, status: 'PENDING', plannedDurationMinutes: 60, actualDurationMinutes: 0, assignedOperatorId: operator.id },
          { workCenterId: wcTesting.id, operationName: 'Full Load & Speed Calibration Test', sequence: 4, status: 'PENDING', plannedDurationMinutes: 45, actualDurationMinutes: 0, assignedOperatorId: operator.id }
        ]
      }
    },
    include: { workOrders: true }
  });

  const mo4 = await prisma.manufacturingOrder.create({
    data: {
      orderNumber: 'MO-2026-0004',
      productId: fgConveyor.id,
      bomId: bomConveyor.id,
      quantity: 3,
      state: 'IN_PROGRESS',
      scheduledStartDate: new Date(now.getTime() - 86400000 * 6),
      deadline: pastDeadline,
      assignedManagerId: manager.id,
      createdById: admin.id,
      workOrders: {
        create: [
          { workCenterId: wcCutting.id, operationName: 'Frame Laser Cutting & Bending', sequence: 1, status: 'COMPLETED', plannedDurationMinutes: 270, actualDurationMinutes: 280, completedAt: new Date(now.getTime() - 86400000 * 3), assignedOperatorId: operator.id },
          { workCenterId: wcAssembly.id, operationName: 'Chassis & Belting Assembly', sequence: 2, status: 'PAUSED', plannedDurationMinutes: 360, actualDurationMinutes: 180, startedAt: new Date(now.getTime() - 86400000 * 2), pausedAt: new Date(now.getTime() - 3600000 * 5), assignedOperatorId: operator.id },
          { workCenterId: wcElec.id, operationName: 'Motor & Control Panel Wiring', sequence: 3, status: 'PENDING', plannedDurationMinutes: 180, actualDurationMinutes: 0, assignedOperatorId: operator.id },
          { workCenterId: wcTesting.id, operationName: 'Full Load & Speed Calibration Test', sequence: 4, status: 'PENDING', plannedDurationMinutes: 135, actualDurationMinutes: 0, assignedOperatorId: operator.id }
        ]
      }
    },
    include: { workOrders: true }
  });

  const mo5 = await prisma.manufacturingOrder.create({
    data: {
      orderNumber: 'MO-2026-0005',
      productId: sfgDriveBracket.id,
      bomId: bomBracket.id,
      quantity: 10,
      state: 'PLANNED',
      scheduledStartDate: new Date(now.getTime() + 86400000 * 1),
      deadline: futureDeadline2,
      assignedManagerId: manager.id,
      createdById: admin.id,
      workOrders: {
        create: [
          { workCenterId: wcCutting.id, operationName: 'Precision CNC Machining', sequence: 1, status: 'PENDING', plannedDurationMinutes: 300, actualDurationMinutes: 0, assignedOperatorId: operator.id }
        ]
      }
    }
  });

  const mo6 = await prisma.manufacturingOrder.create({
    data: {
      orderNumber: 'MO-2026-0006',
      productId: sfgChassis.id,
      bomId: bomChassis.id,
      quantity: 2,
      state: 'CANCELED',
      scheduledStartDate: new Date(now.getTime() - 86400000 * 7),
      deadline: new Date(now.getTime() - 86400000 * 4),
      assignedManagerId: manager.id,
      createdById: admin.id,
      workOrders: {
        create: [
          { workCenterId: wcCutting.id, operationName: 'Sheet Cutting & Hole Punching', sequence: 1, status: 'PENDING', plannedDurationMinutes: 90, actualDurationMinutes: 0, assignedOperatorId: operator.id }
        ]
      }
    }
  });

  // Log comments on work order in MO 4 (Paused)
  const pausedWO = mo4.workOrders.find(w => w.status === 'PAUSED');
  if (pausedWO) {
    await prisma.workOrderComment.createMany({
      data: [
        { workOrderId: pausedWO.id, userId: operator.id, comment: 'Component defect found on belt drive tensioner bracket.', type: 'ISSUE' },
        { workOrderId: pausedWO.id, userId: manager.id, comment: 'Replacement bracket requested from inventory.', type: 'DELAY' }
      ]
    });
  }

  // Stock Ledger Entries generated from completed MOs
  await prisma.stockLedgerEntry.createMany({
    data: [
      { productId: rawSteel.id, moId: mo1.id, movementType: 'OUT', quantity: 8, balanceAfter: 342, referenceType: 'MO_CONSUMPTION', createdById: operator.id },
      { productId: rawMotor.id, moId: mo1.id, movementType: 'OUT', quantity: 2, balanceAfter: 43, referenceType: 'MO_CONSUMPTION', createdById: operator.id },
      { productId: fgConveyor.id, moId: mo1.id, movementType: 'IN', quantity: 2, balanceAfter: 12, referenceType: 'MO_PRODUCTION_OUTPUT', createdById: operator.id },
      { productId: rawSteel.id, moId: mo2.id, movementType: 'OUT', quantity: 10, balanceAfter: 332, referenceType: 'MO_CONSUMPTION', createdById: operator.id },
      { productId: sfgChassis.id, moId: mo2.id, movementType: 'IN', quantity: 5, balanceAfter: 18, referenceType: 'MO_PRODUCTION_OUTPUT', createdById: operator.id }
    ]
  });

  console.log('⚙️ Seeded Manufacturing Orders with Work Orders and Comments.');
  console.log('--------------------------------------------------');
  console.log('VERIFIED DEMO CREDENTIALS:');
  console.log(`  1. ADMIN:                 ${DEMO_PEOPLE.ADMIN.email}     / ${DEMO_PEOPLE.ADMIN.password}`);
  console.log(`  2. MFG MANAGER:           ${DEMO_PEOPLE.MANAGER.email}   / ${DEMO_PEOPLE.MANAGER.password}`);
  console.log(`  3. OPERATOR:              ${DEMO_PEOPLE.OPERATOR.email}  / ${DEMO_PEOPLE.OPERATOR.password}`);
  console.log(`  4. INVENTORY MANAGER:     ${DEMO_PEOPLE.INVENTORY.email} / ${DEMO_PEOPLE.INVENTORY.password}`);
  console.log('--------------------------------------------------');
}

main()
  .catch((e) => {
    console.error('❌ Seeding Failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
