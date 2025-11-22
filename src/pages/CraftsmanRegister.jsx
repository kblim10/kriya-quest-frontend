import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';

const CraftsmanRegister = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [inviteData, setInviteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    storeName: '',
    storeCategory: 'Kerajinan Tangan',
    storeDescription: '',
    gameLocation: '',
    realLocation: '',
    district: 'Tanjung Karang Pusat',
    gpsCoordinates: { latitude: '', longitude: '' },
    openHours: 'Senin-Jumat: 09:00-17:00'
  });

  useEffect(() => {
    if (!token) {
      setError('Invalid invite link. Token is missing.');
      setLoading(false);
      return;
    }
    validateToken();
  }, [token]);

  const validateToken = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/auth/validate-invite/${token}`);
      setInviteData(response.data.data);
      setFormData((prev) => ({ ...prev, email: response.data.data.email }));
      setError(null);
    } catch (err) {
      console.error('Token validation error:', err);
      setError(err.response?.data?.message || 'Invalid or expired invite token');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('gpsCoordinates.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        gpsCoordinates: { ...prev.gpsCoordinates, [field]: value }
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (formData.password !== formData.confirmPassword) {
      alert('Password tidak cocok!');
      return;
    }

    if (formData.password.length < 6) {
      alert('Password minimal 6 karakter!');
      return;
    }

    try {
      setLoading(true);

      const registerData = {
        token,
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phoneNumber: formData.phoneNumber,
        storeName: formData.storeName,
        storeCategory: formData.storeCategory,
        storeDescription: formData.storeDescription,
        gameLocation: formData.gameLocation,
        realLocation: formData.realLocation,
        district: formData.district,
        gpsCoordinates: formData.gpsCoordinates,
        openHours: formData.openHours
      };

      const response = await api.post('/auth/register/craftsman', registerData);

      // Save token and user data
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));

      alert('Registrasi berhasil! Selamat datang di Kriya-Quest!');
      navigate('/dashboard');
    } catch (err) {
      console.error('Registration error:', err);
      alert(err.response?.data?.message || 'Registrasi gagal. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !inviteData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl">Validating invite token...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Invalid Invite</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Registrasi Pengrajin</h1>
          <p className="text-gray-600">Lengkapi data untuk bergabung dengan Kriya-Quest</p>
          {inviteData && (
            <div className="mt-4 inline-block bg-green-50 px-4 py-2 rounded-lg">
              <p className="text-sm text-green-800">
                ✅ Invite valid • Expires: {new Date(inviteData.expiresAt).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-8 space-y-6">
          {/* Personal Information */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Data Pribadi</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">Nama Lengkap *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-2">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  readOnly
                  className="w-full px-4 py-2 border rounded-lg bg-gray-100 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-2">Password *</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  minLength={6}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-2">Konfirmasi Password *</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  minLength={6}
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-gray-700 font-medium mb-2">Nomor HP *</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Store Information */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Informasi Toko</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">Nama Toko *</label>
                <input
                  type="text"
                  name="storeName"
                  value={formData.storeName}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-2">Kategori Toko</label>
                <select
                  name="storeCategory"
                  value={formData.storeCategory}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option>Kerajinan Tangan</option>
                  <option>Anyaman</option>
                  <option>Keramik</option>
                  <option>Tekstil</option>
                  <option>Ukiran Kayu</option>
                  <option>Aksesoris</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-2">Deskripsi Toko</label>
                <textarea
                  name="storeDescription"
                  value={formData.storeDescription}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Location Information */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Lokasi</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">Lokasi Game (Alamat Fiktif) *</label>
                <input
                  type="text"
                  name="gameLocation"
                  value={formData.gameLocation}
                  onChange={handleChange}
                  placeholder="Jl. Raden Intan No. 123, Bandar Lampung"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-2">Alamat Fisik Lengkap *</label>
                <textarea
                  name="realLocation"
                  value={formData.realLocation}
                  onChange={handleChange}
                  rows={2}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-2">Kecamatan</label>
                <input
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Latitude</label>
                  <input
                    type="text"
                    name="gpsCoordinates.latitude"
                    value={formData.gpsCoordinates.latitude}
                    onChange={handleChange}
                    placeholder="-5.3971"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Longitude</label>
                  <input
                    type="text"
                    name="gpsCoordinates.longitude"
                    value={formData.gpsCoordinates.longitude}
                    onChange={handleChange}
                    placeholder="105.2668"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-2">Jam Operasional</label>
                <input
                  type="text"
                  name="openHours"
                  value={formData.openHours}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
            >
              {loading ? 'Processing...' : 'Daftar Sekarang'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CraftsmanRegister;
