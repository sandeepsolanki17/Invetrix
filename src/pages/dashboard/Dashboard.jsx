import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, AlertTriangle, ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight, SlidersHorizontal, ChevronRight, Eye } from 'lucide-react';
import KPICard from '../../components/ui/KPICard';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import useInventoryStore from '../../store/useInventoryStore';
import { formatDate, formatTimeAgo, formatFullDate, formatNumber } from '../../utils/formatters';

export default function Dashboard() {
  const navigate = useNavigate();
  const { products, receipts, deliveries, transfers, moveHistory } = useInventoryStore();

  const kpis = useMemo(() => {
    const totalStock = products.reduce((s, p) => s + p.totalStock, 0);
    const lowOut = products.filter((p) => p.totalStock <= p.minStock).length;
    const pendingR = receipts.filter((r) => ['Draft', 'Waiting', 'Ready'].includes(r.status)).length;
    const pendingD = deliveries.filter((d) => ['Draft', 'Picking', 'Packing'].includes(d.status)).length;
    const pendingT = transfers.filter((t) => ['Draft', 'Ready', 'In Transit'].includes(t.status)).length;
    return { totalStock, lowOut, pendingR, pendingD, pendingT };
  }, [products, receipts, deliveries, transfers]);

  const stockAlerts = useMemo(() => products.filter((p) => p.totalStock <= p.minStock), [products]);
  const topProducts = useMemo(() => [...products].sort((a, b) => b.totalStock - a.totalStock).slice(0, 5), [products]);
  const maxStock = topProducts[0]?.totalStock || 1;
  const recentMoves = useMemo(() => moveHistory.slice(0, 5), [moveHistory]);

  const recentActivity = useMemo(() => {
    const items = [];
    receipts.forEach((r) => r.products.forEach((p) => items.push({ type: 'Receipt', ref: r.refNo, product: p.name, loc: r.destinationWarehouse, status: r.status, date: r.expectedDate, link: `/receipts/${r.id}` })));
    deliveries.forEach((d) => d.products.forEach((p) => items.push({ type: 'Delivery', ref: d.refNo, product: p.name, loc: d.sourceWarehouse, status: d.status, date: d.scheduledDate, link: `/deliveries/${d.id}` })));
    return items.slice(0, 10);
  }, [receipts, deliveries]);

  const warehouses = useInventoryStore((s) => s.warehouses);

  const dotColor = (type) => {
    if (type === 'Receipt') return 'bg-emerald-400';
    if (type === 'Delivery') return 'bg-red-400';
    if (type === 'Transfer') return 'bg-blue-400';
    return 'bg-amber-400';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h1 className="text-2xl font-bold font-heading text-text-primary">Dashboard</h1>
        <p className="text-sm text-text-muted">{formatFullDate(new Date())}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <KPICard title="Total Stock" value={kpis.totalStock} icon={Package} color="amber" trend="up" trendValue="+12% this month" />
        <KPICard title="Low / Out of Stock" value={kpis.lowOut} icon={AlertTriangle} color="red" trend="down" trendValue="-2 from last week" />
        <KPICard title="Pending Receipts" value={kpis.pendingR} icon={ArrowDownToLine} color="blue" />
        <KPICard title="Pending Deliveries" value={kpis.pendingD} icon={ArrowUpFromLine} color="green" />
        <KPICard title="Transfers Scheduled" value={kpis.pendingT} icon={ArrowLeftRight} color="purple" />
      </div>

      {/* Main row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <Card className="xl:col-span-2">
          <h3 className="text-[11px] uppercase tracking-wider font-bold text-text-muted mb-4">Recent Activity</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-brand-border">
                  {['Type', 'Reference', 'Product', 'Location', 'Status', 'Date', ''].map((h) => (
                    <th key={h} className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentActivity.map((item, i) => (
                  <tr key={i} className="border-b border-brand-border/50 hover:bg-brand-surface2/50 transition-colors">
                    <td className="py-3 px-3"><Badge status={item.type === 'Receipt' ? 'info' : 'ok'} label={item.type} /></td>
                    <td className="py-3 px-3 font-mono text-xs text-text-muted">{item.ref}</td>
                    <td className="py-3 px-3 font-medium text-text-primary">{item.product}</td>
                    <td className="py-3 px-3 text-text-muted">{item.loc}</td>
                    <td className="py-3 px-3"><Badge status={item.status.toLowerCase()} /></td>
                    <td className="py-3 px-3 text-text-muted text-xs">{formatDate(item.date)}</td>
                    <td className="py-3 px-3">
                      <Button variant="ghost" size="sm" icon={Eye} onClick={() => navigate(item.link)}>View</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right column */}
        <div className="space-y-6">
          {/* Stock Alerts */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[11px] uppercase tracking-wider font-bold text-text-muted">Stock Alerts</h3>
              <span className="bg-danger/15 text-danger text-xs font-bold px-2 py-0.5 rounded-full">{stockAlerts.length}</span>
            </div>
            <div className="space-y-3">
              {stockAlerts.map((p) => (
                <div key={p.id} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-text-primary">{p.name}</span>
                    <span className="text-xs text-text-muted">{p.totalStock} / {p.minStock} min</span>
                  </div>
                  <div className="h-1.5 bg-brand-surface2 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${p.totalStock === 0 ? 'bg-danger' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min(100, (p.totalStock / p.minStock) * 100)}%` }} />
                  </div>
                </div>
              ))}
              <Button variant="ghost" size="sm" onClick={() => navigate('/reorder-rules')} className="w-full mt-2">View Reorder Rules</Button>
            </div>
          </Card>

          {/* Quick Actions */}
          <Card>
            <h3 className="text-[11px] uppercase tracking-wider font-bold text-text-muted mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'New Receipt', icon: ArrowDownToLine, bg: 'bg-blue-500/10 hover:bg-blue-500/20', color: 'text-blue-400', to: '/receipts' },
                { label: 'New Delivery', icon: ArrowUpFromLine, bg: 'bg-emerald-500/10 hover:bg-emerald-500/20', color: 'text-emerald-400', to: '/deliveries' },
                { label: 'New Transfer', icon: ArrowLeftRight, bg: 'bg-purple-500/10 hover:bg-purple-500/20', color: 'text-purple-400', to: '/transfers' },
                { label: 'Adjustment', icon: SlidersHorizontal, bg: 'bg-amber-500/10 hover:bg-amber-500/20', color: 'text-amber-400', to: '/adjustments' },
              ].map((a) => (
                <button key={a.label} onClick={() => navigate(a.to + '?new=1')}
                  className={`${a.bg} rounded-xl p-4 flex flex-col items-start gap-2 transition-all hover:scale-[1.02] cursor-pointer`}>
                  <a.icon className={`w-5 h-5 ${a.color}`} />
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-medium text-text-primary">{a.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-text-subtle" />
                  </div>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Top Products */}
        <Card>
          <h3 className="text-[11px] uppercase tracking-wider font-bold text-text-muted mb-4">Top Products by Stock</h3>
          <div className="space-y-3">
            {topProducts.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="text-sm text-text-primary w-32 truncate">{p.name}</span>
                <div className="flex-1 h-2 bg-brand-surface2 rounded-full overflow-hidden">
                  <div className="h-full bg-accent rounded-full transition-all duration-700" style={{ width: `${(p.totalStock / maxStock) * 100}%` }} />
                </div>
                <span className="text-xs font-heading font-bold text-text-muted w-12 text-right">{formatNumber(p.totalStock)}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Warehouse Utilization */}
        <Card>
          <h3 className="text-[11px] uppercase tracking-wider font-bold text-text-muted mb-4">Warehouse Utilization</h3>
          <div className="space-y-4">
            {warehouses.map((w) => {
              const pct = Math.round((w.used / w.capacity) * 100);
              const circumference = 2 * Math.PI * 36;
              const dashoffset = circumference - (pct / 100) * circumference;
              return (
                <div key={w.id} className="flex items-center gap-4">
                  <svg width="80" height="80" className="shrink-0">
                    <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="6" className="text-brand-surface2" />
                    <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="6" className="text-accent"
                      strokeDasharray={circumference} strokeDashoffset={dashoffset}
                      strokeLinecap="round" transform="rotate(-90 40 40)"
                      style={{ transition: 'stroke-dashoffset 1s ease-out' }} />
                    <text x="40" y="40" textAnchor="middle" dominantBaseline="middle" className="fill-text-primary text-sm font-bold font-heading">{pct}%</text>
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-text-primary">{w.name}</p>
                    <p className="text-xs text-text-muted">{formatNumber(w.used)} / {formatNumber(w.capacity)} slots</p>
                    <p className="text-xs text-text-subtle">{w.manager}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Recent Movements Timeline */}
        <Card>
          <h3 className="text-[11px] uppercase tracking-wider font-bold text-text-muted mb-4">Recent Movements</h3>
          <div className="space-y-0">
            {recentMoves.map((m, i) => (
              <div key={m.id} className="flex gap-3 pb-4 last:pb-0">
                <div className="flex flex-col items-center">
                  <div className={`w-2.5 h-2.5 rounded-full ${dotColor(m.type)} shrink-0 mt-1`} />
                  {i < recentMoves.length - 1 && <div className="w-px flex-1 border-l border-dashed border-brand-border mt-1" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{m.productName}</p>
                  <p className={`text-xs font-heading font-bold ${m.type.includes('Delivery') || m.type.includes('-') ? 'text-danger' : 'text-success'}`}>
                    {m.type.includes('Delivery') || m.type.includes('-') ? '-' : '+'}{m.qty} {m.unit}
                  </p>
                  <p className="text-[11px] text-text-subtle mt-0.5">{formatTimeAgo(m.date)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
