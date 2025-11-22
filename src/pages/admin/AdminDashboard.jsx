import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import StatCard from '../../components/StatCard';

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
          <StatCard
            title="Total Users"
            value={stats.users.total}
            icon="👥"
            color="bg-gradient-to-br from-blue-500 to-blue-600"
          />
          <StatCard
            title="Craftsmen"
            value={stats.users.craftsman}
            icon="🛠️"
            color="bg-gradient-to-br from-green-500 to-green-600"
          />
          <StatCard
            title="Customers"
            value={stats.users.customer}
            icon="🎮"
            color="bg-gradient-to-br from-purple-500 to-purple-600"
          />
          <StatCard
            title="Admins"
            value={stats.users.admin}
            icon="👑"
            color="bg-gradient-to-br from-amber-500 to-amber-600"
          />
        </div>
      </div>

      {/* Invite Statistics */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Invite Token Statistics</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatCard
            title="Total Invites"
            value={stats.invites.total}
            icon="📧"
            color="bg-gradient-to-br from-indigo-500 to-indigo-600"
          />
          <StatCard
            title="Pending"
            value={stats.invites.pending}
            icon="⏳"
            color="bg-gradient-to-br from-yellow-500 to-yellow-600"
          />
          <StatCard
            title="Used"
            value={stats.invites.used}
            icon="✅"
            color="bg-gradient-to-br from-emerald-500 to-emerald-600"
          />
          <StatCard
            title="Expired"
            value={stats.invites.expired}
            icon="⏰"
            color="bg-gradient-to-br from-gray-400 to-gray-500"
          />
          <StatCard
            title="Revoked"
            value={stats.invites.revoked}
            icon="🚫"
            color="bg-gradient-to-br from-red-500 to-red-600"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            onClick={() => navigate('/admin/invites')}
            className="group p-6 bg-white rounded-xl shadow-sm hover:shadow-lg transition-all border border-gray-200 hover:border-blue-300 text-left"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="p-3 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                <span className="text-3xl">📧</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Manage Invites</h3>
            </div>
            <p className="text-gray-600 text-sm">Generate and manage craftsman invites</p>
          </button>

          <button
            onClick={() => navigate('/admin/users')}
            className="group p-6 bg-white rounded-xl shadow-sm hover:shadow-lg transition-all border border-gray-200 hover:border-green-300 text-left"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="p-3 bg-green-50 rounded-lg group-hover:bg-green-100 transition-colors">
                <span className="text-3xl">👥</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Manage Users</h3>
            </div>
            <p className="text-gray-600 text-sm">View and manage all users</p>
          </button>

          <button
            onClick={() => navigate('/admin/orders')}
            className="group p-6 bg-white rounded-xl shadow-sm hover:shadow-lg transition-all border border-gray-200 hover:border-purple-300 text-left"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="p-3 bg-purple-50 rounded-lg group-hover:bg-purple-100 transition-colors">
                <span className="text-3xl">📦</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">View Orders</h3>
            </div>
            <p className="text-gray-600 text-sm">Monitor all platform orders</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
