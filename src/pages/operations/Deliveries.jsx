import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Eye, Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import FilterBar from '../../components/ui/FilterBar';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import ProductLineTable from '../../components/ui/ProductLineTable';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import useInventoryStore from '../../store/useInventoryStore';
import useToastStore from '../../store/useToastStore';
import { formatDate, generateRefNo } from '../../utils/formatters';

export default function Deliveries() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { deliveries, products, warehouses, addDelivery } = useInventoryStore();
  const deleteDelivery = (id) => useInventoryStore.setState((s) => ({ deliveries: s.deliveries.filter((d) => d.id !== id) }));
  const addToast = useToastStore((s) => s.addToast);

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ customer: '', scheduledDate: '', sourceWarehouse: '', notes: '', createdBy: 'Rajesh Patel' });
  const [lines, setLines] = useState([{ productId: '', name: '', sku: '', qty: 1, unit: '', notes: '' }]);
  const [errors, setErrors] = useState({});

  useEffect(() => { if (searchParams.get('new') === '1') setModalOpen(true); }, [searchParams]);

  const filtered = useMemo(() => {
    let list = [...deliveries];
    if (search) list = list.filter((d) => d.refNo.toLowerCase().includes(search.toLowerCase()) || d.customer.toLowerCase().includes(search.toLowerCase()));
    if (filters.status) list = list.filter((d) => d.status === filters.status);
    return list;
  }, [deliveries, search, filters]);

  const perPage = 10;
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  const handleSave = (asDraft) => {
    const e = {};
    if (!form.customer) e.customer = 'Required';
    if (!form.scheduledDate) e.scheduledDate = 'Required';
    if (!form.sourceWarehouse) e.sourceWarehouse = 'Required';
    if (Object.keys(e).length) { setErrors(e); return; }
    addDelivery({ refNo: generateRefNo('DEL', deliveries), ...form, products: lines.filter((l) => l.productId), status: asDraft ? 'Draft' : 'Picking', actualDate: null });
    addToast('Delivery created', 'success');
    setModalOpen(false);
    setForm({ customer: '', scheduledDate: '', sourceWarehouse: '', notes: '', createdBy: 'Rajesh Patel' });
    setLines([{ productId: '', name: '', sku: '', qty: 1, unit: '', notes: '' }]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-heading text-text-primary">Delivery Orders</h1>
        <Button icon={Plus} onClick={() => setModalOpen(true)}>New Delivery</Button>
      </div>

      <FilterBar searchValue={search} onSearch={(v) => { setSearch(v); setPage(1); }}
        filters={[{ key: 'status', label: 'Status', options: ['Draft', 'Picking', 'Packing', 'Done', 'Canceled'] }]}
        values={filters} onChange={(v) => { setFilters(v); setPage(1); }} onClear={() => { setFilters({}); setSearch(''); }}
      />

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-brand-border">
            {['Ref #', 'Customer', 'Products', 'Scheduled Date', 'Status', 'Source Warehouse', 'Created By', 'Actions'].map((h) => (
              <th key={h} className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-3">{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {paged.map((d) => (
              <tr key={d.id} className="border-b border-brand-border/50 hover:bg-brand-surface2/50 transition-colors cursor-pointer" onClick={() => navigate(`/deliveries/${d.id}`)}>
                <td className="py-3 px-3 font-mono text-xs text-text-primary font-medium">{d.refNo}</td>
                <td className="py-3 px-3 text-text-primary">{d.customer}</td>
                <td className="py-3 px-3 text-text-muted">{d.products.length} item{d.products.length > 1 ? 's' : ''}</td>
                <td className="py-3 px-3 text-text-muted text-xs">{formatDate(d.scheduledDate)}</td>
                <td className="py-3 px-3"><Badge status={d.status.toLowerCase()} /></td>
                <td className="py-3 px-3 text-text-muted">{d.sourceWarehouse}</td>
                <td className="py-3 px-3 text-text-muted">{d.createdBy}</td>
                <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                  <div className="flex gap-1">
                    <button onClick={() => navigate(`/deliveries/${d.id}`)} className="p-1.5 rounded-lg text-text-subtle hover:text-text-primary hover:bg-brand-surface2 transition-colors" aria-label="View"><Eye className="w-4 h-4" /></button>
                    <button onClick={() => setDeleteId(d.id)} className="p-1.5 rounded-lg text-text-subtle hover:text-danger hover:bg-danger/10 transition-colors" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end"><Pagination total={filtered.length} perPage={perPage} currentPage={page} onPageChange={setPage} /></div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Delivery" size="xl"
        footer={<><Button variant="ghost" onClick={() => handleSave(true)}>Save as Draft</Button><Button onClick={() => handleSave(false)}>Create Delivery</Button></>}
      >
        <div className="space-y-4">
          <p className="text-xs text-text-muted font-mono">Ref: {generateRefNo('DEL', deliveries)}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Customer Name" required value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} error={errors.customer} />
            <Input label="Scheduled Date" required type="date" value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} error={errors.scheduledDate} />
            <Select label="Source Warehouse" required value={form.sourceWarehouse} onChange={(e) => setForm({ ...form, sourceWarehouse: e.target.value })} options={warehouses.map((w) => w.name)} error={errors.sourceWarehouse} />
          </div>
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

      <ConfirmDialog isOpen={!!deleteId} title="Delete Delivery" message="Are you sure?" confirmText="Delete" onConfirm={() => { deleteDelivery(deleteId); addToast('Delivery deleted', 'success'); setDeleteId(null); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
