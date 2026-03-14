import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Eye, ArrowRight } from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import FilterBar from '../../components/ui/FilterBar';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import ProductLineTable from '../../components/ui/ProductLineTable';
import useInventoryStore from '../../store/useInventoryStore';
import useToastStore from '../../store/useToastStore';
import { formatDate, generateRefNo } from '../../utils/formatters';

export default function Transfers() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { transfers, products, warehouses, addTransfer } = useInventoryStore();
  const addToast = useToastStore((s) => s.addToast);

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ fromWarehouse: '', toWarehouse: '', scheduledDate: '', notes: '', createdBy: 'Rajesh Patel' });
  const [lines, setLines] = useState([{ productId: '', name: '', sku: '', qty: 1, unit: '', notes: '' }]);
  const [errors, setErrors] = useState({});

  useEffect(() => { if (searchParams.get('new') === '1') setModalOpen(true); }, [searchParams]);

  const filtered = useMemo(() => {
    let list = [...transfers];
    if (search) list = list.filter((t) => t.refNo.toLowerCase().includes(search.toLowerCase()));
    if (filters.status) list = list.filter((t) => t.status === filters.status);
    return list;
  }, [transfers, search, filters]);

  const handleSave = (asDraft) => {
    const e = {};
    if (!form.fromWarehouse) e.fromWarehouse = 'Required';
    if (!form.toWarehouse) e.toWarehouse = 'Required';
    if (form.fromWarehouse && form.toWarehouse && form.fromWarehouse === form.toWarehouse) e.toWarehouse = 'Source and destination cannot be the same';
    if (Object.keys(e).length) { setErrors(e); return; }
    addTransfer({ refNo: generateRefNo('TRF', transfers), ...form, products: lines.filter((l) => l.productId), status: asDraft ? 'Draft' : 'Ready' });
    addToast('Transfer created', 'success');
    setModalOpen(false);
    setForm({ fromWarehouse: '', toWarehouse: '', scheduledDate: '', notes: '', createdBy: 'Rajesh Patel' });
    setLines([{ productId: '', name: '', sku: '', qty: 1, unit: '', notes: '' }]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-heading text-text-primary">Internal Transfers</h1>
        <Button icon={Plus} onClick={() => setModalOpen(true)}>New Transfer</Button>
      </div>

      <FilterBar searchValue={search} onSearch={setSearch}
        filters={[{ key: 'status', label: 'Status', options: ['Draft', 'Ready', 'In Transit', 'Done'] }]}
        values={filters} onChange={setFilters} onClear={() => { setFilters({}); setSearch(''); }}
      />

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-brand-border">
            {['Ref #', 'Route', 'Products', 'Scheduled Date', 'Status', 'Actions'].map((h) => (
              <th key={h} className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-3">{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} className="border-b border-brand-border/50 hover:bg-brand-surface2/50 transition-colors cursor-pointer" onClick={() => navigate(`/transfers/${t.id}`)}>
                <td className="py-3 px-3 font-mono text-xs text-text-primary font-medium">{t.refNo}</td>
                <td className="py-3 px-3 text-text-primary">
                  <span className="flex items-center gap-2">
                    {t.fromWarehouse} <ArrowRight className="w-3.5 h-3.5 text-text-subtle" /> {t.toWarehouse}
                  </span>
                </td>
                <td className="py-3 px-3 text-text-muted">{t.products.length} item{t.products.length > 1 ? 's' : ''}</td>
                <td className="py-3 px-3 text-text-muted text-xs">{formatDate(t.scheduledDate)}</td>
                <td className="py-3 px-3"><Badge status={t.status.toLowerCase().replace(' ', '-')} /></td>
                <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => navigate(`/transfers/${t.id}`)} className="p-1.5 rounded-lg text-text-subtle hover:text-text-primary hover:bg-brand-surface2 transition-colors" aria-label="View"><Eye className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Transfer" size="xl"
        footer={<><Button variant="ghost" onClick={() => handleSave(true)}>Save as Draft</Button><Button onClick={() => handleSave(false)}>Create Transfer</Button></>}
      >
        <div className="space-y-4">
          <p className="text-xs text-text-muted font-mono">Ref: {generateRefNo('TRF', transfers)}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="From Warehouse" required value={form.fromWarehouse} onChange={(e) => setForm({ ...form, fromWarehouse: e.target.value })} options={warehouses.map((w) => w.name)} error={errors.fromWarehouse} />
            <Select label="To Warehouse" required value={form.toWarehouse} onChange={(e) => setForm({ ...form, toWarehouse: e.target.value })} options={warehouses.map((w) => w.name)} error={errors.toWarehouse} />
          </div>
          <Input label="Scheduled Date" type="date" value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-primary">Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} className="w-full rounded-lg border border-brand-border bg-brand-surface2 text-text-primary text-sm p-3 focus:outline-none focus:border-accent" />
          </div>
          <div className="border-t border-brand-border pt-4">
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-text-muted mb-3">Products</h4>
            <ProductLineTable lines={lines} onChange={setLines} products={products} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
