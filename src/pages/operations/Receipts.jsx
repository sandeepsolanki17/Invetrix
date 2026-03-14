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
import useAuthStore from '../../store/useAuthStore';   // ← added
import { formatDate, generateRefNo } from '../../utils/formatters';

export default function Receipts() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { receipts, products, warehouses, addReceipt } = useInventoryStore();
  const deleteReceipt = (id) => useInventoryStore.setState((s) => ({ receipts: s.receipts.filter((r) => r.id !== id) }));
  const addToast = useToastStore((s) => s.addToast);
  const user = useAuthStore((s) => s.user);           // ← added

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({
    supplier: '',
    expectedDate: '',
    destinationWarehouse: '',
    notes: '',
  });                                                  // ← removed hardcoded createdBy
  const [lines, setLines] = useState([{ productId: '', name: '', sku: '', expectedQty: 1, receivedQty: 0, unit: '', notes: '' }]);
  const [errors, setErrors] = useState({});

  useEffect(() => { if (searchParams.get('new') === '1') setModalOpen(true); }, [searchParams]);

  const filtered = useMemo(() => {
    let list = [...receipts];
    if (search) list = list.filter((r) => r.refNo.toLowerCase().includes(search.toLowerCase()) || r.supplier.toLowerCase().includes(search.toLowerCase()));
    if (filters.status) list = list.filter((r) => r.status === filters.status);
    if (filters.warehouse) list = list.filter((r) => r.destinationWarehouse === filters.warehouse);
    return list;
  }, [receipts, search, filters]);

  const perPage = 10;
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  const handleSave = (asDraft) => {
    const e = {};
    if (!form.supplier) e.supplier = 'Required';
    if (!form.expectedDate) e.expectedDate = 'Required';
    if (!form.destinationWarehouse) e.destinationWarehouse = 'Required';
    if (Object.keys(e).length) { setErrors(e); return; }

    const refNo = generateRefNo('RCP', receipts);
    addReceipt({
      refNo,
      ...form,
      createdBy: user?.name || 'Unknown',             // ← dynamic name here
      products: lines.filter((l) => l.productId),
      status: asDraft ? 'Draft' : 'Waiting',
      actualDate: null,
    });
    addToast('Receipt created', 'success');
    setModalOpen(false);
    setForm({ supplier: '', expectedDate: '', destinationWarehouse: '', notes: '' }); // ← no hardcoded createdBy
    setLines([{ productId: '', name: '', sku: '', expectedQty: 1, receivedQty: 0, unit: '', notes: '' }]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-heading text-text-primary">Receipts</h1>
        <Button icon={Plus} onClick={() => setModalOpen(true)}>New Receipt</Button>
      </div>

      <FilterBar searchValue={search} onSearch={(v) => { setSearch(v); setPage(1); }}
        filters={[
          { key: 'status', label: 'Status', options: ['Draft', 'Waiting', 'Ready', 'Done', 'Canceled'] },
          { key: 'warehouse', label: 'Warehouse', options: warehouses.map((w) => w.name) },
        ]}
        values={filters} onChange={(v) => { setFilters(v); setPage(1); }} onClear={() => { setFilters({}); setSearch(''); }}
      />

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-brand-border">
            {['Ref #', 'Supplier', 'Products', 'Expected Date', 'Status', 'Warehouse', 'Created By', 'Actions'].map((h) => (
              <th key={h} className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-3">{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {paged.map((r) => (
              <tr key={r.id} className="border-b border-brand-border/50 hover:bg-brand-surface2/50 transition-colors cursor-pointer" onClick={() => navigate(`/receipts/${r.id}`)}>
                <td className="py-3 px-3 font-mono text-xs text-text-primary font-medium">{r.refNo}</td>
                <td className="py-3 px-3 text-text-primary">{r.supplier}</td>
                <td className="py-3 px-3 text-text-muted">{r.products.length} item{r.products.length > 1 ? 's' : ''}</td>
                <td className="py-3 px-3 text-text-muted text-xs">{formatDate(r.expectedDate)}</td>
                <td className="py-3 px-3"><Badge status={r.status.toLowerCase()} /></td>
                <td className="py-3 px-3 text-text-muted">{r.destinationWarehouse}</td>
                <td className="py-3 px-3 text-text-muted">{r.createdBy}</td>
                <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                  <div className="flex gap-1">
                    <button onClick={() => navigate(`/receipts/${r.id}`)} className="p-1.5 rounded-lg text-text-subtle hover:text-text-primary hover:bg-brand-surface2 transition-colors" aria-label="View"><Eye className="w-4 h-4" /></button>
                    <button onClick={() => setDeleteId(r.id)} className="p-1.5 rounded-lg text-text-subtle hover:text-danger hover:bg-danger/10 transition-colors" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end"><Pagination total={filtered.length} perPage={perPage} currentPage={page} onPageChange={setPage} /></div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Receipt" size="xl"
        footer={<><Button variant="ghost" onClick={() => handleSave(true)}>Save as Draft</Button><Button onClick={() => handleSave(false)}>Create Receipt</Button></>}
      >
        <div className="space-y-4">
          <p className="text-xs text-text-muted font-mono">Ref: {generateRefNo('RCP', receipts)}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Supplier Name" required value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} error={errors.supplier} />
            <Input label="Expected Date" required type="date" value={form.expectedDate} onChange={(e) => setForm({ ...form, expectedDate: e.target.value })} error={errors.expectedDate} />
            <Select label="Destination Warehouse" required value={form.destinationWarehouse} onChange={(e) => setForm({ ...form, destinationWarehouse: e.target.value })} options={warehouses.map((w) => w.name)} error={errors.destinationWarehouse} />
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

      <ConfirmDialog isOpen={!!deleteId} title="Delete Receipt" message="Are you sure?" confirmText="Delete" onConfirm={() => { deleteReceipt(deleteId); addToast('Receipt deleted', 'success'); setDeleteId(null); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}