import { useState, useMemo } from 'react';
import { Eye, Pencil, Trash2, Plus } from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import FilterBar from '../../components/ui/FilterBar';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import useInventoryStore from '../../store/useInventoryStore';
import useToastStore from '../../store/useToastStore';
import { formatNumber } from '../../utils/formatters';

const stockStatus = (p) => {
  if (p.totalStock === 0) return 'out';
  if (p.totalStock <= p.minStock) return 'low';
  return 'ok';
};

const emptyProduct = { name: '', sku: '', category: '', unit: '', totalStock: 0, availableStock: 0, reservedStock: 0, minStock: 0, warehouse: '', description: '', locations: [] };

export default function Products() {
  const { products, categories, warehouses, addProduct, updateProduct, deleteProduct, moveHistory } = useInventoryStore();
  const addToast = useToastStore((s) => s.addToast);

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ ...emptyProduct });
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    let list = [...products];
    if (search) list = list.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()));
    if (filters.category) list = list.filter((p) => p.category === filters.category);
    if (filters.status === 'In Stock') list = list.filter((p) => p.totalStock > p.minStock);
    if (filters.status === 'Low Stock') list = list.filter((p) => p.totalStock > 0 && p.totalStock <= p.minStock);
    if (filters.status === 'Out of Stock') list = list.filter((p) => p.totalStock === 0);
    if (sort === 'Name A-Z') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'Name Z-A') list.sort((a, b) => b.name.localeCompare(a.name));
    if (sort === 'Stock High-Low') list.sort((a, b) => b.totalStock - a.totalStock);
    if (sort === 'Stock Low-High') list.sort((a, b) => a.totalStock - b.totalStock);
    return list;
  }, [products, search, filters, sort]);

  const perPage = 10;
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  const openAdd = () => { setEditItem(null); setForm({ ...emptyProduct }); setErrors({}); setModalOpen(true); };
  const openEdit = (p) => { setEditItem(p); setForm({ ...p }); setErrors({}); setModalOpen(true); };
  const openView = (p) => { setViewItem(p); setDetailOpen(true); };

  const handleSave = () => {
    const e = {};
    if (!form.name) e.name = 'Required';
    if (!form.sku) e.sku = 'Required';
    if (!form.category) e.category = 'Required';
    if (!form.unit) e.unit = 'Required';
    if (!form.minStock && form.minStock !== 0) e.minStock = 'Required';
    if (Object.keys(e).length) { setErrors(e); return; }
    if (editItem) { updateProduct(editItem.id, form); addToast('Product updated', 'success'); }
    else { addProduct(form); addToast('Product added', 'success'); }
    setModalOpen(false);
  };

  const handleDelete = () => {
    deleteProduct(deleteId);
    addToast('Product deleted', 'success');
    setDeleteId(null);
  };

  const toggleSelect = (id) => setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
  const toggleSelectAll = () => setSelected(selected.length === paged.length ? [] : paged.map((p) => p.id));

  const productMoves = viewItem ? moveHistory.filter((m) => m.sku === viewItem.sku).slice(0, 5) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-bold font-heading text-text-primary">All Products</h1>
        <Button icon={Plus} onClick={openAdd}>Add Product</Button>
      </div>

      <FilterBar
        searchValue={search} onSearch={(v) => { setSearch(v); setPage(1); }}
        filters={[
          { key: 'category', label: 'Category', options: categories.map((c) => c.name) },
          { key: 'status', label: 'Stock Status', options: ['In Stock', 'Low Stock', 'Out of Stock'] },
        ]}
        values={filters} onChange={(v) => { setFilters(v); setPage(1); }}
        onClear={() => { setFilters({}); setSearch(''); setPage(1); }}
      />

      {/* Sort */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-text-muted">Sort:</span>
        {['Name A-Z', 'Name Z-A', 'Stock High-Low', 'Stock Low-High'].map((s) => (
          <button key={s} onClick={() => setSort(sort === s ? '' : s)}
            className={`text-xs px-2 py-1 rounded-md transition-all ${sort === s ? 'bg-accent text-gray-900 font-bold' : 'text-text-muted hover:bg-brand-surface2'}`}>
            {s}
          </button>
        ))}
      </div>

      {/* Bulk actions */}
      {selected.length > 0 && (
        <div className="flex items-center gap-3 p-3 bg-accent/10 rounded-lg border border-accent/20">
          <span className="text-sm font-medium text-text-primary">{selected.length} selected</span>
          <Button variant="danger" size="sm" onClick={() => { selected.forEach((id) => deleteProduct(id)); addToast(`${selected.length} products deleted`, 'success'); setSelected([]); }}>Delete Selected</Button>
          <Button variant="ghost" size="sm" onClick={() => setSelected([])}>Deselect All</Button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-brand-border">
              <th className="py-2 px-3 w-10"><input type="checkbox" checked={paged.length > 0 && selected.length === paged.length} onChange={toggleSelectAll} className="accent-accent" /></th>
              {['Product', 'Category', 'Unit', 'Total Stock', 'Available', 'Min Stock', 'Status', 'Actions'].map((h) => (
                <th key={h} className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((p) => (
              <tr key={p.id} className="border-b border-brand-border/50 hover:bg-brand-surface2/50 transition-colors">
                <td className="py-3 px-3"><input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleSelect(p.id)} className="accent-accent" /></td>
                <td className="py-3 px-3">
                  <span className="font-medium text-text-primary">{p.name}</span>
                  <span className="block text-[12px] text-text-muted font-mono">{p.sku}</span>
                </td>
                <td className="py-3 px-3"><Badge status={p.category === 'Raw Materials' ? 'info' : p.category === 'Finished Goods' ? 'ready' : 'draft'} label={p.category} /></td>
                <td className="py-3 px-3 text-text-muted">{p.unit}</td>
                <td className="py-3 px-3 text-right font-heading font-bold text-text-primary">{formatNumber(p.totalStock)}</td>
                <td className="py-3 px-3 text-right text-text-muted">{formatNumber(p.availableStock)}</td>
                <td className="py-3 px-3 text-right text-text-muted">{formatNumber(p.minStock)}</td>
                <td className="py-3 px-3"><Badge status={stockStatus(p)} /></td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => openView(p)} className="p-1.5 rounded-lg text-text-subtle hover:text-text-primary hover:bg-brand-surface2 transition-colors" aria-label="View"><Eye className="w-4 h-4" /></button>
                    <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg text-text-subtle hover:text-text-primary hover:bg-brand-surface2 transition-colors" aria-label="Edit"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => setDeleteId(p.id)} className="p-1.5 rounded-lg text-text-subtle hover:text-danger hover:bg-danger/10 transition-colors" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end">
        <Pagination total={filtered.length} perPage={perPage} currentPage={page} onPageChange={setPage} />
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Product' : 'Add New Product'} size="lg"
        footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSave}>Save Product</Button></>}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Product Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} className="sm:col-span-2" />
          <Input label="SKU / Code" required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} error={errors.sku} />
          <Select label="Category" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} options={categories.map((c) => c.name)} error={errors.category} />
          <Select label="Unit of Measure" required value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} options={['kg', 'units', 'meters', 'liters', 'rolls']} error={errors.unit} />
          <Input label="Initial Stock" type="number" value={form.totalStock} onChange={(e) => setForm({ ...form, totalStock: +e.target.value, availableStock: +e.target.value })} />
          <Input label="Minimum Stock Level" required type="number" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: +e.target.value })} error={errors.minStock} />
          <Select label="Warehouse" value={form.warehouse} onChange={(e) => setForm({ ...form, warehouse: e.target.value })} options={warehouses.map((w) => w.name)} />
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-primary">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
              className="w-full rounded-lg border border-brand-border bg-brand-surface2 text-text-primary text-sm p-3 focus:outline-none focus:border-accent transition-all" />
          </div>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title={viewItem?.name || ''} size="xl"
        footer={<Button onClick={() => { setDetailOpen(false); openEdit(viewItem); }}>Edit Product</Button>}
      >
        {viewItem && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-4">
              <Badge status={stockStatus(viewItem)} />
              <span className="text-sm text-text-muted">SKU: <span className="font-mono">{viewItem.sku}</span></span>
              <span className="text-sm text-text-muted">Category: {viewItem.category}</span>
              <span className="text-sm text-text-muted">Unit: {viewItem.unit}</span>
              <span className="text-sm text-text-muted">Min Stock: {viewItem.minStock}</span>
            </div>
            <div>
              <h4 className="text-[11px] uppercase tracking-wider font-bold text-text-muted mb-3">Stock by Location</h4>
              <table className="w-full text-sm">
                <thead><tr className="border-b border-brand-border">
                  {['Location', 'Quantity', 'Reserved', 'Available'].map((h) => <th key={h} className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-3">{h}</th>)}
                </tr></thead>
                <tbody>
                  {viewItem.locations.map((loc, i) => (
                    <tr key={i} className="border-b border-brand-border/50">
                      <td className="py-2 px-3 text-text-primary">{loc.name}</td>
                      <td className="py-2 px-3 text-text-muted">{loc.qty}</td>
                      <td className="py-2 px-3 text-text-muted">{viewItem.reservedStock || 0}</td>
                      <td className="py-2 px-3 text-text-muted">{loc.qty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <h4 className="text-[11px] uppercase tracking-wider font-bold text-text-muted mb-3">Recent Movements</h4>
              <table className="w-full text-sm">
                <thead><tr className="border-b border-brand-border">
                  {['Date', 'Type', 'Qty', 'Reference', 'User'].map((h) => <th key={h} className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-3">{h}</th>)}
                </tr></thead>
                <tbody>
                  {productMoves.map((m) => (
                    <tr key={m.id} className="border-b border-brand-border/50">
                      <td className="py-2 px-3 text-text-muted text-xs">{new Date(m.date).toLocaleDateString()}</td>
                      <td className="py-2 px-3"><Badge status={m.type.toLowerCase().includes('receipt') ? 'done' : m.type.includes('-') ? 'canceled' : 'info'} label={m.type} /></td>
                      <td className="py-2 px-3 font-heading font-bold">{m.qty} {m.unit}</td>
                      <td className="py-2 px-3 font-mono text-xs text-text-muted">{m.refNo}</td>
                      <td className="py-2 px-3 text-text-muted">{m.doneBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} title="Delete Product" message="Are you sure you want to delete this product? This action cannot be undone."
        confirmText="Delete" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
