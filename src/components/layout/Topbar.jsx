import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, Bell, User, LogOut, Settings } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';
import useInventoryStore from '../../store/useInventoryStore';
import { dropdownVariants } from '../../utils/animations';

const pathLabels = {
  '/dashboard': 'Dashboard', '/products': 'All Products', '/categories': 'Categories',
  '/reorder-rules': 'Reorder Rules', '/receipts': 'Receipts', '/deliveries': 'Delivery Orders',
  '/transfers': 'Internal Transfers', '/adjustments': 'Stock Adjustments',
  '/move-history': 'Move History', '/warehouses': 'Warehouses', '/settings': 'Settings',
  '/profile': 'Profile',
};

const notifications = [
  { id: 1, title: 'Steel Rods — Low stock alert', body: 'Current stock: 12 units (min: 30)', time: '2 hours ago', link: '/products' },
  { id: 2, title: 'Receipt RCP-004 ready to validate', body: '50 units Steel Rods from Tata Steel', time: '4 hours ago', link: '/receipts' },
  { id: 3, title: 'Delivery DEL-007 completed', body: 'Office Chairs delivered to BuildMart', time: 'Yesterday', link: '/deliveries' },
];

export default function Topbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuthStore();
  const { products, receipts, deliveries } = useInventoryStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [showUser, setShowUser] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSearch(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUser(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const pageTitle = Object.entries(pathLabels).find(([path]) => location.pathname.startsWith(path))?.[1] || 'Dashboard';

  const searchResults = searchQuery.length >= 2 ? [
    ...products.filter((p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 3).map((p) => ({ type: 'Product', label: p.name, sub: p.sku, link: '/products' })),
    ...receipts.filter((r) =>
      r.refNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.supplier.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 1).map((r) => ({ type: 'Receipt', label: r.refNo, sub: r.supplier, link: `/receipts/${r.id}` })),
    ...deliveries.filter((d) =>
      d.refNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.customer.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 1).map((d) => ({ type: 'Delivery', label: d.refNo, sub: d.customer, link: `/deliveries/${d.id}` })),
  ].slice(0, 5) : [];

  const initials = user?.name ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase() : 'RP';

  return (
    <header className="sticky top-0 z-30 h-14 bg-white border-b border-brand-border flex items-center px-4 gap-4 shadow-sm">
      {/* Hamburger */}
      <button onClick={onMenuClick} className="md:hidden p-2 text-text-muted hover:text-text-primary" aria-label="Open menu">
        <Menu className="w-5 h-5" />
      </button>

      {/* Page Title */}
      <div className="flex-1 min-w-0">
        <AnimatePresence mode="wait">
          <motion.h1
            key={pageTitle}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="text-lg font-bold font-heading text-text-primary truncate"
          >
            {pageTitle}
          </motion.h1>
        </AnimatePresence>
      </div>

      {/* Search */}
      <div ref={searchRef} className="relative hidden sm:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setShowSearch(true); }}
            onFocus={() => setShowSearch(true)}
            placeholder="Search products, orders, SKUs..."
            className="w-[320px] h-9 rounded-lg border border-brand-border bg-brand-surface2 text-text-primary text-sm pl-10 pr-4 placeholder:text-text-subtle focus:outline-none focus:border-accent transition-all"
          />
        </div>
        <AnimatePresence>
          {showSearch && searchResults.length > 0 && (
            <motion.div {...dropdownVariants} initial="initial" animate="animate" exit="exit"
              className="absolute top-full mt-2 left-0 w-full bg-white border border-brand-border rounded-xl shadow-xl overflow-hidden"
            >
              {searchResults.map((r, i) => (
                <button
                  key={i}
                  onClick={() => { navigate(r.link); setSearchQuery(''); setShowSearch(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-brand-surface2 transition-colors"
                >
                  <span className="text-[10px] uppercase tracking-wider font-bold text-text-subtle w-16">{r.type}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{r.label}</p>
                    <p className="text-xs text-text-muted truncate">{r.sub}</p>
                  </div>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Notifications */}
      <div ref={notifRef} className="relative">
        <button onClick={() => setShowNotif(!showNotif)} className="relative p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-brand-surface2 transition-colors" aria-label="Notifications">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-4 h-4 bg-danger rounded-full text-[10px] font-bold text-white flex items-center justify-center">3</span>
        </button>
        <AnimatePresence>
          {showNotif && (
            <motion.div {...dropdownVariants} initial="initial" animate="animate" exit="exit"
              className="absolute right-0 top-full mt-2 w-[300px] bg-white border border-brand-border rounded-xl shadow-xl"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-brand-border">
                <span className="text-sm font-bold text-text-primary">Notifications</span>
                <button className="text-xs text-accent hover:underline">Mark all read</button>
              </div>
              {notifications.map((n) => (
                <button key={n.id} onClick={() => { navigate(n.link); setShowNotif(false); }}
                  className="w-full text-left px-4 py-3 hover:bg-brand-surface2 transition-colors border-b border-brand-border/50 last:border-0"
                >
                  <p className="text-sm font-medium text-text-primary">{n.title}</p>
                  <p className="text-xs text-text-muted mt-0.5">{n.body}</p>
                  <p className="text-[11px] text-text-subtle mt-1">{n.time}</p>
                </button>
              ))}
              <div className="px-4 py-2.5 text-center">
                <button className="text-xs text-accent hover:underline">View all notifications</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* User menu */}
      <div ref={userRef} className="relative">
        <button onClick={() => setShowUser(!showUser)} className="w-8 h-8 rounded-full bg-accent flex items-center justify-center" aria-label="User menu">
          <span className="text-white font-bold text-xs">{initials}</span>
        </button>
        <AnimatePresence>
          {showUser && (
            <motion.div {...dropdownVariants} initial="initial" animate="animate" exit="exit"
              className="absolute right-0 top-full mt-2 w-[180px] bg-white border border-brand-border rounded-xl shadow-xl overflow-hidden"
            >
              <button onClick={() => { navigate('/profile'); setShowUser(false); }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-text-primary hover:bg-brand-surface2 transition-colors"
              >
                <User className="w-4 h-4" /> My Profile
              </button>
              <button onClick={() => { navigate('/settings'); setShowUser(false); }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-text-primary hover:bg-brand-surface2 transition-colors"
              >
                <Settings className="w-4 h-4" /> Settings
              </button>
              <div className="border-t border-brand-border" />
              <button onClick={() => { logout(); navigate('/login'); }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-danger hover:bg-danger/10 transition-colors"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
