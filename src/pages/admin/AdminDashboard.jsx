import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Users, Shield, Hammer, UserCheck, Mail, Clock, CheckCircle, XCircle, Ban } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    invites: { total: 0, pending: 0, used: 0, expired: 0, revoked: 0 },
    users: { total: 0, admin: 0, craftsman: 0, customer: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token || !user) {
      navigate('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(user);
      if (parsedUser.role !== 'admin') {
        navigate('/login');
        return;
      }
    } catch (err) {
      console.error('Error parsing user data:', err);
      navigate('/login');
      return;
    }

    fetchStats();
  }, [navigate]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [inviteStats, userStats] = await Promise.all([
        api.get('/admin/invites/stats'),
        api.get('/admin/users/stats')
      ]);

      setStats({
        invites: inviteStats.data.data,
        users: userStats.data.data
      });
      setError(null);
    } catch (err) {
      console.error('Error fetching stats:', err);
      setError(err.response?.data?.message || 'Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage invites, users, and system settings</p>
      </div>

      {/* User Statistics */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">User Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.users.total}</p>
              </div>
              <Users className="text-gray-400" size={32} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Admins</p>
                <p className="text-2xl font-bold text-gray-900">{stats.users.admin}</p>
              </div>
              <Shield className="text-red-500" size={32} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Craftsmen</p>
                <p className="text-2xl font-bold text-gray-900">{stats.users.craftsman}</p>
              </div>
              <Hammer className="text-green-500" size={32} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Customers</p>
                <p className="text-2xl font-bold text-gray-900">{stats.users.customer}</p>
              </div>
              <UserCheck className="text-blue-500" size={32} />
            </div>
          </div>
        </div>
      </div>

      {/* Invite Statistics */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Invite Token Statistics</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Invites</p>
                <p className="text-2xl font-bold text-gray-900">{stats.invites.total}</p>
              </div>
              <Mail className="text-indigo-500" size={32} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Pending</p>
                <p className="text-2xl font-bold text-gray-900">{stats.invites.pending}</p>
              </div>
              <Clock className="text-yellow-500" size={32} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Used</p>
                <p className="text-2xl font-bold text-gray-900">{stats.invites.used}</p>
              </div>
              <CheckCircle className="text-green-500" size={32} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Expired</p>
                <p className="text-2xl font-bold text-gray-900">{stats.invites.expired}</p>
              </div>
              <XCircle className="text-gray-400" size={32} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Revoked</p>
                <p className="text-2xl font-bold text-gray-900">{stats.invites.revoked}</p>
              </div>
              <Ban className="text-red-500" size={32} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
