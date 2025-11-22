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
    <div className={`${color || 'bg-white'} p-6 rounded-xl border border-gray-200 shadow-sm`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-white/80">{title}</p>
          <h3 className="text-3xl font-bold text-white mt-2">{value}</h3>
        </div>
        <div className="text-4xl">
          {typeof icon === 'string' && !iconMap[icon] ? icon : <IconComponent className="text-white" size={28} />}
        </div>
      </div>
      {change && (
        <div className="mt-4 flex items-center text-sm">
          <span className={`font-medium ${isPositive ? 'text-green-200' : 'text-white/70'}`}>
            {change}
          </span>
          <span className="text-white/60 ml-2">dari bulan lalu</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
