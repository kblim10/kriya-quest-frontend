import React from 'react';
import { DollarSign, ShoppingBag, Package, Users } from 'lucide-react';

const iconMap = {
  DollarSign: DollarSign,
  ShoppingBag: ShoppingBag,
  Package: Package,
  Users: Users,
};

const StatCard = ({ title, value, change, icon }) => {
  const IconComponent = iconMap[icon] || Package;
  const isPositive = change.startsWith('+');

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-2">{value}</h3>
        </div>
        <div className="p-3 bg-primary/10 rounded-lg">
          <IconComponent className="text-primary" size={24} />
        </div>
      </div>
      <div className="mt-4 flex items-center text-sm">
        <span className={`font-medium ${isPositive ? 'text-green-600' : 'text-gray-600'}`}>
          {change}
        </span>
        <span className="text-gray-500 ml-2">dari bulan lalu</span>
      </div>
    </div>
  );
};

export default StatCard;
