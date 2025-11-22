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
        <h2 className="text-xl font-semibold mb-4">User Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            title="Total Users"
            value={stats.users.total}
            icon="👥"
            color="bg-blue-500"
          />
          <StatCard
            title="Craftsmen"
            value={stats.users.craftsman}
            icon="🛠️"
            color="bg-green-500"
          />
          <StatCard
            title="Customers"
            value={stats.users.customer}
            icon="🎮"
            color="bg-purple-500"
          />
          <StatCard
            title="Admins"
            value={stats.users.admin}
            icon="👑"
            color="bg-yellow-500"
          />
        </div>
      </div>

      {/* Invite Statistics */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Invite Token Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <StatCard
            title="Total Invites"
            value={stats.invites.total}
            icon="📧"
            color="bg-indigo-500"
          />
          <StatCard
            title="Pending"
            value={stats.invites.pending}
            icon="⏳"
            color="bg-yellow-500"
          />
          <StatCard
            title="Used"
            value={stats.invites.used}
            icon="✅"
            color="bg-green-500"
          />
          <StatCard
            title="Expired"
            value={stats.invites.expired}
            icon="⏰"
            color="bg-gray-500"
          />
          <StatCard
            title="Revoked"
            value={stats.invites.revoked}
            icon="🚫"
            color="bg-red-500"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/admin/invites')}
            className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-blue-200 hover:border-blue-400"
          >
            <div className="text-4xl mb-2">📧</div>
            <h3 className="text-lg font-semibold mb-1">Manage Invites</h3>
            <p className="text-gray-600 text-sm">Generate and manage craftsman invites</p>
          </button>

          <button
            onClick={() => navigate('/admin/users')}
            className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-green-200 hover:border-green-400"
          >
            <div className="text-4xl mb-2">👥</div>
            <h3 className="text-lg font-semibold mb-1">Manage Users</h3>
            <p className="text-gray-600 text-sm">View and manage all users</p>
          </button>

          <button
            onClick={() => navigate('/admin/orders')}
            className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-purple-200 hover:border-purple-400"
          >
            <div className="text-4xl mb-2">📦</div>
            <h3 className="text-lg font-semibold mb-1">View Orders</h3>
            <p className="text-gray-600 text-sm">Monitor all platform orders</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
