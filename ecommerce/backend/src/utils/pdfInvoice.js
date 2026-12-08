const PDFDocument = require('pdfkit');

/**
 * Generate PDF Invoice and stream it to the response
 * @param {Object} order Mongoose order model instance
 * @param {Object} res Express response object
 */
const generateInvoicePDF = (order, res) => {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  // Header / Branding
  doc
    .fillColor('#6d28d9') // Primary Violet
    .fontSize(24)
    .text('ANTIGRAVITY STORE', 50, 45)
    .fillColor('#4b5563')
    .fontSize(10)
    .text('AI Powered E-Commerce Platform', 50, 75)
    .text('123 Innovation Way, Tech City, CA 94016', 50, 90)
    .moveDown();

  // Invoice Title & Info
  doc
    .fillColor('#1f2937')
    .fontSize(20)
    .text('INVOICE', 380, 45, { align: 'right' })
    .fontSize(9)
    .fillColor('#6b7280')
    .text(`Invoice No: INV-${order._id.toString().toUpperCase().slice(-6)}`, 380, 70, { align: 'right' })
    .text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 380, 85, { align: 'right' })
    .text(`Status: ${order.orderStatus.toUpperCase()}`, 380, 100, { align: 'right' })
    .moveDown();

  // Horizontal Rule
  doc.moveTo(50, 125).lineTo(545, 125).strokeColor('#e5e7eb').lineWidth(1).stroke();

  // Billing details
  doc
    .fillColor('#1f2937')
    .fontSize(12)
    .text('Bill To:', 50, 145)
    .fontSize(10)
    .fillColor('#4b5563')
    .text(order.user && order.user.name ? order.user.name : 'Valued Customer', 50, 160)
    .text(order.shippingAddress.address, 50, 175)
    .text(`${order.shippingAddress.city}, ${order.shippingAddress.postalCode}`, 50, 190)
    .text(order.shippingAddress.country, 50, 205);

  // Payment details
  doc
    .fillColor('#1f2937')
    .fontSize(12)
    .text('Payment Details:', 380, 145, { align: 'left' })
    .fontSize(10)
    .fillColor('#4b5563')
    .text(`Method: ${order.paymentMethod}`, 380, 160)
    .text(`Paid: ${order.isPaid ? 'Yes (At ' + new Date(order.paidAt).toLocaleDateString() + ')' : 'No (Pending COD)'}`, 380, 175);

  // Table Header
  const tableTop = 240;
  doc
    .fillColor('#f9fafb')
    .rect(50, tableTop, 495, 25)
    .fill();

  doc
    .fillColor('#1f2937')
    .fontSize(10)
    .font('Helvetica-Bold')
    .text('Item Description', 60, tableTop + 7)
    .text('Qty', 350, tableTop + 7, { width: 30, align: 'center' })
    .text('Price', 400, tableTop + 7, { width: 60, align: 'right' })
    .text('Total', 480, tableTop + 7, { width: 60, align: 'right' })
    .font('Helvetica');

  // Table Body Rows
  let currentY = tableTop + 25;
  
  order.orderItems.forEach((item, idx) => {
    // Alternating rows background
    if (idx % 2 === 1) {
      doc.fillColor('#fafafa').rect(50, currentY, 495, 20).fill();
    }
    
    doc
      .fillColor('#4b5563')
      .fontSize(9)
      .text(item.name, 60, currentY + 6)
      .text(item.quantity.toString(), 350, currentY + 6, { width: 30, align: 'center' })
      .text(`$${item.price.toFixed(2)}`, 400, currentY + 6, { width: 60, align: 'right' })
      .text(`$${(item.quantity * item.price).toFixed(2)}`, 480, currentY + 6, { width: 60, align: 'right' });

    currentY += 20;
  });

  // Totals calculations box
  const totalsTop = currentY + 20;
  
  doc.moveTo(350, totalsTop).lineTo(545, totalsTop).strokeColor('#e5e7eb').lineWidth(1).stroke();

  doc
    .fontSize(9)
    .fillColor('#6b7280')
    .text('Subtotal:', 350, totalsTop + 10)
    .text(`$${order.itemsPrice.toFixed(2)}`, 480, totalsTop + 10, { width: 60, align: 'right' })

    .text('Shipping:', 350, totalsTop + 25)
    .text(`$${order.shippingPrice.toFixed(2)}`, 480, totalsTop + 25, { width: 60, align: 'right' })

    .text('Tax (10%):', 350, totalsTop + 40)
    .text(`$${order.taxPrice.toFixed(2)}`, 480, totalsTop + 40, { width: 60, align: 'right' })

    .fontSize(11)
    .fillColor('#1f2937')
    .font('Helvetica-Bold')
    .text('Total Amount:', 350, totalsTop + 60)
    .text(`$${order.totalPrice.toFixed(2)}`, 480, totalsTop + 60, { width: 60, align: 'right' })
    .font('Helvetica');

  // Thank You Footer
  doc
    .fillColor('#9ca3af')
    .fontSize(8)
    .text('Thank you for shopping with us! If you have questions about this invoice, contact support@antigravity.store', 50, 750, { align: 'center' });

  // Stream document
  doc.pipe(res);
  doc.end();
};

module.exports = { generateInvoicePDF };
