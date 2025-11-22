import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Truck, ArrowLeft, CreditCard, Clock } from 'lucide-react';
import { ordersAPI, paymentsAPI } from '../../services/api';

const OrderConfirm = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creatingPayment, setCreatingPayment] = useState(false);
  const [checking, setChecking] = useState(false);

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

  const handleCreatePayment = async () => {
    if (!order) return;
    try {
      setCreatingPayment(true);
      const res = await paymentsAPI.createPayment({ orderId: order.orderId });
      const { redirectUrl } = res.data.data || {};

      if (redirectUrl) {
        // Open midtrans payment page in new tab
        window.open(redirectUrl, '_blank');
        // Optionally start a status check
        pollPaymentStatus();
      } else {
        alert('Gagal membuat payment link');
      }

    } catch (err) {
      console.error('Create payment failed', err);
      alert(err.response?.data?.message || 'Gagal membuat payment');
    } finally {
      setCreatingPayment(false);
    }
  };

  const pollPaymentStatus = (attempts = 0) => {
    // Poll payment status up to N attempts
    if (attempts > 12) return; // ~1 minute

    setTimeout(async () => {
      try {
        setChecking(true);
        const res = await paymentsAPI.checkStatus(order.orderId);
        const paymentStatus = res.data.data.paymentStatus;
        if (paymentStatus === 'paid') {
          alert('Pembayaran berhasil! Status order diupdate.');
          fetchOrder();
          setChecking(false);
          return;
        }
      } catch (err) {
        console.error('Check status failed', err);
      } finally {
        setChecking(false);
        pollPaymentStatus(attempts + 1);
      }
    }, 5000);
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
        <div className="text-gray-500">Memuat pesanan...</div>
      </div>
    );
  }

  if (!order) {
    return <div className="p-8"><h1 className="text-2xl font-bold">Pesanan tidak ditemukan</h1></div>;
  }

  return (
    <div>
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
        <p className="text-sm text-gray-500">Status: <strong>{order.status}</strong></p>
        <p className="text-sm text-gray-500">Pembayaran: <strong>{order.paymentStatus || 'n/a'}</strong></p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h3 className="font-bold text-gray-900 mb-4">Ringkasan Pesanan</h3>
        {order.products.map((item, idx) => (
          <div key={idx} className="flex gap-4 items-center mb-4">
            <img
              src={item.productSnapshot?.imageUrl || 'https://placehold.co/100x100'}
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

      {/* Payment Actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {order.paymentStatus === 'paid' ? (
          <div className="text-green-600 font-bold">Pembayaran telah berhasil.</div>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-600">Belum melakukan pembayaran. Klik tombol di bawah untuk membuat link pembayaran dan menyelesaikannya melalui Midtrans.</p>
            <div className="flex gap-3">
              <button
                onClick={handleCreatePayment}
                disabled={creatingPayment}
                className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition-colors"
              >
                <CreditCard size={16} /> Bayar Sekarang
              </button>
              <button
                onClick={() => { setChecking(true); paymentsAPI.checkStatus(order.orderId).then(r => { setChecking(false); fetchOrder(); }).catch(e => { setChecking(false); alert('Gagal cek status'); }); }}
                disabled={checking}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                <Clock size={16} /> Cek Status
              </button>
            </div>
            <p className="text-xs text-gray-500">Catatan: Halaman pembayaran terbuka di tab baru. Setelah menyelesaikan pembayaran, gunakan tombol <strong>Cek Status</strong> atau tunggu notifikasi.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderConfirm;
