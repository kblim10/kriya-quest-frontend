import React from 'react';
import { DollarSign, ShoppingBag, Package, Users } from 'lucide-react';

const iconMap = {
  DollarSign: DollarSign,
  ShoppingBag: ShoppingBag,
  Package: Package,
  Users: Users,
};

const StatCard = ({ title, value, change, icon, color }) => {
  const IconComponent = iconMap[icon] || Package;
  const isPositive = change && typeof change === 'string' ? change.startsWith('+') : false;

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-500 mb-2">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
        </div>
        <div className={`p-3 rounded-lg ${color || 'bg-gray-100'}`}>
          {typeof icon === 'string' && !iconMap[icon] ? (
            <span className="text-2xl">{icon}</span>
          ) : (
            <IconComponent className="text-white" size={24} />
          )}
        </div>
      </div>
      {change && (
        <div className="flex items-center text-sm pt-3 border-t border-gray-100">
          <span className={`font-medium ${isPositive ? 'text-green-600' : 'text-gray-600'}`}>
            {change}
          </span>
          <span className="text-gray-500 ml-2">dari bulan lalu</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
