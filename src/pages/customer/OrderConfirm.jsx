import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { dummyOrders, dummyCustomer } from '../../services/api';
import { MapPin, Truck, ArrowLeft, CheckCircle } from 'lucide-react';

const OrderConfirm = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const order = dummyOrders.find(o => o.id === orderId);
  
  const [shippingMethod, setShippingMethod] = useState('');
  const [selectedAddress, setSelectedAddress] = useState('');
  const [newAddress, setNewAddress] = useState({
    recipient: dummyCustomer.name,
    phone: dummyCustomer.phone,
    address: '',
    district: '',
    city: 'Bandar Lampung',
    province: 'Lampung',
    postalCode: '',
    notes: ''
  });

  if (!order) {
    return <div className="p-8"><h1 className="text-2xl font-bold">Pesanan tidak ditemukan</h1></div>;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Simulasi konfirmasi
    const addressData = selectedAddress === 'new' 
      ? newAddress 
      : dummyCustomer.addresses.find(a => a.id === selectedAddress);
    
    alert(
      `✅ Konfirmasi Pengiriman Berhasil!\n\n` +
      `Order: ${order.id}\n` +
      `Metode: ${shippingMethod === 'kurir' ? 'Diantar Kurir' : 'Ambil Sendiri'}\n` +
      (shippingMethod === 'kurir' ? `\nAlamat:\n${addressData.address}\n${addressData.city}, ${addressData.postalCode}` : '') +
      `\n\n📱 Notifikasi WhatsApp telah dikirim ke perajin.`
    );
    
    navigate('/customer/orders');
  };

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
        <p className="text-gray-500">Order ID: <strong>{order.id}</strong></p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Product Summary */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-bold text-gray-900 mb-4">Ringkasan Pesanan</h3>
          {order.items.map((item, idx) => (
            <div key={idx} className="flex gap-4 items-center mb-4">
              <img 
                src={item.image} 
                alt={item.productName}
                className="w-16 h-16 rounded-lg object-cover border border-gray-200"
              />
              <div className="flex-1">
                <p className="font-medium text-gray-900">{item.productName}</p>
                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
              </div>
              <p className="font-bold text-gray-900">
                Rp {item.price.toLocaleString('id-ID')}
              </p>
            </div>
          ))}
          <div className="pt-4 border-t border-gray-200 flex justify-between items-center">
            <span className="font-bold text-gray-900">Total</span>
            <span className="text-xl font-bold text-primary">
              Rp {order.total.toLocaleString('id-ID')}
            </span>
          </div>
          <p className="text-xs text-green-600 mt-2">✓ Pembayaran telah selesai di game</p>
        </div>

        {/* Shipping Method */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-bold text-gray-900 mb-4">Pilih Metode Pengiriman</h3>
          
          <div className="space-y-3">
            <label className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${
              shippingMethod === 'kurir' ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                type="radio"
                name="shipping"
                value="kurir"
                checked={shippingMethod === 'kurir'}
                onChange={(e) => setShippingMethod(e.target.value)}
                className="mt-1"
                required
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Truck size={20} className="text-primary" />
                  <span className="font-bold text-gray-900">Diantar via Kurir</span>
                </div>
                <p className="text-sm text-gray-500">Barang akan dikirim ke alamat Anda (Estimasi 2-3 hari)</p>
              </div>
            </label>

            <label className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${
              shippingMethod === 'pickup' ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                type="radio"
                name="shipping"
                value="pickup"
                checked={shippingMethod === 'pickup'}
                onChange={(e) => setShippingMethod(e.target.value)}
                className="mt-1"
                required
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin size={20} className="text-primary" />
                  <span className="font-bold text-gray-900">Ambil Sendiri di Toko</span>
                </div>
                <p className="text-sm text-gray-500">Datang langsung ke toko perajin (GRATIS)</p>
                <p className="text-xs text-gray-400 mt-1">📍 Toko Budaya Lampung, Jl. Raden Intan No.123</p>
              </div>
            </label>
          </div>
        </div>

        {/* Address Selection (if Kurir) */}
        {shippingMethod === 'kurir' && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="font-bold text-gray-900 mb-4">Alamat Pengiriman</h3>
            
            <div className="space-y-3 mb-4">
              {dummyCustomer.addresses.map(addr => (
                <label 
                  key={addr.id}
                  className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedAddress === addr.id ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    value={addr.id}
                    checked={selectedAddress === addr.id}
                    onChange={(e) => setSelectedAddress(e.target.value)}
                    className="mt-1"
                    required
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-gray-900">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">Default</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700">{addr.recipient} - {addr.phone}</p>
                    <p className="text-sm text-gray-500 mt-1">{addr.address}</p>
                    <p className="text-sm text-gray-500">{addr.district}, {addr.city}, {addr.province} {addr.postalCode}</p>
                  </div>
                </label>
              ))}

              {/* New Address Option */}
              <label className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                selectedAddress === 'new' ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
              }`}>
                <input
                  type="radio"
                  name="address"
                  value="new"
                  checked={selectedAddress === 'new'}
                  onChange={(e) => setSelectedAddress(e.target.value)}
                  className="mt-1"
                  required
                />
                <div className="flex-1">
                  <span className="font-bold text-gray-900">+ Alamat Baru</span>
                </div>
              </label>
            </div>

            {/* New Address Form */}
            {selectedAddress === 'new' && (
              <div className="bg-gray-50 p-4 rounded-lg space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Penerima</label>
                    <input
                      type="text"
                      value={newAddress.recipient}
                      onChange={(e) => setNewAddress({...newAddress, recipient: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">No. HP</label>
                    <input
                      type="tel"
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Alamat Lengkap</label>
                  <textarea
                    value={newAddress.address}
                    onChange={(e) => setNewAddress({...newAddress, address: e.target.value})}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="Jalan, RT/RW, Kelurahan..."
                    required
                  ></textarea>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kecamatan</label>
                    <input
                      type="text"
                      value={newAddress.district}
                      onChange={(e) => setNewAddress({...newAddress, district: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kota</label>
                    <input
                      type="text"
                      value={newAddress.city}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kode Pos</label>
                    <input
                      type="text"
                      value={newAddress.postalCode}
                      onChange={(e) => setNewAddress({...newAddress, postalCode: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Catatan untuk Kurir (Opsional)</label>
                  <textarea
                    value={newAddress.notes}
                    onChange={(e) => setNewAddress({...newAddress, notes: e.target.value})}
                    rows="2"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="Contoh: Rumah warna hijau, sebelah minimarket..."
                  ></textarea>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Submit Button */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <button
            type="submit"
            disabled={!shippingMethod || (shippingMethod === 'kurir' && !selectedAddress)}
            className="w-full flex items-center justify-center gap-2 bg-primary text-white py-3 rounded-lg hover:bg-yellow-600 font-bold disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <CheckCircle size={20} />
            Konfirmasi Pengiriman
          </button>
          <p className="text-xs text-gray-500 text-center mt-3">
            Dengan mengkonfirmasi, Anda menyetujui pesanan akan diproses oleh perajin
          </p>
        </div>
      </form>
    </div>
  );
};

export default OrderConfirm;
