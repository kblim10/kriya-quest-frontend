import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, LogOut, User, HelpCircle, Store } from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const userRole = localStorage.getItem('userRole') || 'craftsman';
  const userName = localStorage.getItem('userName') || 'User';

  // Menu items based on role
  const craftsmanMenu = [
    { path: '/craftsman/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/craftsman/products', label: 'Produk', icon: Package },
    { path: '/craftsman/orders', label: 'Pesanan', icon: ShoppingCart, badge: 3 },
    { path: '/craftsman/profile', label: 'Profil Toko', icon: Store },
  ];

  const customerMenu = [
    { path: '/customer/orders', label: 'Pesanan Saya', icon: ShoppingCart },
    { path: '/customer/profile', label: 'Profil', icon: User },
    { path: '/customer/faq', label: 'Bantuan', icon: HelpCircle },
  ];

  const menuItems = userRole === 'craftsman' ? craftsmanMenu : customerMenu;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  return (
    <div className="h-screen w-64 bg-white border-r border-gray-200 flex flex-col fixed left-0 top-0">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-primary">Kriya-Quest</h1>
        <p className="text-xs text-gray-500 mt-1">
          {userRole === 'craftsman' ? 'Craftsman Dashboard' : 'Customer Portal'}
        </p>
        <div className="mt-3 flex items-center gap-2 text-sm">
          <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
            <span className="text-primary font-bold">{userName.charAt(0).toUpperCase()}</span>
          </div>
          <span className="font-medium text-gray-700">{userName}</span>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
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
  );
};

export default Sidebar;
