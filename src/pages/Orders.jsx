import React, { useState, useEffect } from 'react';
import { ordersAPI, ORDER_STATUS, STATUS_DISPLAY } from '../services/api';
import { Eye, Download, X, Package, User, Calendar, DollarSign, MapPin, Truck, CheckCircle2 } from 'lucide-react';
import { generateInvoicePDF } from '../utils/pdfGenerator';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewOrder, setViewOrder] = useState(null);
  const [updateStatusModal, setUpdateStatusModal] = useState(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [courierName, setCourierName] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Get user role
  const getUserRole = () => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      return user.role;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const userRole = getUserRole();
      
      // Admin uses different endpoint
      const response = userRole === 'admin' 
        ? await ordersAPI.getAllOrders()
        : await ordersAPI.getStoreOrders();
      
      setOrders(response.data.data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      const userRole = getUserRole();
      const errorMsg = userRole === 'admin' 
        ? 'Gagal memuat pesanan. Coba refresh halaman.'
        : 'Gagal memuat pesanan. Pastikan Anda sudah login sebagai craftsman.';
      alert(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = (order) => {
    try {
      generateInvoicePDF(order);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Gagal generate PDF. Silakan coba lagi.');
    }
  };

  const handleUpdateStatus = (order) => {
    setUpdateStatusModal(order);
    setSelectedStatus(order.status);
    setTrackingNumber(order.trackingNumber || '');
  };

  const submitStatusUpdate = async () => {
    if (!selectedStatus) {
      alert('Pilih status terlebih dahulu!');
      return;
    }
    
    // Validate resi for shipped status
    if (selectedStatus === ORDER_STATUS.SHIPPED && !trackingNumber) {
      alert('Nomor resi wajib diisi untuk status Shipped!');
      return;
    }
    
    if (selectedStatus === ORDER_STATUS.SHIPPED && !courierName) {
      alert('Nama kurir wajib diisi untuk status Shipped!');
      return;
    }
    
    try {
      const updateData = {
        status: selectedStatus
      };
      
      if (trackingNumber) {
        updateData.resiNumber = trackingNumber;
      }
      
      if (courierName) {
        updateData.courierName = courierName;
      }
      
      await ordersAPI.updateStatus(updateStatusModal._id, updateData);
      alert('✅ Status berhasil diupdate! WhatsApp notification telah terkirim ke pembeli.');
      fetchOrders();
      setUpdateStatusModal(null);
      setTrackingNumber('');
      setCourierName('');
      setSelectedStatus('');
    } catch (error) {
      console.error('Error updating status:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Gagal update status. Coba lagi.';
      alert('❌ ' + errorMsg);
    }
  };

  // Get available next statuses based on current status
  const getNextStatuses = (currentStatus, shippingMethod) => {
    const statusFlow = {
      'pending': [
        { value: ORDER_STATUS.PROCESSING, label: 'Processing - Sedang Dikemas' },
        { value: ORDER_STATUS.CANCELLED, label: 'Cancelled - Dibatalkan' }
      ],
      'processing': shippingMethod === 'courier' 
        ? [
            { value: ORDER_STATUS.SHIPPED, label: 'Shipped - Dikirim via Kurir' },
            { value: ORDER_STATUS.CANCELLED, label: 'Cancelled - Dibatalkan' }
          ]
        : [
            { value: ORDER_STATUS.READY_FOR_PICKUP, label: 'Ready for Pickup - Siap Diambil' },
            { value: ORDER_STATUS.CANCELLED, label: 'Cancelled - Dibatalkan' }
          ],
      'shipped': [
        // Completed hanya dari customer, bukan craftsman
      ],
      'ready_for_pickup': [
        // Completed hanya dari customer saat pickup
      ]
    };
    
    return statusFlow[currentStatus] || [];
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'waiting_confirmation': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'processing': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'shipped': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'ready_for_pickup': return 'bg-cyan-100 text-cyan-700 border-cyan-200';
      case 'completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-500">Memuat pesanan...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Daftar Pesanan</h1>
        <p className="text-gray-500">Pantau status pesanan masuk dari pelanggan.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 font-medium text-gray-500 text-sm">ID Pesanan</th>
                <th className="px-6 py-4 font-medium text-gray-500 text-sm">Pelanggan</th>
                <th className="px-6 py-4 font-medium text-gray-500 text-sm">Tanggal</th>
                <th className="px-6 py-4 font-medium text-gray-500 text-sm">Total</th>
                <th className="px-6 py-4 font-medium text-gray-500 text-sm">Status</th>
                <th className="px-6 py-4 font-medium text-gray-500 text-sm text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {order.orderId}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    <div>
                      <p className="font-medium">{order.buyer?.name || 'N/A'}</p>
                      <p className="text-xs text-gray-500">{order.buyer?.phone || 'N/A'}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {new Date(order.createdAt).toLocaleDateString('id-ID')}
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    Rp {order.totalAmount.toLocaleString('id-ID')}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                      {STATUS_DISPLAY[order.status] || order.status}
                    </span>
                    {order.shippingMethod && (order.status === 'shipped' || order.status === 'ready_for_pickup' || order.status === 'completed') && (
                      <p className="text-xs text-gray-500 mt-1">
                        {order.shippingMethod === 'courier' ? '🚚 Kurir' : '🏪 Pickup'}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => setViewOrder(order)}
                        className="p-2 text-gray-400 hover:text-primary hover:bg-yellow-50 rounded-lg transition-colors" 
                        title="Lihat Detail"
                      >
                        <Eye size={18} />
                      </button>
                      {order.status !== 'completed' && order.status !== 'cancelled' && order.status !== 'waiting_confirmation' && (
                        <button 
                          onClick={() => handleUpdateStatus(order)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" 
                          title="Update Status"
                        >
                          <CheckCircle2 size={18} />
                        </button>
                      )}
                      <button 
                        onClick={() => handleDownloadInvoice(order)}
                        className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" 
                        title="Download Invoice"
                      >
                        <Download size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Order Detail Modal */}
      {viewOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setViewOrder(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>
            
            <h2 className="text-xl font-bold text-gray-900 mb-6">Detail Pesanan</h2>
            
            <div className="space-y-6">
              {/* Order Header */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{viewOrder.orderId}</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      <Calendar className="inline mr-1" size={14} />
                      {new Date(viewOrder.createdAt).toLocaleString('id-ID')}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(viewOrder.status)}`}>
                    {STATUS_DISPLAY[viewOrder.status] || viewOrder.status}
                  </span>
                </div>
              </div>

              {/* Customer Info */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <User size={18} />
                  Informasi Pelanggan
                </h4>
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Nama:</span>
                    <span className="font-medium text-gray-900">{viewOrder.buyer?.name || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Email:</span>
                    <span className="font-medium text-gray-900">{viewOrder.buyer?.email || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Telepon:</span>
                    <span className="font-medium text-gray-900">{viewOrder.buyer?.phone || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Shipping Info */}
              {viewOrder.shippingMethod && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Truck size={18} />
                    Informasi Pengiriman
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Metode:</span>
                      <span className="font-medium text-gray-900">
                        {viewOrder.shippingMethod === 'courier' ? '🚚 Kurir' : '🏪 Pickup di Toko'}
                      </span>
                    </div>
                    {viewOrder.shippingMethod === 'courier' && viewOrder.shippingAddress && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Penerima:</span>
                          <span className="font-medium text-gray-900">{viewOrder.shippingAddress.recipientName || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">No. HP:</span>
                          <span className="font-medium text-gray-900">{viewOrder.shippingAddress.phone || 'N/A'}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-gray-500">Alamat:</span>
                          <span className="font-medium text-gray-900 text-sm">
                            {viewOrder.shippingAddress.fullAddress}, {viewOrder.shippingAddress.district}, {viewOrder.shippingAddress.postalCode}
                          </span>
                        </div>
                      </>
                    )}
                    {viewOrder.status === 'shipped' && (
                      <>
                        <div className="border-t border-gray-200 pt-2 mt-2">
                          <div className="flex justify-between">
                            <span className="text-gray-500">Ekspedisi:</span>
                            <span className="font-bold text-primary">{viewOrder.courierName || 'Belum diisi'}</span>
                          </div>
                          <div className="flex justify-between mt-2">
                            <span className="text-gray-500">No. Resi:</span>
                            <span className="font-mono font-bold text-blue-600">{viewOrder.resiNumber || 'Belum diisi'}</span>
                          </div>
                        </div>
                      </>
                    )}
                    {viewOrder.shippingAddress?.notes && (
                      <div className="flex flex-col gap-1 pt-2 border-t border-gray-200">
                        <span className="text-gray-500">Catatan:</span>
                        <span className="text-gray-700 text-sm italic">{viewOrder.shippingAddress.notes}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Order Items */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Package size={18} />
                  Item Pesanan
                </h4>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-2 text-left text-gray-500 font-medium">Produk</th>
                        <th className="px-4 py-2 text-center text-gray-500 font-medium">Qty</th>
                        <th className="px-4 py-2 text-right text-gray-500 font-medium">Harga</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewOrder.products.map((item, idx) => (
                        <tr key={idx} className="border-b border-gray-200">
                          <td className="px-4 py-3">{item.productName}</td>
                          <td className="px-4 py-3 text-center">{item.quantity}</td>
                          <td className="px-4 py-3 text-right">Rp {item.price.toLocaleString('id-ID')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Total */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                    <DollarSign size={18} />
                    Total Pembayaran
                  </h4>
                  <span className="text-2xl font-bold text-primary">
                    Rp {viewOrder.totalAmount.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => handleDownloadInvoice(viewOrder)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-yellow-600 font-medium"
                >
                  <Download size={18} />
                  Download Invoice
                </button>
                <button
                  onClick={() => setViewOrder(null)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Update Status Modal */}
      {updateStatusModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Update Status Pesanan</h3>
            <p className="text-sm text-gray-500 mb-4">Pesanan: <strong>{updateStatusModal.orderId}</strong></p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status Saat Ini</label>
                <div className="px-3 py-2 bg-gray-50 rounded-lg border border-gray-200">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(updateStatusModal.status)}`}>
                    {STATUS_DISPLAY[updateStatusModal.status]}
                  </span>
                </div>
              </div>

              {/* Only show status selector if there are next statuses available */}
              {getNextStatuses(updateStatusModal.status, updateStatusModal.shippingMethod).length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status Selanjutnya</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    <option value="">Pilih Status</option>
                    {getNextStatuses(updateStatusModal.status, updateStatusModal.shippingMethod).map((status) => (
                      <option key={status.value} value={status.value}>{status.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Show final status info */}
              {getNextStatuses(updateStatusModal.status, updateStatusModal.shippingMethod).length === 0 && (
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-700">
                      <strong>ℹ️ Status Sudah Final</strong>
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      Pesanan menunggu konfirmasi penerimaan dari pembeli. Status akan otomatis berubah menjadi "Completed" setelah pembeli konfirmasi barang sudah diterima.
                    </p>
                  </div>
                )}

              {/* Show shipping info for shipped orders */}
              {updateStatusModal.status === 'shipped' && updateStatusModal.courierName && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h4 className="font-semibold text-purple-900 mb-2 flex items-center gap-2">
                    📦 Informasi Pengiriman
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-purple-600">Ekspedisi:</span>
                      <span className="font-bold text-purple-900">{updateStatusModal.courierName}</span>
                    </div>
                    {updateStatusModal.resiNumber && (
                      <div className="flex justify-between">
                        <span className="text-purple-600">No. Resi:</span>
                        <span className="font-mono font-bold text-purple-900">{updateStatusModal.resiNumber}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Show shipping info for ready_for_pickup orders */}
              {updateStatusModal.status === 'ready_for_pickup' && (
                <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4">
                  <h4 className="font-semibold text-cyan-900 mb-2 flex items-center gap-2">
                    🏪 Pesanan Siap Diambil
                  </h4>
                  <p className="text-sm text-cyan-700">
                    Pesanan sudah siap untuk diambil di toko. Menunggu pembeli untuk pickup dan konfirmasi penerimaan.
                  </p>
                </div>
              )}

              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-xs text-blue-700">
                  <strong>ℹ️ Info:</strong> Pembeli akan menerima notifikasi WhatsApp setelah status diupdate.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setUpdateStatusModal(null);
                    setTrackingNumber('');
                    setCourierName('');
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Batal
                </button>
                <button
                  onClick={submitStatusUpdate}
                  disabled={!selectedStatus}
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-yellow-600 font-medium disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Update Status
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
