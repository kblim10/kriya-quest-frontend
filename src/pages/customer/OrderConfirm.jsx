import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Truck, ArrowLeft, Package } from 'lucide-react';
import { ordersAPI } from '../../services/api';

const OrderConfirm = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Form state
  const [shippingMethod, setShippingMethod] = useState('courier'); // courier or pickup
  const [shippingAddress, setShippingAddress] = useState({
    recipientName: '',
    phone: '',
    fullAddress: '',
    district: '',
    city: 'Bandar Lampung',
    province: 'Lampung',
    postalCode: '',
    notes: ''
  });

  useEffect(() => {
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const res = await ordersAPI.getById(orderId);
      const orderData = res.data.data;
      setOrder(orderData);
      
      // Pre-fill with user data if available
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      setShippingAddress(prev => ({
        ...prev,
        recipientName: user.name || '',
        phone: user.phoneNumber || ''
      }));
    } catch (err) {
      console.error('Failed to fetch order', err);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!order) return;
    
    // Validation
    if (shippingMethod === 'courier') {
      if (!shippingAddress.recipientName || !shippingAddress.phone || !shippingAddress.fullAddress || !shippingAddress.district || !shippingAddress.postalCode) {
        alert('Mohon lengkapi semua data alamat pengiriman');
        return;
      }
    }

    try {
      setSubmitting(true);
      
      const confirmData = {
        shippingMethod,
        ...(shippingMethod === 'courier' && { shippingAddress })
      };

      await ordersAPI.confirmOrder(orderId, confirmData);
      
      alert('✅ Konfirmasi pengiriman berhasil! Pesanan akan segera diproses oleh pengrajin.');
      navigate('/customer/orders');
      
    } catch (err) {
      console.error('Confirm order failed', err);
      alert(err.response?.data?.message || 'Gagal konfirmasi pesanan');
    } finally {
      setSubmitting(false);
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

  if (!order) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-gray-900">Pesanan tidak ditemukan</h1>
        <button
          onClick={() => navigate('/customer/orders')}
          className="mt-4 text-primary hover:text-yellow-600"
        >
          Kembali ke Pesanan Saya
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate('/customer/orders')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft size={20} />
        <span>Kembali ke Pesanan Saya</span>
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Konfirmasi Pengiriman</h1>
        <p className="text-gray-500">Order ID: <strong>{order.orderId}</strong></p>
        <p className="text-sm text-green-600 mt-2">✅ <strong>Pembayaran telah berhasil</strong> (dibayar dalam game)</p>
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h3 className="font-bold text-gray-900 mb-4">Ringkasan Pesanan</h3>
        {order.products.map((item, idx) => (
          <div key={idx} className="flex gap-4 items-center mb-4">
            <img
              src={item.productSnapshot?.imageUrl || 'https://via.placeholder.com/80'}
              alt={item.productSnapshot?.name}
              className="w-16 h-16 rounded-lg object-cover border border-gray-200"
            />
            <div className="flex-1">
              <p className="font-medium text-gray-900">{item.productSnapshot?.name}</p>
              <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
            </div>
            <p className="font-bold text-gray-900">Rp {item.price.toLocaleString('id-ID')}</p>
          </div>
        ))}

        <div className="pt-4 border-t border-gray-200 flex justify-between items-center">
          <span className="font-bold text-gray-900">Total</span>
          <span className="text-xl font-bold text-primary">Rp {order.totalAmount.toLocaleString('id-ID')}</span>
        </div>
      </div>

      {/* Shipping Method Form */}
      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h3 className="font-bold text-gray-900 mb-4">Pilih Metode Pengiriman</h3>
          
          <div className="space-y-4 mb-6">
            {/* Courier Option */}
            <label className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-colors ${ 
              shippingMethod === 'courier' ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                type="radio"
                name="shippingMethod"
                value="courier"
                checked={shippingMethod === 'courier'}
                onChange={(e) => setShippingMethod(e.target.value)}
                className="mt-1"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Truck className="text-primary" size={20} />
                  <span className="font-bold text-gray-900">Kirim via Kurir</span>
                </div>
                <p className="text-sm text-gray-500">Pesanan akan dikirim ke alamat Anda</p>
              </div>
            </label>

            {/* Pickup Option */}
            <label className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-colors ${ 
              shippingMethod === 'pickup' ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                type="radio"
                name="shippingMethod"
                value="pickup"
                checked={shippingMethod === 'pickup'}
                onChange={(e) => setShippingMethod(e.target.value)}
                className="mt-1"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="text-primary" size={20} />
                  <span className="font-bold text-gray-900">Ambil Sendiri di Toko</span>
                </div>
                <p className="text-sm text-gray-500">Ambil pesanan langsung di toko pengrajin</p>
              </div>
            </label>
          </div>

          {/* Shipping Address Form (only if courier) */}
          {shippingMethod === 'courier' && (
            <div className="border-t border-gray-200 pt-6 space-y-4">
              <h4 className="font-semibold text-gray-900">Alamat Pengiriman</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Penerima *</label>
                  <input
                    type="text"
                    value={shippingAddress.recipientName}
                    onChange={(e) => setShippingAddress({...shippingAddress, recipientName: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">No. HP *</label>
                  <input
                    type="tel"
                    value={shippingAddress.phone}
                    onChange={(e) => setShippingAddress({...shippingAddress, phone: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alamat Lengkap *</label>
                <textarea
                  value={shippingAddress.fullAddress}
                  onChange={(e) => setShippingAddress({...shippingAddress, fullAddress: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="Jl. Contoh No. 123"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kecamatan *</label>
                  <input
                    type="text"
                    value={shippingAddress.district}
                    onChange={(e) => setShippingAddress({...shippingAddress, district: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kota</label>
                  <input
                    type="text"
                    value={shippingAddress.city}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kode Pos *</label>
                  <input
                    type="text"
                    value={shippingAddress.postalCode}
                    onChange={(e) => setShippingAddress({...shippingAddress, postalCode: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catatan (Opsional)</label>
                <textarea
                  value={shippingAddress.notes}
                  onChange={(e) => setShippingAddress({...shippingAddress, notes: e.target.value})}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="Contoh: Dekat kampus, rumah cat hijau"
                />
              </div>
            </div>
          )}

          {shippingMethod === 'pickup' && (
            <div className="border-t border-gray-200 pt-6">
              <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
                <Package className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <p className="font-medium text-blue-900">Informasi Pickup</p>
                  <p className="text-sm text-blue-700 mt-1">
                    Setelah konfirmasi, Anda bisa mengambil pesanan langsung di toko pengrajin. 
                    Kami akan menghubungi Anda ketika pesanan sudah siap diambil.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-yellow-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {submitting ? 'Memproses...' : 'Konfirmasi Pengiriman'}
        </button>
      </form>
    </div>
  );
};

export default OrderConfirm;
