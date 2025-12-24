import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateInvoicePDF = (order) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', 105, 20, { align: 'center' });
  
  // Logo placeholder (optional)
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Kriya-Quest', 105, 28, { align: 'center' });
  doc.text('Platform Kerajinan Tradisional', 105, 34, { align: 'center' });
  
  // Order Info
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Order ID:', 14, 50);
  doc.setFont('helvetica', 'normal');
  doc.text(order.orderId, 45, 50);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Tanggal:', 14, 56);
  doc.setFont('helvetica', 'normal');
  doc.text(new Date(order.createdAt).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }), 45, 56);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Status:', 14, 62);
  doc.setFont('helvetica', 'normal');
  const statusText = {
    'waiting_confirmation': 'Menunggu Konfirmasi',
    'pending': 'Pending',
    'processing': 'Sedang Diproses',
    'shipped': 'Dikirim',
    'ready_for_pickup': 'Siap Diambil',
    'completed': 'Selesai',
    'cancelled': 'Dibatalkan'
  }[order.status] || order.status;
  doc.text(statusText, 45, 62);
  
  // Customer Info
  doc.setFont('helvetica', 'bold');
  doc.text('Informasi Pembeli:', 14, 75);
  doc.setFont('helvetica', 'normal');
  doc.text(`Nama: ${order.buyer?.name || 'N/A'}`, 14, 81);
  doc.text(`Email: ${order.buyer?.email || 'N/A'}`, 14, 87);
  doc.text(`Telepon: ${order.buyer?.phone || 'N/A'}`, 14, 93);
  
  // Shipping Info
  if (order.shippingMethod) {
    doc.setFont('helvetica', 'bold');
    doc.text('Informasi Pengiriman:', 120, 75);
    doc.setFont('helvetica', 'normal');
    const shippingText = order.shippingMethod === 'courier' ? 'Kurir' : 'Pickup di Toko';
    doc.text(`Metode: ${shippingText}`, 120, 81);
    
    if (order.shippingMethod === 'courier' && order.shippingAddress) {
      doc.text(`Penerima: ${order.shippingAddress.recipientName || 'N/A'}`, 120, 87);
      doc.text(`No. HP: ${order.shippingAddress.phone || 'N/A'}`, 120, 93);
      if (order.resiNumber) {
        doc.text(`No. Resi: ${order.resiNumber}`, 120, 99);
      }
    }
  }
  
  // Products Table
  const tableStartY = 110;
  autoTable(doc, {
    startY: tableStartY,
    head: [['No', 'Nama Produk', 'Qty', 'Harga Satuan', 'Subtotal']],
    body: order.products.map((item, index) => [
      index + 1,
      item.productName,
      item.quantity,
      `Rp ${item.price.toLocaleString('id-ID')}`,
      `Rp ${(item.price * item.quantity).toLocaleString('id-ID')}`
    ]),
    theme: 'striped',
    headStyles: {
      fillColor: [212, 175, 55], // Primary color (gold)
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 9,
      cellPadding: 3
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 80 },
      2: { cellWidth: 15, halign: 'center' },
      3: { cellWidth: 35, halign: 'right' },
      4: { cellWidth: 40, halign: 'right' }
    }
  });
  
  // Total
  const finalY = doc.lastAutoTable.finalY + 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('TOTAL:', 130, finalY);
  doc.text(`Rp ${order.totalAmount.toLocaleString('id-ID')}`, 190, finalY, { align: 'right' });
  
  // Payment Info
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Metode Pembayaran: ${order.paymentMethod === 'game_coin' ? 'Koin Game (Dibayar di Game)' : order.paymentMethod}`, 14, finalY + 10);
  doc.text(`Status Pembayaran: ${order.paymentStatus === 'paid' ? 'LUNAS' : 'Belum Lunas'}`, 14, finalY + 15);
  
  // Notes
  if (order.notes) {
    doc.setFont('helvetica', 'bold');
    doc.text('Catatan:', 14, finalY + 25);
    doc.setFont('helvetica', 'normal');
    doc.text(order.notes, 14, finalY + 30, { maxWidth: 180 });
  }
  
  // Footer
  const pageHeight = doc.internal.pageSize.height;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.text('Terima kasih telah berbelanja di Kriya-Quest!', 105, pageHeight - 20, { align: 'center' });
  doc.text('Dokumen ini digenerate otomatis oleh sistem.', 105, pageHeight - 15, { align: 'center' });
  doc.text(`Dicetak pada: ${new Date().toLocaleString('id-ID')}`, 105, pageHeight - 10, { align: 'center' });
  
  // Save PDF
  doc.save(`Invoice-${order.orderId}.pdf`);
};
