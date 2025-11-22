import React, { useState } from 'react';
import { dummyOrders, ORDER_STATUS } from '../../services/api';
import { Package, Clock, CheckCircle, Truck, MapPin, Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MyOrders = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  
  // Filter orders by customer (dummy: ambil semua order)
  const myOrders = dummyOrders;
  
  const filteredOrders = myOrders.filter(order => {
    if (filter === 'all') return true;
    if (filter === 'waiting') return order.status === ORDER_STATUS.WAITING_CONFIRMATION;
    if (filter === 'progress') return [ORDER_STATUS.PENDING, ORDER_STATUS.PROCESSING, ORDER_STATUS.SHIPPED, ORDER_STATUS.READY_FOR_PICKUP].includes(order.status);
    if (filter === 'completed') return order.status === ORDER_STATUS.COMPLETED;
    return true;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case ORDER_STATUS.WAITING_CONFIRMATION:
        return <Clock className="text-orange-500" size={20} />;
      case ORDER_STATUS.PROCESSING:
        return <Package className="text-blue-500" size={20} />;
      case ORDER_STATUS.SHIPPED:
      case ORDER_STATUS.READY_FOR_PICKUP:
        return <Truck className="text-purple-500" size={20} />;
      case ORDER_STATUS.COMPLETED:
        return <CheckCircle className="text-green-500" size={20} />;
      default:
        return <Package className="text-gray-500" size={20} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case ORDER_STATUS.WAITING_CONFIRMATION:
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case ORDER_STATUS.PENDING:
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case ORDER_STATUS.PROCESSING:
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case ORDER_STATUS.SHIPPED:
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case ORDER_STATUS.READY_FOR_PICKUP:
        return 'bg-cyan-100 text-cyan-700 border-cyan-200';
      case ORDER_STATUS.COMPLETED:
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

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
          { key: 'waiting', label: 'Perlu Konfirmasi', count: myOrders.filter(o => o.status === ORDER_STATUS.WAITING_CONFIRMATION).length },
          { key: 'progress', label: 'Dalam Proses', count: myOrders.filter(o => [ORDER_STATUS.PENDING, ORDER_STATUS.PROCESSING, ORDER_STATUS.SHIPPED, ORDER_STATUS.READY_FOR_PICKUP].includes(o.status)).length },
          { key: 'completed', label: 'Selesai', count: myOrders.filter(o => o.status === ORDER_STATUS.COMPLETED).length }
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
            <div key={order.id} className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  {getStatusIcon(order.status)}
                  <div>
                    <h3 className="font-bold text-gray-900">{order.id}</h3>
                    <p className="text-xs text-gray-500">{order.date}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </div>

              <div className="p-4">
                {/* Product Items */}
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex gap-4 mb-4">
                    <img 
                      src={item.image} 
                      alt={item.productName}
                      className="w-20 h-20 rounded-lg object-cover border border-gray-200"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{item.productName}</h4>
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
                      {order.shippingMethod === 'Kurir' ? (
                        <>
                          <Truck className="text-gray-400 mt-0.5" size={16} />
                          <div className="flex-1">
                            <p className="font-medium text-gray-700">Pengiriman via Kurir</p>
                            {order.trackingNumber && (
                              <p className="text-gray-500">Resi: {order.trackingNumber}</p>
                            )}
                            {order.shippingAddress && (
                              <p className="text-gray-500 text-xs mt-1">
                                {order.shippingAddress.address}, {order.shippingAddress.city}
                              </p>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <MapPin className="text-gray-400 mt-0.5" size={16} />
                          <div>
                            <p className="font-medium text-gray-700">Ambil Sendiri di Toko</p>
                            <p className="text-gray-500 text-xs">Toko Budaya Lampung</p>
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
                      Rp {order.total.toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {order.status === ORDER_STATUS.WAITING_CONFIRMATION && (
                      <button
                        onClick={() => navigate(`/customer/orders/${order.id}/confirm`)}
                        className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-yellow-600 font-medium text-sm"
                      >
                        Konfirmasi Pengiriman
                      </button>
                    )}
                    <button
                      onClick={() => navigate(`/customer/orders/${order.id}`)}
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
