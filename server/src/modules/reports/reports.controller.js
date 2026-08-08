const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const prisma = require('../../config/db');
const { generateMOExcelReport, generateStockLedgerExcelReport, generateOperatorWorkLogExcelReport } = require('./excel.service');
const { generatePDFReport } = require('./pdf.service');

// Export Manufacturing Orders
const exportManufacturingOrders = asyncHandler(async (req, res) => {
  const { format = 'excel' } = req.query;

  const mos = await prisma.manufacturingOrder.findMany({
    include: {
      product: true,
      assignedManager: true
    },
    orderBy: { createdAt: 'desc' }
  });

  if (format === 'pdf') {
    const pdfBuffer = await generatePDFReport({
      title: 'Manufacturing Orders Summary Report',
      subtitle: `Total Orders: ${mos.length}`,
      columns: ['Order #', 'Product', 'Qty', 'State', 'Deadline', 'Manager'],
      rows: mos.map(m => [
        m.orderNumber,
        m.product?.name,
        m.quantity,
        m.state,
        new Date(m.deadline).toLocaleDateString(),
        m.assignedManager?.name || 'Unassigned'
      ])
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=manufacturing_orders_report.pdf');
    return res.send(pdfBuffer);
  }

  const excelBuffer = await generateMOExcelReport(mos);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=manufacturing_orders_report.xlsx');
  return res.send(excelBuffer);
});

// Export Stock Ledger
const exportStockLedger = asyncHandler(async (req, res) => {
  const { format = 'excel', productId } = req.query;

  const entries = await prisma.stockLedgerEntry.findMany({
    where: {
      ...(productId && { productId })
    },
    include: {
      product: true,
      createdBy: true
    },
    orderBy: { createdAt: 'desc' }
  });

  if (format === 'pdf') {
    const pdfBuffer = await generatePDFReport({
      title: 'Stock Ledger History Report',
      subtitle: `Total Transactions Logged: ${entries.length}`,
      columns: ['Date', 'Product', 'Type', 'Qty', 'Balance', 'Reference'],
      rows: entries.map(e => [
        new Date(e.createdAt).toLocaleDateString(),
        e.product?.name,
        e.movementType,
        e.movementType === 'OUT' ? -Math.abs(e.quantity) : e.quantity,
        e.balanceAfter,
        e.referenceType
      ])
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=stock_ledger_report.pdf');
    return res.send(pdfBuffer);
  }

  const excelBuffer = await generateStockLedgerExcelReport(entries);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=stock_ledger_report.xlsx');
  return res.send(excelBuffer);
});

// Export Operator Work Log (My Reports)
const exportMyWorkLog = asyncHandler(async (req, res) => {
  const { format = 'excel' } = req.query;

  const workOrders = await prisma.workOrder.findMany({
    where: {
      assignedOperatorId: req.user.id
    },
    include: {
      mo: true,
      workCenter: true
    },
    orderBy: { createdAt: 'desc' }
  });

  if (format === 'pdf') {
    const pdfBuffer = await generatePDFReport({
      title: `Personal Work Log Report - ${req.user.name}`,
      subtitle: `Assigned Operator: ${req.user.email} | Total Logs: ${workOrders.length}`,
      columns: ['MO #', 'Operation Name', 'Work Center', 'Status', 'Actual Min'],
      rows: workOrders.map(w => [
        w.mo?.orderNumber,
        w.operationName,
        w.workCenter?.name,
        w.status,
        w.actualDurationMinutes
      ])
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=my_work_log_${req.user.name.replace(/\s+/g, '_')}.pdf`);
    return res.send(pdfBuffer);
  }

  const excelBuffer = await generateOperatorWorkLogExcelReport(workOrders, req.user.name);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename=my_work_log_${req.user.name.replace(/\s+/g, '_')}.xlsx`);
  return res.send(excelBuffer);
});

module.exports = {
  exportManufacturingOrders,
  exportStockLedger,
  exportMyWorkLog
};
