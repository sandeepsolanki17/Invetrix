import { useState } from 'react';
import { Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import useInventoryStore from '../../store/useInventoryStore';
import useToastStore from '../../store/useToastStore';

export default function ReorderRules() {
  const { reorderRules, products, addReorderRule, toggleReorderRule, deleteReorderRule } = useInventoryStore();
  const addToast = useToastStore((s) => s.addToast);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ productId: '', minStock: '', reorderQty: '', supplier: '', isActive: true });
  const [errors, setErrors] = useState({});

  const triggeredCount = reorderRules.filter((r) => r.isTriggered && r.isActive).length;

  const openAdd = () => { setEditItem(null); setForm({ productId: '', minStock: '', reorderQty: '', supplier: '', isActive: true }); setErrors({}); setModalOpen(true); };
  const openEdit = (r) => { setEditItem(r); setForm({ ...r }); setErrors({}); setModalOpen(true); };

  const handleSave = () => {
    const e = {};
    if (!form.productId) e.productId = 'Required';
    if (!form.minStock) e.minStock = 'Required';
    if (!form.reorderQty) e.reorderQty = 'Required';
    if (Object.keys(e).length) { setErrors(e); return; }
    const product = products.find((p) => p.id === form.productId);
    const rule = { ...form, productName: product?.name || '', sku: product?.sku || '', minStock: +form.minStock, reorderQty: +form.reorderQty };
    if (editItem) { /* For simplicity, delete and re-add */ deleteReorderRule(editItem.id); addReorderRule(rule); addToast('Rule updated', 'success'); }
    else { addReorderRule(rule); addToast('Reorder rule added', 'success'); }
    setModalOpen(false);
  };

  const handleDelete = () => { deleteReorderRule(deleteId); addToast('Rule deleted', 'success'); setDeleteId(null); };

  const getProductStock = (productId) => {
    const p = products.find((pr) => pr.id === productId);
    return p ? p.totalStock : 0;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-heading text-text-primary">Reorder Rules</h1>
        <Button icon={Plus} onClick={openAdd}>Add Rule</Button>
      </div>

      {triggeredCount > 0 && (
        <div className="flex items-center gap-3 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
          <p className="text-sm text-text-primary"><span className="font-bold">{triggeredCount} rules</span> currently triggered</p>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-brand-border">
              {['Product', 'Current Stock', 'Min Stock', 'Reorder Qty', 'Supplier', 'Active', 'Status', 'Actions'].map((h) => (
                <th key={h} className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {reorderRules.map((r) => {
              const stock = getProductStock(r.productId);
              const triggered = r.isActive && stock <= r.minStock;
              return (
                <tr key={r.id} className={`border-b border-brand-border/50 hover:bg-brand-surface2/50 transition-colors ${triggered ? 'border-l-[3px] border-l-amber-500 bg-amber-500/5' : ''}`}>
                  <td className="py-3 px-3">
                    <span className="font-medium text-text-primary">{r.productName}</span>
                    <span className="block text-[12px] text-text-muted font-mono">{r.sku}</span>
                  </td>
                  <td className={`py-3 px-3 font-heading font-bold ${stock === 0 ? 'text-danger' : stock <= r.minStock ? 'text-amber-400' : 'text-success'}`}>{stock}</td>
                  <td className="py-3 px-3 text-text-muted">{r.minStock}</td>
                  <td className="py-3 px-3 text-text-muted">{r.reorderQty}</td>
                  <td className="py-3 px-3 text-text-muted">{r.supplier}</td>
                  <td className="py-3 px-3">
                    <button onClick={() => toggleReorderRule(r.id)} className={`toggle-switch ${r.isActive ? 'bg-accent' : 'bg-brand-surface2'}`} aria-label="Toggle active">
                      <span className={`toggle-dot ${r.isActive ? 'translate-x-5' : 'translate-x-1'}`} />
                    </button>
                  </td>
                  <td className="py-3 px-3">{triggered && <Badge status="low" label="⚠ Triggered" />}</td>
                  <td className="py-3 px-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg text-text-subtle hover:text-text-primary hover:bg-brand-surface2 transition-colors" aria-label="Edit"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteId(r.id)} className="p-1.5 rounded-lg text-text-subtle hover:text-danger hover:bg-danger/10 transition-colors" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Rule' : 'Add Reorder Rule'} size="md"
        footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSave}>Save Rule</Button></>}
      >
        <div className="space-y-4">
          <Select label="Product" required value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}
            options={products.map((p) => ({ value: p.id, label: `${p.name} (${p.totalStock} ${p.unit})` }))} error={errors.productId} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Min Stock" required type="number" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} error={errors.minStock} />
            <Input label="Reorder Quantity" required type="number" value={form.reorderQty} onChange={(e) => setForm({ ...form, reorderQty: e.target.value })} error={errors.reorderQty} />
          </div>
          <Input label="Preferred Supplier" value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} />
        </div>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} title="Delete Rule" message="Remove this reorder rule?" confirmText="Delete" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
