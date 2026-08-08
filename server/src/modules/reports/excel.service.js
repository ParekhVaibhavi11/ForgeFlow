const ExcelJS = require('exceljs');

const generateMOExcelReport = async (mos) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Manufacturing Orders');

  worksheet.columns = [
    { header: 'Order Number', key: 'orderNumber', width: 18 },
    { header: 'Product', key: 'product', width: 28 },
    { header: 'SKU', key: 'sku', width: 18 },
    { header: 'Quantity', key: 'quantity', width: 12 },
    { header: 'State', key: 'state', width: 15 },
    { header: 'Scheduled Start', key: 'startDate', width: 18 },
    { header: 'Deadline', key: 'deadline', width: 18 },
    { header: 'Assigned Manager', key: 'manager', width: 22 }
  ];

  // Header Styling
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: '1E293B' }
  };

  mos.forEach(mo => {
    worksheet.addRow({
      orderNumber: mo.orderNumber,
      product: mo.product?.name || 'N/A',
      sku: mo.product?.sku || 'N/A',
      quantity: mo.quantity,
      state: mo.state,
      startDate: mo.scheduledStartDate ? new Date(mo.scheduledStartDate).toLocaleDateString() : 'N/A',
      deadline: mo.deadline ? new Date(mo.deadline).toLocaleDateString() : 'N/A',
      manager: mo.assignedManager?.name || 'Unassigned'
    });
  });

  return await workbook.xlsx.writeBuffer();
};

const generateStockLedgerExcelReport = async (entries) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Stock Ledger');

  worksheet.columns = [
    { header: 'Date & Time', key: 'date', width: 20 },
    { header: 'Product Name', key: 'productName', width: 28 },
    { header: 'SKU', key: 'sku', width: 18 },
    { header: 'Movement Type', key: 'movementType', width: 16 },
    { header: 'Quantity', key: 'quantity', width: 14 },
    { header: 'Balance After', key: 'balanceAfter', width: 16 },
    { header: 'Reference', key: 'reference', width: 22 },
    { header: 'Logged By', key: 'loggedBy', width: 22 }
  ];

  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: '0F172A' }
  };

  entries.forEach(entry => {
    worksheet.addRow({
      date: new Date(entry.createdAt).toLocaleString(),
      productName: entry.product?.name || 'N/A',
      sku: entry.product?.sku || 'N/A',
      movementType: entry.movementType,
      quantity: entry.movementType === 'OUT' ? -Math.abs(entry.quantity) : entry.quantity,
      balanceAfter: entry.balanceAfter,
      reference: entry.referenceType || 'N/A',
      loggedBy: entry.createdBy?.name || 'System'
    });
  });

  return await workbook.xlsx.writeBuffer();
};

const generateOperatorWorkLogExcelReport = async (workOrders, userName) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('My Work Log');

  worksheet.columns = [
    { header: 'MO Number', key: 'moNumber', width: 18 },
    { header: 'Operation Name', key: 'operationName', width: 30 },
    { header: 'Work Center', key: 'workCenter', width: 25 },
    { header: 'Status', key: 'status', width: 15 },
    { header: 'Planned Min', key: 'plannedMin', width: 15 },
    { header: 'Actual Min Logged', key: 'actualMin', width: 18 },
    { header: 'Completed At', key: 'completedAt', width: 20 }
  ];

  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: '2563EB' }
  };

  workOrders.forEach(wo => {
    worksheet.addRow({
      moNumber: wo.mo?.orderNumber || 'N/A',
      operationName: wo.operationName,
      workCenter: wo.workCenter?.name || 'N/A',
      status: wo.status,
      plannedMin: wo.plannedDurationMinutes,
      actualMin: wo.actualDurationMinutes,
      completedAt: wo.completedAt ? new Date(wo.completedAt).toLocaleString() : 'N/A'
    });
  });

  return await workbook.xlsx.writeBuffer();
};

module.exports = {
  generateMOExcelReport,
  generateStockLedgerExcelReport,
  generateOperatorWorkLogExcelReport
};
