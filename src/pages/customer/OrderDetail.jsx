import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, Clock, CheckCircle, Truck, MapPin, Phone, Mail, User } from 'lucide-react';
import { ordersAPI } from '../../services/api';

const OrderDetail = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const res = await ordersAPI.getById(orderId);
      setOrder(res.data.data);
    } catch (err) {
      console.error('Failed to fetch order', err);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteOrder = async () => {
    if (!window.confirm('Apakah Anda yakin sudah menerima pesanan ini?')) {
      return;
    }

    try {
      await ordersAPI.updateStatus(orderId, { status: 'completed' });
      alert('Pesanan berhasil diselesaikan. Terima kasih!');
      fetchOrder(); // Refresh order data
    } catch (err) {
      console.error('Failed to complete order', err);
      alert('Gagal menyelesaikan pesanan. Silakan coba lagi.');
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      'waiting_confirmation': 'Perlu Konfirmasi',
      'pending': 'Diproses',
      'processing': 'Sedang Dikemas',
      'shipped': 'Dikirim',
      'ready_for_pickup': 'Siap Diambil',
      'completed': 'Selesai',
      'cancelled': 'Dibatalkan'
    };
    return labels[status] || status;
  };

  // Generate proper timeline based on order status
  const getOrderTimeline = (order) => {
    if (!order) return [];
    
    const timeline = [];
    
    // Always show: Order Created
    timeline.push({
      status: 'created',
      label: 'Pesanan Dibuat',
      date: order.createdAt,
      notes: 'Order created from game, paid with game coin, waiting customer to choose shipping method'
    });

    // If confirmed: Customer Confirmed
    if (order.status !== 'waiting_confirmation' && order.status !== 'cancelled') {
      timeline.push({
        status: 'confirmed',
        label: 'Customer Konfirmasi',
        date: order.confirmedAt || order.updatedAt,
        notes: order.shippingMethod === 'courier' ? 'Customer confirmed delivery method' : 'Customer chose pickup at store'
      });
    }

    // If processing or beyond: Processing
    if (['processing', 'shipped', 'ready_for_pickup', 'completed'].includes(order.status)) {
      timeline.push({
        status: 'processing',
        label: 'Sedang Dikemas',
        date: order.processedAt || order.updatedAt,
        notes: 'Packing order'
      });
    }

    // If shipped: Shipped
    if (order.status === 'shipped' || (order.status === 'completed' && order.shippingMethod === 'courier')) {
      timeline.push({
        status: 'shipped',
        label: 'Dikirim',
        date: order.shippedAt || order.updatedAt,
        notes: order.courierName && order.resiNumber 
          ? `Package shipped via ${order.courierName}` 
          : 'Package shipped'
      });
    }

    // If ready for pickup: Ready
    if (order.status === 'ready_for_pickup' || (order.status === 'completed' && order.shippingMethod === 'pickup')) {
      timeline.push({
        status: 'ready_for_pickup',
        label: 'Siap Diambil',
        date: order.readyAt || order.updatedAt,
        notes: 'Ready for customer pickup'
      });
    }

    // If completed: Completed
    if (order.status === 'completed') {
      timeline.push({
        status: 'completed',
        label: 'Selesai',
        date: order.completedAt || order.updatedAt,
        notes: 'Order completed'
      });
    }

    // If cancelled: Cancelled
    if (order.status === 'cancelled') {
      timeline.push({
        status: 'cancelled',
        label: 'Dibatalkan',
        date: order.cancelledAt || order.updatedAt,
        notes: order.cancellationReason || 'Status changed to cancelled'
      });
    }

    return timeline.reverse(); // Show latest first
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'waiting_payment':
      case 'waiting_confirmation':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'processing':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'shipped':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'ready_for_pickup':
        return 'bg-cyan-100 text-cyan-700 border-cyan-200';
      case 'completed':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'waiting_payment':
      case 'waiting_confirmation':
        return <Clock className="text-orange-500" size={24} />;
      case 'processing':
        return <Package className="text-blue-500" size={24} />;
      case 'shipped':
      case 'ready_for_pickup':
        return <Truck className="text-purple-500" size={24} />;
      case 'completed':
        return <CheckCircle className="text-green-500" size={24} />;
      default:
        return <Package className="text-gray-500" size={24} />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-500">Memuat detail pesanan...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Pesanan tidak ditemukan</h1>
        <button
          onClick={() => navigate('/customer/orders')}
          className="text-primary hover:text-yellow-600"
        >
          Kembali ke Pesanan Saya
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <button
        onClick={() => navigate('/customer/orders')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft size={20} />
        <span>Kembali ke Pesanan Saya</span>
      </button>

      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Detail Pesanan</h1>
            <p className="text-gray-500">Order ID: <strong className="text-gray-900">{order.orderId}</strong></p>
            <p className="text-sm text-gray-500">
              Dibuat: {new Date(order.createdAt).toLocaleDateString('id-ID', { 
                day: 'numeric', 
                month: 'long', 
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {getStatusIcon(order.status)}
            <div>
              <p className="text-sm text-gray-500">Status</p>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(order.status)}`}>
                {getStatusLabel(order.status)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Products */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Package size={20} />
              Produk
            </h3>
            <div className="space-y-4">
              {order.products.map((item, idx) => (
                <div key={idx} className="flex gap-4 pb-4 border-b border-gray-200 last:border-0 last:pb-0">
                  <img
                    src={item.productSnapshot?.imageUrl || 'https://via.placeholder.com/80'}
                    alt={item.productSnapshot?.name}
                    className="w-20 h-20 rounded-lg object-cover border border-gray-200"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.productSnapshot?.name}</h4>
                    <p className="text-sm text-gray-500">
                      Pengrajin: {item.productSnapshot?.artisanName || 'N/A'}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-sm text-gray-600">Jumlah: {item.quantity}x</p>
                      <p className="font-bold text-gray-900">Rp {item.price.toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">Total Pembayaran</span>
                <span className="text-2xl font-bold text-primary">
                  Rp {order.totalAmount.toLocaleString('id-ID')}
                </span>
              </div>
              <p className="text-sm text-green-600 mt-2">
                ✅ Dibayar dengan {order.paymentMethod === 'game_coin' ? 'Koin Game' : 'Midtrans'}
              </p>
            </div>
          </div>

          {/* Shipping Info */}
          {(order.shippingMethod || order.status !== 'waiting_confirmation') && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                {order.shippingMethod === 'courier' ? <Truck size={20} /> : <MapPin size={20} />}
                Informasi Pengiriman
              </h3>
              
              {order.shippingMethod === 'courier' && order.shippingAddress ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Metode Pengiriman</p>
                    <p className="font-medium text-gray-900">
                      Kurir - {order.courierName || 'Akan ditentukan'}
                    </p>
                    {order.resiNumber && (
                      <p className="text-sm text-primary mt-1">
                        No. Resi: <strong>{order.resiNumber}</strong>
                      </p>
                    )}
                  </div>
                  <div className="pt-3 border-t border-gray-200">
                    <p className="text-sm text-gray-500 mb-2">Alamat Pengiriman</p>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="font-medium text-gray-900">{order.shippingAddress.recipientName}</p>
                      <p className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                        <Phone size={14} />
                        {order.shippingAddress.phone}
                      </p>
                      <p className="text-sm text-gray-700 mt-2">{order.shippingAddress.fullAddress}</p>
                      <p className="text-sm text-gray-600">
                        {order.shippingAddress.district}, {order.shippingAddress.city}, {order.shippingAddress.province} {order.shippingAddress.postalCode}
                      </p>
                      {order.shippingAddress.notes && (
                        <p className="text-xs text-gray-500 mt-2 italic">
                          Catatan: {order.shippingAddress.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : order.shippingMethod === 'pickup' ? (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="font-medium text-blue-900 mb-2">Ambil Sendiri di Toko</p>
                  <p className="text-sm text-blue-700">
                    Pesanan akan diambil langsung di toko pengrajin. Anda akan dihubungi ketika pesanan sudah siap.
                  </p>
                </div>
              ) : (
                <div className="bg-orange-50 p-4 rounded-lg">
                  <p className="text-sm text-orange-700">
                    Metode pengiriman belum dikonfirmasi. Silakan konfirmasi pengiriman terlebih dahulu.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Customer Notes */}
          {order.customerNotes && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-bold text-gray-900 mb-3">Catatan Customer</h3>
              <p className="text-gray-700 text-sm">{order.customerNotes}</p>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Timeline */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="font-bold text-gray-900 mb-4">Timeline Pesanan</h3>
            <div className="space-y-4">
              {getOrderTimeline(order).map((item, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${idx === 0 ? 'bg-primary' : 'bg-gray-300'}`}></div>
                    {idx < getOrderTimeline(order).length - 1 && (
                      <div className="w-0.5 h-full bg-gray-200 my-1"></div>
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <p className="font-medium text-gray-900 text-sm">
                      {item.label}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(item.date).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                    {item.notes && (
                      <p className="text-xs text-gray-600 mt-1">{item.notes}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          {order.status === 'waiting_confirmation' && (
            <button
              onClick={() => navigate(`/customer/orders/${order._id}/confirm`)}
              className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-yellow-600 transition-colors"
            >
              Konfirmasi Pengiriman
            </button>
          )}

          {(order.status === 'shipped' || order.status === 'ready_for_pickup') && (
            <button
              onClick={handleCompleteOrder}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle size={20} />
              Terima Pesanan
            </button>
          )}

          {order.status === 'completed' && (
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <p className="text-center font-medium text-green-700">✅ Pesanan Selesai</p>
              <p className="text-xs text-center text-green-600 mt-1">Terima kasih atas pembelian Anda!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
