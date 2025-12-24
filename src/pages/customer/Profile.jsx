import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Edit2, Trash2, Plus, Save } from 'lucide-react';
import { authAPI } from '../../services/api';

const Profile = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [profile, setProfile] = useState({ 
    name: user.name || '', 
    email: user.email || '', 
    phone: user.phone || '', 
    gameUsername: user.gameUsername || user.name?.toLowerCase().replace(/\s/g, '_') || 'user',
    totalOrders: 0,
    totalSpending: 0
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editedProfile, setEditedProfile] = useState({ ...profile });

  useEffect(() => {
    // Update profile when user data changes
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setProfile({
      name: userData.name || '', 
      email: userData.email || '', 
      phone: userData.phone || '', 
      gameUsername: userData.gameUsername || userData.name?.toLowerCase().replace(/\s/g, '_') || 'user',
      totalOrders: userData.totalOrders || 0,
      totalSpending: userData.totalSpending || 0
    });
    setEditedProfile({
      name: userData.name || '', 
      email: userData.email || '', 
      phone: userData.phone || '', 
      gameUsername: userData.gameUsername || userData.name?.toLowerCase().replace(/\s/g, '_') || 'user',
      totalOrders: userData.totalOrders || 0,
      totalSpending: userData.totalSpending || 0
    });
  }, []);
  const [addresses, setAddresses] = useState([]);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: '',
    recipient: '',
    phone: '',
    address: '',
    district: '',
    city: 'Bandar Lampung',
    province: 'Lampung',
    postalCode: '',
    notes: ''
  });

  const handleSaveProfile = () => {
    setProfile(editedProfile);
    setIsEditingProfile(false);
    alert('✅ Profil berhasil diperbarui!');
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    const addr = {
      id: `ADDR-${addresses.length + 1}`,
      ...newAddress,
      isDefault: addresses.length === 0
    };
    setAddresses([...addresses, addr]);
    setIsAddingAddress(false);
    setNewAddress({
      label: '',
      recipient: profile.name,
      phone: profile.phone,
      address: '',
      district: '',
      city: 'Bandar Lampung',
      province: 'Lampung',
      postalCode: '',
      notes: ''
    });
    alert('✅ Alamat berhasil ditambahkan!');
  };

  const handleDeleteAddress = (id) => {
    if (confirm('Hapus alamat ini?')) {
      setAddresses(addresses.filter(a => a.id !== id));
      alert('✅ Alamat berhasil dihapus!');
    }
  };

  const handleSetDefault = (id) => {
    setAddresses(addresses.map(a => ({
      ...a,
      isDefault: a.id === id
    })));
    alert('✅ Alamat default berhasil diubah!');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Profil Saya</h1>
        <p className="text-sm sm:text-base text-gray-500">Kelola informasi profil dan alamat pengiriman</p>
      </div>

      {/* Profile Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-gray-900">Informasi Pribadi</h3>
          {!isEditingProfile && (
            <button
              onClick={() => setIsEditingProfile(true)}
              className="flex items-center gap-2 text-primary hover:text-yellow-600 font-medium text-sm"
            >
              <Edit2 size={16} />
              Edit
            </button>
          )}
        </div>

        {!isEditingProfile ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-2xl sm:text-3xl text-primary font-bold">{profile.name.charAt(0)}</span>
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-lg sm:text-xl font-bold text-gray-900 truncate">{profile.name}</h4>
                <p className="text-xs sm:text-sm text-gray-500 truncate">@{profile.gameUsername}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-4">
              <div className="flex items-center gap-3">
                <Mail className="text-gray-400" size={20} />
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="font-medium text-gray-900">{profile.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="text-gray-400" size={20} />
                <div>
                  <p className="text-xs text-gray-500">No. HP</p>
                  <p className="font-medium text-gray-900">{profile.phone}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200 grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Total Pesanan</p>
                <p className="text-2xl font-bold text-primary">{profile.totalOrders}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Belanja</p>
                <p className="text-2xl font-bold text-green-600">Rp {profile.totalSpending.toLocaleString('id-ID')}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={editedProfile.name}
                onChange={(e) => setEditedProfile({...editedProfile, name: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={editedProfile.email}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                  disabled
                  readOnly
                  title="Email tidak dapat diubah"
                />
                <p className="text-xs text-gray-500 mt-1">Email tidak dapat diubah</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">No. HP</label>
                <input
                  type="tel"
                  value={editedProfile.phone}
                  onChange={(e) => setEditedProfile({...editedProfile, phone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <button
                onClick={() => {
                  setIsEditingProfile(false);
                  setEditedProfile({ ...profile });
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
              >
                Batal
              </button>
              <button
                onClick={handleSaveProfile}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-yellow-600 font-medium"
              >
                <Save size={18} />
                Simpan Perubahan
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Addresses */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-gray-900">Alamat Tersimpan</h3>
          <button
            onClick={() => setIsAddingAddress(true)}
            className="flex items-center gap-2 text-primary hover:text-yellow-600 font-medium text-sm"
          >
            <Plus size={16} />
            Tambah Alamat
          </button>
        </div>

        {/* Add Address Form */}
        {isAddingAddress && (
          <form onSubmit={handleAddAddress} className="bg-gray-50 p-4 rounded-lg mb-4 space-y-4">
            <h4 className="font-semibold text-gray-900">Alamat Baru</h4>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Label Alamat</label>
              <input
                type="text"
                value={newAddress.label}
                onChange={(e) => setNewAddress({...newAddress, label: e.target.value})}
                placeholder="Contoh: Rumah, Kantor, Kost"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                required
              />
            </div>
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
                rows="2"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                required
              ></textarea>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsAddingAddress(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-yellow-600 font-medium"
              >
                Simpan Alamat
              </button>
            </div>
          </form>
        )}

        {/* Address List */}
        <div className="space-y-3">
          {addresses.map(addr => (
            <div key={addr.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900">{addr.label}</span>
                  {addr.isDefault && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">Default</span>
                  )}
                </div>
                <div className="flex gap-2">
                  {!addr.isDefault && (
                    <button
                      onClick={() => handleSetDefault(addr.id)}
                      className="text-xs text-primary hover:text-yellow-600 font-medium"
                    >
                      Jadikan Default
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteAddress(addr.id)}
                    className="text-gray-400 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-700 font-medium">{addr.recipient} - {addr.phone}</p>
              <p className="text-sm text-gray-600 mt-1">{addr.address}</p>
              <p className="text-sm text-gray-500">{addr.district}, {addr.city}, {addr.province} {addr.postalCode}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profile;
