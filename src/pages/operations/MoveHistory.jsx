import { useState, useMemo } from 'react';
import { Download } from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import FilterBar from '../../components/ui/FilterBar';
import Pagination from '../../components/ui/Pagination';
import useInventoryStore from '../../store/useInventoryStore';
import useToastStore from '../../store/useToastStore';
import { formatDateTime, formatNumber } from '../../utils/formatters';

export default function MoveHistory() {
  const { moveHistory, warehouses } = useInventoryStore();
  const addToast = useToastStore((s) => s.addToast);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let list = [...moveHistory];
    if (search) list = list.filter((m) => m.productName.toLowerCase().includes(search.toLowerCase()) || m.sku.toLowerCase().includes(search.toLowerCase()) || m.refNo.toLowerCase().includes(search.toLowerCase()));
    if (filters.type) list = list.filter((m) => m.type === filters.type);
    return list;
  }, [moveHistory, search, filters]);

  const perPage = 15;
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  const exportCSV = () => {
    const headers = ['Date,Type,Reference,Product,SKU,From,To,Qty,Unit,Done By'];
    const rows = filtered.map((m) => `"${formatDateTime(m.date)}","${m.type}","${m.refNo}","${m.productName}","${m.sku}","${m.fromLocation}","${m.toLocation}",${m.qty},"${m.unit}","${m.doneBy}"`);
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inventrix-move-history.csv';
    a.click();
    URL.revokeObjectURL(url);
    addToast('CSV exported', 'success');
  };

  const typeColor = (type) => {
    if (type === 'Receipt') return 'done';
    if (type === 'Delivery') return 'canceled';
    if (type === 'Transfer') return 'info';
    if (type.includes('+')) return 'done';
    return 'canceled';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-heading text-text-primary">Move History</h1>
        <Button variant="ghost" icon={Download} onClick={exportCSV}>Export CSV</Button>
      </div>

      <FilterBar searchValue={search} onSearch={(v) => { setSearch(v); setPage(1); }}
        filters={[{ key: 'type', label: 'Type', options: ['Receipt', 'Delivery', 'Transfer', 'Adjustment+', 'Adjustment-'] }]}
        values={filters} onChange={(v) => { setFilters(v); setPage(1); }} onClear={() => { setFilters({}); setSearch(''); }}
      />

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-brand-border">
            {['Date & Time', 'Type', 'Reference', 'Product', 'From', 'To', 'Qty', 'Unit', 'Done By'].map((h) => (
              <th key={h} className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-3">{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {paged.map((m) => (
              <tr key={m.id} className="border-b border-brand-border/50 hover:bg-brand-surface2/50 transition-colors">
                <td className="py-3 px-3 text-text-muted text-xs">{formatDateTime(m.date)}</td>
                <td className="py-3 px-3"><Badge status={typeColor(m.type)} label={m.type} /></td>
                <td className="py-3 px-3 font-mono text-xs text-text-primary">{m.refNo}</td>
                <td className="py-3 px-3">
                  <span className="font-medium text-text-primary">{m.productName}</span>
                  <span className="block text-[12px] text-text-muted font-mono">{m.sku}</span>
                </td>
                <td className="py-3 px-3 text-text-muted">{m.fromLocation}</td>
                <td className="py-3 px-3 text-text-muted">{m.toLocation}</td>
                <td className={`py-3 px-3 font-heading font-bold ${m.type === 'Receipt' || m.type.includes('+') ? 'text-success' : 'text-danger'}`}>
                  {m.type === 'Receipt' || m.type.includes('+') ? '+' : '-'}{m.qty}
                </td>
                <td className="py-3 px-3 text-text-muted">{m.unit}</td>
                <td className="py-3 px-3 text-text-muted">{m.doneBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end"><Pagination total={filtered.length} perPage={perPage} currentPage={page} onPageChange={setPage} /></div>
    </div>
  );
}
