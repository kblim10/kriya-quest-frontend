import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, LogOut, User, HelpCircle, Store, Mail, Users, Shield, Menu, X } from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const userRole = user.role || 'craftsman';
  const userName = user.name || 'User';

  // Menu items based on role
  const adminMenu = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/invites', label: 'Invite Management', icon: Mail },
    { path: '/admin/users', label: 'User Management', icon: Users },
    { path: '/admin/orders', label: 'All Orders', icon: ShoppingCart },
  ];

  const craftsmanMenu = [
    { path: '/craftsman/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/craftsman/products', label: 'Produk', icon: Package },
    { path: '/craftsman/orders', label: 'Pesanan', icon: ShoppingCart },
    { path: '/craftsman/profile', label: 'Profil Toko', icon: Store },
  ];

  const customerMenu = [
    { path: '/customer/orders', label: 'Pesanan Saya', icon: ShoppingCart },
    { path: '/customer/profile', label: 'Profil', icon: User },
    { path: '/customer/faq', label: 'Bantuan', icon: HelpCircle },
  ];

  const menuItems = 
    userRole === 'admin' ? adminMenu :
    userRole === 'craftsman' ? craftsmanMenu : 
    customerMenu;

  const roleLabels = {
    admin: 'Admin Panel',
    craftsman: 'Craftsman Dashboard',
    customer: 'Customer Portal'
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg border border-gray-200"
      >
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
        />
      )}

      {/* Sidebar */}
      <div className={`h-screen w-64 bg-white border-r border-gray-200 flex flex-col fixed left-0 top-0 z-40 transition-transform duration-300 ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-6 border-b border-gray-200">
          {/* Logo and Title */}
          <div className="flex items-center gap-3 mb-4">
            <img 
              src="/logo1.png" 
              alt="Kriya Quest" 
              className="w-12 h-12 rounded-full object-cover flex-shrink-0" 
            />
            <div className="min-w-0 flex-1 flex flex-col justify-center">
              <h1 className="text-xl font-bold text-primary m-0 leading-tight truncate">Kriya-Quest</h1>
              <p className="text-xs text-gray-500 m-0 leading-tight truncate">
                {roleLabels[userRole] || 'Dashboard'}
              </p>
            </div>
          </div>
          
          {/* User Info */}
          <div className="flex items-center gap-3 text-sm">
            <div className="w-9 h-9 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-primary font-bold text-base leading-none">{userName.charAt(0).toUpperCase()}</span>
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-medium text-gray-700 leading-none block truncate" title={userName}>{userName}</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors relative ${
                  isActive 
                    ? 'bg-primary/10 text-primary font-medium' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={20} />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
