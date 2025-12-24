import React, { useState, useEffect } from 'react';
import { ordersAPI } from '../../services/api';
import { Package, Clock, CheckCircle, Truck, MapPin, Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MyOrders = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyOrders();
  }, []);

  const fetchMyOrders = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getMyOrders();
      console.log('My orders:', response.data);
      setMyOrders(response.data.data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setMyOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteOrder = async (orderId) => {
    if (!window.confirm('Apakah Anda yakin sudah menerima pesanan ini?')) {
      return;
    }

    try {
      await ordersAPI.updateStatus(orderId, { status: 'completed' });
      alert('Pesanan berhasil diselesaikan. Terima kasih!');
      fetchMyOrders(); // Refresh orders list
    } catch (err) {
      console.error('Failed to complete order', err);
      alert('Gagal menyelesaikan pesanan. Silakan coba lagi.');
    }
  };
  
  const filteredOrders = myOrders.filter(order => {
    if (filter === 'all') return true;
    if (filter === 'waiting') return order.status === 'waiting_confirmation';
    if (filter === 'progress') return ['pending', 'processing', 'shipped', 'ready_for_pickup'].includes(order.status);
    if (filter === 'completed') return order.status === 'completed';
    return true;
  });

  const getStatusLabel = (status) => {
    const labels = {
      'waiting_payment': 'Menunggu Pembayaran',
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'waiting_payment':
      case 'waiting_confirmation':
        return <Clock className="text-orange-500" size={20} />;
      case 'processing':
        return <Package className="text-blue-500" size={20} />;
      case 'shipped':
      case 'ready_for_pickup':
        return <Truck className="text-purple-500" size={20} />;
      case 'completed':
        return <CheckCircle className="text-green-500" size={20} />;
      default:
        return <Package className="text-gray-500" size={20} />;
    }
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
        <h1 className="text-2xl font-bold text-gray-900">Pesanan Saya</h1>
        <p className="text-gray-500">Riwayat pembelian dari game Kriya-Quest</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {[
          { key: 'all', label: 'Semua', count: myOrders.length },
          { key: 'waiting', label: 'Perlu Konfirmasi', count: myOrders.filter(o => o.status === 'waiting_confirmation').length },
          { key: 'progress', label: 'Dalam Proses', count: myOrders.filter(o => ['pending', 'processing', 'shipped', 'ready_for_pickup'].includes(o.status)).length },
          { key: 'completed', label: 'Selesai', count: myOrders.filter(o => o.status === 'completed').length }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
              filter === tab.key
                ? 'bg-primary text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {tab.label} {tab.count > 0 && `(${tab.count})`}
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <Package size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Tidak Ada Pesanan</h3>
            <p className="text-gray-500">Belum ada pesanan di kategori ini.</p>
          </div>
        ) : (
          filteredOrders.map(order => (
            <div key={order._id} className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  {getStatusIcon(order.status)}
                  <div>
                    <h3 className="font-bold text-gray-900">{order.orderId}</h3>
                    <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                  {getStatusLabel(order.status)}
                </span>
              </div>

              <div className="p-4">
                {/* Product Items */}
                {order.products.map((item, idx) => (
                  <div key={idx} className="flex gap-4 mb-4">
                    <img 
                      src={item.productSnapshot?.imageUrl || 'https://via.placeholder.com/80'} 
                      alt={item.productSnapshot?.name}
                      className="w-20 h-20 rounded-lg object-cover border border-gray-200"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{item.productSnapshot?.name || 'Produk'}</h4>
                      <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                      <p className="text-sm font-bold text-primary mt-1">
                        Rp {item.price.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Shipping Info */}
                {order.shippingMethod && (
                  <div className="bg-gray-50 p-3 rounded-lg mb-4">
                    <div className="flex items-start gap-2 text-sm">
                      {order.shippingMethod === 'courier' ? (
                        <>
                          <Truck className="text-gray-400 mt-0.5" size={16} />
                          <div className="flex-1">
                            <p className="font-medium text-gray-700">Pengiriman via {order.courierName || 'Kurir'}</p>
                            {order.resiNumber && (
                              <p className="text-gray-500">Resi: {order.resiNumber}</p>
                            )}
                            {order.shippingAddress && (
                              <p className="text-gray-500 text-xs mt-1">
                                {order.shippingAddress.fullAddress}, {order.shippingAddress.city}
                              </p>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <MapPin className="text-gray-400 mt-0.5" size={16} />
                          <div>
                            <p className="font-medium text-gray-700">Ambil Sendiri di Toko</p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Total & Actions */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                  <div>
                    <p className="text-xs text-gray-500">Total Pembayaran</p>
                    <p className="text-lg font-bold text-gray-900">
                      Rp {order.totalAmount.toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {order.status === 'waiting_confirmation' && (
                      <button
                        onClick={() => navigate(`/customer/orders/${order._id}/confirm`)}
                        className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-yellow-600 font-medium text-sm"
                      >
                        Konfirmasi Pengiriman
                      </button>
                    )}
                    {(order.status === 'shipped' || order.status === 'ready_for_pickup') && (
                      <button
                        onClick={() => handleCompleteOrder(order._id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm"
                      >
                        Terima Pesanan
                      </button>
                    )}
                    <button
                      onClick={() => navigate(`/customer/orders/${order._id}`)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm"
                    >
                      Lihat Detail
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyOrders;
