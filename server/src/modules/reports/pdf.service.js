const PDFDocument = require('pdfkit');

const generatePDFReport = ({ title, subtitle, columns, rows }) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const buffers = [];

      doc.on('data', buffer => buffers.push(buffer));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      // Header Branding
      doc.fillColor('#1E293B').fontSize(22).text('FlowManufact', { align: 'left' });
      doc.fontSize(10).fillColor('#64748B').text('Manufacturing Execution System Report', { align: 'left' });
      doc.moveDown(0.5);

      doc.strokeColor('#CBD5E1').lineWidth(1).moveTo(40, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(1);

      // Title & Subtitle
      doc.fillColor('#0F172A').fontSize(16).text(title, { underline: true });
      if (subtitle) {
        doc.fontSize(10).fillColor('#475569').text(subtitle);
      }
      doc.moveDown(1);

      // Render Simple Table
      let startY = doc.y;
      const startX = 40;
      const colWidth = Math.floor(510 / columns.length);

      // Draw Table Header
      doc.rect(startX, startY, 510, 24).fill('#2563EB');
      doc.fillColor('#FFFFFF').fontSize(9);

      columns.forEach((col, idx) => {
        doc.text(col, startX + (idx * colWidth) + 5, startY + 7, { width: colWidth - 10, truncate: true });
      });

      startY += 28;
      doc.fontSize(8).fillColor('#334155');

      rows.forEach((row, rowIndex) => {
        if (startY > 750) {
          doc.addPage();
          startY = 40;
        }

        // Alternating Row Background
        if (rowIndex % 2 === 1) {
          doc.rect(startX, startY - 3, 510, 20).fill('#F8FAFC');
        }

        doc.fillColor('#1E293B');
        row.forEach((cellText, colIndex) => {
          doc.text(String(cellText || ''), startX + (colIndex * colWidth) + 5, startY, {
            width: colWidth - 10,
            truncate: true
          });
        });

        startY += 20;
      });

      // Footer
      doc.fontSize(8).fillColor('#94A3B8').text(`Generated on ${new Date().toLocaleString()} by FlowManufact System`, 40, 780, { align: 'center' });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = {
  generatePDFReport
};
