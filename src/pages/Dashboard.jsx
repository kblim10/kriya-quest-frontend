import React, { useState, useEffect } from 'react';
import StatCard from '../components/StatCard';
import { productsAPI, ordersAPI } from '../services/api';
import { BarChart3 } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState([
    { title: 'Total Penjualan', value: 'Rp 0', change: '+0%', icon: 'DollarSign' },
    { title: 'Pesanan Baru', value: '0', change: '+0%', icon: 'ShoppingBag' },
    { title: 'Produk Aktif', value: '0', change: '0%', icon: 'Package' },
    { title: 'Pelanggan', value: '0', change: '+0%', icon: 'Users' },
  ]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [productsRes, ordersRes] = await Promise.all([
        productsAPI.getAll({ status: 'active' }),
        ordersAPI.getStoreOrders()
      ]);

      const products = productsRes.data.data || [];
      const orders = ordersRes.data.data || [];

      // Calculate stats
      const activeProducts = products.filter(p => p.status === 'active').length;
      const completedOrders = orders.filter(o => o.status === 'completed');
      const totalSales = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0);
      const newOrders = orders.filter(o => 
        o.status === 'waiting_confirmation' || o.status === 'pending'
      ).length;

      setStats([
        { 
          title: 'Total Penjualan', 
          value: `Rp ${totalSales.toLocaleString('id-ID')}`, 
          change: '+0%', 
          icon: 'DollarSign' 
        },
        { 
          title: 'Pesanan Baru', 
          value: newOrders.toString(), 
          change: '+0%', 
          icon: 'ShoppingBag' 
        },
        { 
          title: 'Produk Aktif', 
          value: activeProducts.toString(), 
          change: '0%', 
          icon: 'Package' 
        },
        { 
          title: 'Total Pesanan', 
          value: orders.length.toString(), 
          change: '+0%', 
          icon: 'Users' 
        },
      ]);

      setRecentOrders(orders.slice(0, 3));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-500">Memuat dashboard...</p>
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">Ringkasan aktivitas toko Anda hari ini.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {dummyStats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart Placeholder */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-900">Statistik Penjualan</h3>
            <button className="text-sm text-primary font-medium">Lihat Detail</button>
          </div>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center border border-dashed border-gray-300">
            <div className="text-center text-gray-400">
              <BarChart3 size={48} className="mx-auto mb-2 opacity-50" />
              <p>Grafik Penjualan akan muncul di sini</p>
            </div>
          </div>
        </div>

        {/* Recent Activity Placeholder */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-900">Aktivitas Terbaru</h3>
          </div>
          <div className="space-y-4">
            {recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <div key={order._id} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                    ORD
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Pesanan baru {order.orderId}</p>
                    <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleString('id-ID')}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">Belum ada pesanan</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
