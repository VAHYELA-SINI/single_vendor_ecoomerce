import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Tags, 
  FileSpreadsheet, 
  Ticket, 
  Settings, 
  ArrowLeft,
  Users
} from 'lucide-react';

export const AdminSidebar = () => {
  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Products', path: '/admin/products', icon: ShoppingBag },
    { name: 'Categories', path: '/admin/categories', icon: Tags },
    { name: 'Orders', path: '/admin/orders', icon: FileSpreadsheet },
    { name: 'Customers', path: '/admin/customers', icon: Users },
    { name: 'Coupons', path: '/admin/coupons', icon: Ticket },
    { name: 'Settings', path: '/admin/settings', icon: Settings }
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 min-h-screen flex flex-col border-r border-slate-800">
      {/* Admin Brand */}
      <div className="h-16 flex items-center justify-center border-b border-slate-800 px-6">
        <Link to="/" className="text-xl font-bold tracking-wider text-white">
          CANDY <span className="text-[10px] bg-indigo-600 px-2 py-0.5 rounded text-indigo-100 font-semibold tracking-normal uppercase ml-1">Admin</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                    : 'hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-5 h-5 mr-3" />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Return Link */}
      <div className="p-4 border-t border-slate-800">
        <Link
          to="/"
          className="flex items-center justify-center w-full px-4 py-2.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-all border border-slate-700"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Storefront
        </Link>
      </div>
    </aside>
  );
};

export default AdminSidebar;
