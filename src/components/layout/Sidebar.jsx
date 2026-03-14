import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Package, Tag, RefreshCw, ArrowDownToLine, ArrowUpFromLine,
  ArrowLeftRight, SlidersHorizontal, History, Building2, Settings, LogOut, X,
} from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

const navGroups = [
  {
    label: 'MAIN',
    items: [{ to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' }],
  },
  {
    label: 'PRODUCTS',
    items: [
      { to: '/products', icon: Package, label: 'All Products' },
      { to: '/categories', icon: Tag, label: 'Categories' },
      { to: '/reorder-rules', icon: RefreshCw, label: 'Reorder Rules' },
    ],
  },
  {
    label: 'OPERATIONS',
    items: [
      { to: '/receipts', icon: ArrowDownToLine, label: 'Receipts' },
      { to: '/deliveries', icon: ArrowUpFromLine, label: 'Delivery Orders' },
      { to: '/transfers', icon: ArrowLeftRight, label: 'Internal Transfers' },
      { to: '/adjustments', icon: SlidersHorizontal, label: 'Stock Adjustments' },
      { to: '/move-history', icon: History, label: 'Move History' },
    ],
  },
  {
    label: 'SETTINGS',
    items: [
      { to: '/warehouses', icon: Building2, label: 'Warehouses' },
      { to: '/settings', icon: Settings, label: 'Settings' },
    ],
  },
];

export default function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase()
    : 'RP';

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/20 z-40 md:hidden" onClick={onClose} />
      )}

      <motion.aside
        initial={{ x: -230 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className={`
          fixed top-0 left-0 h-full w-[230px] z-50
          bg-white border-r border-brand-border
          flex flex-col shadow-sm
          transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="flex flex-col items-center py-5 border-b border-brand-border relative">
          <img src="/logo.png" alt="INVENTRIX" className="w-14 h-14 object-contain" />
          <button
            onClick={onClose}
            className="md:hidden absolute top-3 right-3 p-1 text-text-muted hover:text-text-primary"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {navGroups.map((group, gi) => {
            // Role-based filtering logic
            let groupItems = group.items;
            
            if (user?.role === 'Warehouse Staff') {
              if (group.label === 'SETTINGS') return null; // Hide Settings & Warehouses
              
              if (group.label === 'PRODUCTS') {
                // Hide Categories and Reorder Rules
                groupItems = groupItems.filter(item => item.to === '/products');
              }
            }

            if (groupItems.length === 0) return null;

            return (
              <div key={group.label} className={gi > 0 ? 'mt-6' : ''}>
                <p className="text-[10px] uppercase tracking-[1px] font-bold text-text-subtle px-3 mb-2">
                  {group.label}
                </p>
                {groupItems.map((item, ii) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: (gi * 3 + ii) * 0.04, duration: 0.25 }}
                  >
                  <NavLink
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 mb-0.5 ${
                        isActive
                          ? 'border-l-[3px] border-accent bg-accent/10 text-accent'
                          : 'text-text-muted hover:text-text-primary hover:bg-brand-surface2'
                      }`
                    }
                  >
                    <item.icon className="w-[18px] h-[18px] shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                </motion.div>
              ))}
            </div>
          );
        })}
        </nav>

        {/* User card */}
        <div className="border-t border-brand-border p-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-accent flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-xs">{initials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text-primary truncate">{user?.name || 'Rajesh Patel'}</p>
              <p className="text-[12px] text-text-muted truncate">{user?.role || 'Inventory Manager'}</p>
            </div>
            <button
              onClick={handleLogout}
              aria-label="Logout"
              className="p-1.5 rounded-lg text-text-subtle hover:text-danger hover:bg-danger/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
