import React, { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import { Store, MapPin, Phone, Clock, Edit2, Save, Image, Map } from 'lucide-react';

const StoreProfile = () => {
  const [store, setStore] = useState({
    name: '',
    category: 'Kerajinan Tangan',
    description: '',
    phone: '',
    address: '',
    district: '',
    location: { latitude: '', longitude: '' },
    logo: ''
  });
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedStore, setEditedStore] = useState({ ...store });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getProfile();
      const userData = response.data.data;
      
      // Extract store data from user profile
      const storeData = {
        name: userData.storeName || '',
        category: 'Kerajinan Tangan',
        description: userData.storeDescription || '',
        phone: userData.phone || '',
        address: userData.realLocation?.address || '',
        district: userData.realLocation?.district || '',
        location: {
          latitude: userData.realLocation?.gpsCoordinates?.[1] || '',
          longitude: userData.realLocation?.gpsCoordinates?.[0] || ''
        },
        logo: userData.profilePicture || ''
      };
      
      setStore(storeData);
      setEditedStore(storeData);
    } catch (error) {
      console.error('Error fetching profile:', error);
      alert('Gagal memuat profil. Pastikan Anda sudah login.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append('storeName', editedStore.name);
      formData.append('storeDescription', editedStore.description);
      formData.append('phone', editedStore.phone);
      formData.append('realLocation[address]', editedStore.address);
      formData.append('realLocation[district]', editedStore.district);
      
      if (editedStore.location.longitude && editedStore.location.latitude) {
        formData.append('realLocation[gpsCoordinates][0]', parseFloat(editedStore.location.longitude));
        formData.append('realLocation[gpsCoordinates][1]', parseFloat(editedStore.location.latitude));
      }
      
      if (logoFile) {
        formData.append('profilePicture', logoFile);
      }
      
      await authAPI.updateProfile(formData);
      setStore(editedStore);
      setIsEditing(false);
      setLogoFile(null);
      setLogoPreview(null);
      alert('✅ Profil toko berhasil diperbarui!');
      fetchProfile(); // Refresh to get new logo URL
    } catch (error) {
      console.error('Error updating profile:', error);
      alert(error.response?.data?.message || 'Gagal update profil');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-500">Memuat profil...</p>
        </div>
      </div>
    );
  }

  const operationalHours = [
    { day: 'Senin - Jumat', hours: '09:00 - 17:00' },
    { day: 'Sabtu', hours: '09:00 - 15:00' },
    { day: 'Minggu', hours: 'Tutup' }
  ];

  const gameLocation = store.address || 'Belum diset';

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Profil Toko</h1>
        <p className="text-gray-500">Kelola informasi toko yang ditampilkan di game map</p>
      </div>

      {/* Store Header */}
      <div className="bg-gradient-to-br from-primary/20 to-secondary/20 rounded-xl border border-primary/30 p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-32 h-32 bg-white rounded-lg flex items-center justify-center border-4 border-white shadow-lg">
            {store.logo ? (
              <img src={store.logo} alt={store.name} className="w-full h-full object-cover rounded-lg" />
            ) : (
              <Store className="text-primary" size={48} />
            )}
          </div>
          
          <div className="flex-1">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{store.name}</h2>
                <p className="text-gray-600">{store.category}</p>
              </div>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 bg-white text-primary hover:bg-primary hover:text-white px-4 py-2 rounded-lg font-medium transition-colors border border-primary"
                >
                  <Edit2 size={18} />
                  Edit Profil
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 text-gray-700">
                <Phone size={20} className="text-primary" />
                <span>{store.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-700">
                <MapPin size={20} className="text-primary" />
                <span className="text-sm">{store.address}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Form / View Mode */}
      {!isEditing ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Store Information */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Store size={20} className="text-primary" />
              Informasi Toko
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Nama Toko</p>
                <p className="font-medium text-gray-900">{store.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Kategori</p>
                <p className="font-medium text-gray-900">{store.category}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Deskripsi</p>
                <p className="text-gray-700 leading-relaxed">{store.description}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">No. HP / WhatsApp</p>
                <p className="font-medium text-gray-900">{store.phone}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Alamat Lengkap</p>
                <p className="text-gray-700">{store.address}</p>
                <p className="text-sm text-gray-600 mt-1">Kec. {store.district}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Koordinat GPS (Opsional)</p>
                <p className="font-mono text-gray-900 font-medium text-sm">
                  {store.location.latitude && store.location.longitude 
                    ? `${store.location.latitude}, ${store.location.longitude}` 
                    : '-'}
                </p>
                {store.location.latitude && store.location.longitude && (
                  <a
                    href={`https://www.google.com/maps?q=${store.location.latitude},${store.location.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:text-yellow-600 text-sm font-medium inline-flex items-center gap-1 mt-1"
                  >
                    <Map size={14} />
                    Buka di Google Maps
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Location & Hours */}
          <div className="space-y-6">
            {/* Game Location */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <MapPin size={20} className="text-primary" />
                Lokasi di Game Kriya-Quest
              </h3>
              <div className="space-y-3">
                <div className="bg-gradient-to-br from-primary/10 to-secondary/10 p-4 rounded-lg border border-primary/20">
                  <p className="text-sm text-gray-600 mb-2">📍 Alamat dalam Game:</p>
                  <p className="font-semibold text-gray-900 text-lg">{gameLocation}</p>
                  <p className="text-xs text-gray-500 mt-3">
                    Toko ini selalu buka 24/7 dalam game. Pemain bisa berkunjung kapan saja!
                  </p>
                </div>
              </div>
            </div>

            {/* Operational Hours */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Clock size={20} className="text-primary" />
                Jam Operasional Toko Fisik
              </h3>
              <div className="space-y-2">
                {operationalHours.map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                    <span className="text-gray-700 font-medium">{item.day}</span>
                    <span className="text-gray-900 font-semibold">{item.hours}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-3 bg-yellow-50 p-2 rounded">
                ⚠️ Jam operasional ini hanya untuk kunjungan fisik ke toko. Untuk pembelian via game, toko selalu tersedia.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-bold text-gray-900 mb-6">Edit Profil Toko</h3>
          <div className="space-y-4">
            {/* Logo Upload */}
            <div className="flex flex-col items-center mb-6">
              <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 overflow-hidden mb-3">
                {logoPreview || store.logo ? (
                  <img src={logoPreview || store.logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <Store className="text-gray-400" size={48} />
                )}
              </div>
              <label className="cursor-pointer bg-primary text-white px-4 py-2 rounded-lg hover:bg-yellow-600 font-medium text-sm">
                <Image className="inline mr-2" size={16} />
                {store.logo || logoPreview ? 'Ganti Logo' : 'Upload Logo'}
                <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
              </label>
              <p className="text-xs text-gray-500 mt-2">PNG, JPG, atau JPEG (Max. 2MB)</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Toko *</label>
                <input
                  type="text"
                  value={editedStore.name}
                  onChange={(e) => setEditedStore({...editedStore, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kategori *</label>
                <select
                  value={editedStore.category}
                  onChange={(e) => setEditedStore({...editedStore, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option>Kerajinan Tangan</option>
                  <option>Batik & Tekstil</option>
                  <option>Keramik & Gerabah</option>
                  <option>Anyaman</option>
                  <option>Aksesoris</option>
                  <option>Makanan & Minuman</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Toko *</label>
              <textarea
                value={editedStore.description}
                onChange={(e) => setEditedStore({...editedStore, description: e.target.value})}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                required
              ></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">No. HP / WhatsApp *</label>
                <input
                  type="tel"
                  value={editedStore.phone}
                  onChange={(e) => setEditedStore({...editedStore, phone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kecamatan *</label>
                <input
                  type="text"
                  value={editedStore.district}
                  onChange={(e) => setEditedStore({...editedStore, district: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alamat Lengkap *</label>
              <textarea
                value={editedStore.address}
                onChange={(e) => setEditedStore({...editedStore, address: e.target.value})}
                rows="2"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                required
              ></textarea>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Lokasi Game (Nama Jalan) *</label>
              <input
                type="text"
                value={editedStore.address}
                onChange={(e) => setEditedStore({...editedStore, address: e.target.value})}
                placeholder="Contoh: Jl. Raden Intan No. 45, Tanjung Karang"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                📍 Alamat ini akan ditampilkan di peta game (tanpa koordinat GPS)
              </p>
            </div>

            <div className="border-t border-gray-200 pt-4 mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Koordinat GPS Toko Fisik (Opsional)</label>
              <p className="text-xs text-gray-500 mb-2">
                Isi jika ingin menampilkan lokasi toko asli di Google Maps untuk pickup
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <input
                    type="text"
                    value={editedStore.location.latitude}
                    onChange={(e) => setEditedStore({
                      ...editedStore, 
                      location: {...editedStore.location, latitude: e.target.value}
                    })}
                    placeholder="Latitude (contoh: -5.4292)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono text-sm"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={editedStore.location.longitude}
                    onChange={(e) => setEditedStore({
                      ...editedStore, 
                      location: {...editedStore.location, longitude: e.target.value}
                    })}
                    placeholder="Longitude (contoh: 105.2619)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono text-sm"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                💡 Gunakan Google Maps untuk mendapatkan koordinat yang akurat
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditedStore({ ...store });
                }}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:bg-yellow-600 font-medium"
              >
                <Save size={18} />
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreProfile;
