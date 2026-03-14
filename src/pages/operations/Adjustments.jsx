import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Select from '../../components/ui/Select';
import Input from '../../components/ui/Input';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import useInventoryStore from '../../store/useInventoryStore';
import useToastStore from '../../store/useToastStore';
import { formatDate, generateRefNo } from '../../utils/formatters';

export default function Adjustments() {
  const [searchParams] = useSearchParams();
  const { adjustments, products, addAdjustment, applyAdjustment } = useInventoryStore();
  const addToast = useToastStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const [form, setForm] = useState({ productId: '', location: '', countedQty: '', reason: '', notes: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => { if (searchParams.get('new') === '1') setModalOpen(true); }, [searchParams]);

  const selectedProduct = products.find((p) => p.id === form.productId);
  const systemQty = selectedProduct?.totalStock || 0;
  const diff = form.countedQty !== '' ? Number(form.countedQty) - systemQty : null;

  const handleSave = () => {
    const e = {};
    if (!form.productId) e.productId = 'Required';
    if (form.countedQty === '') e.countedQty = 'Required';
    if (!form.reason) e.reason = 'Required';
    if (Object.keys(e).length) { setErrors(e); return; }
    setConfirmId('new');
  };

  const handleApply = () => {
    if (confirmId === 'new') {
      const refNo = generateRefNo('ADJ', adjustments);
      const adj = {
        refNo, productId: form.productId, productName: selectedProduct?.name || '', sku: selectedProduct?.sku || '',
        location: form.location || 'Default', systemQty, countedQty: Number(form.countedQty),
        difference: Number(form.countedQty) - systemQty, reason: form.reason,
        status: 'Applied', date: new Date().toISOString().split('T')[0], createdBy: 'Rajesh Patel',
      };
      addAdjustment(adj);
      // Apply directly
      const lastAdj = useInventoryStore.getState().adjustments;
      const added = lastAdj[lastAdj.length - 1];
      if (added) applyAdjustment(added.id);
      addToast(`Stock adjusted. ${selectedProduct?.name} now ${form.countedQty} ${selectedProduct?.unit}.`, 'success');
      setModalOpen(false);
      setForm({ productId: '', location: '', countedQty: '', reason: '', notes: '' });
    } else {
      applyAdjustment(confirmId);
      addToast('Adjustment applied', 'success');
    }
    setConfirmId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-heading text-text-primary">Stock Adjustments</h1>
        <Button icon={Plus} onClick={() => setModalOpen(true)}>New Adjustment</Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-brand-border">
            {['Ref #', 'Product', 'Location', 'System Qty', 'Counted Qty', 'Difference', 'Reason', 'Status', 'Date', 'Actions'].map((h) => (
              <th key={h} className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-3">{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {adjustments.map((a) => (
              <tr key={a.id} className={`border-b border-brand-border/50 hover:bg-brand-surface2/50 transition-colors ${a.difference < 0 ? 'border-l-[3px] border-l-red-500' : a.difference > 0 ? 'border-l-[3px] border-l-emerald-500' : ''}`}>
                <td className="py-3 px-3 font-mono text-xs text-text-primary font-medium">{a.refNo}</td>
                <td className="py-3 px-3">
                  <span className="font-medium text-text-primary">{a.productName}</span>
                  <span className="block text-[12px] text-text-muted font-mono">{a.sku}</span>
                </td>
                <td className="py-3 px-3 text-text-muted">{a.location}</td>
                <td className="py-3 px-3 text-text-muted">{a.systemQty}</td>
                <td className="py-3 px-3 font-heading font-bold">{a.countedQty}</td>
                <td className={`py-3 px-3 font-heading font-bold ${a.difference > 0 ? 'text-success' : a.difference < 0 ? 'text-danger' : 'text-text-muted'}`}>
                  {a.difference > 0 ? '+' : ''}{a.difference}
                </td>
                <td className="py-3 px-3 text-text-muted">{a.reason}</td>
                <td className="py-3 px-3"><Badge status={a.status.toLowerCase()} /></td>
                <td className="py-3 px-3 text-text-muted text-xs">{formatDate(a.date)}</td>
                <td className="py-3 px-3">
                  {a.status === 'Pending' && <Button size="sm" onClick={() => setConfirmId(a.id)}>Apply</Button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Stock Adjustment" size="lg"
        footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSave}>Apply Adjustment</Button></>}
      >
        <div className="space-y-4">
          <Select label="Product" required value={form.productId}
            onChange={(e) => setForm({ ...form, productId: e.target.value, location: '' })}
            options={products.map((p) => ({ value: p.id, label: `${p.name} (${p.totalStock} ${p.unit})` }))} error={errors.productId} />
          <Select label="Location" value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            options={selectedProduct?.locations.map((l) => l.name) || []} />
          <Input label="Current System Qty" value={systemQty} readOnly disabled className="opacity-60" />
          <Input label="Physically Counted Qty" required type="number" value={form.countedQty}
            onChange={(e) => setForm({ ...form, countedQty: e.target.value })} error={errors.countedQty} />
          {diff !== null && (
            <div className={`p-3 rounded-lg ${diff >= 0 ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
              <p className={`text-sm font-heading font-bold ${diff >= 0 ? 'text-success' : 'text-danger'}`}>
                Difference: {diff >= 0 ? '+' : ''}{diff}
              </p>
              <p className="text-xs text-text-muted mt-1">
                Stock will {diff >= 0 ? 'increase' : 'decrease'} by {Math.abs(diff)}
              </p>
            </div>
          )}
          <Select label="Reason" required value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            options={['Damaged Goods', 'Counting Error', 'Theft', 'Expiry', 'Other']} error={errors.reason} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-primary">Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2}
              className="w-full rounded-lg border border-brand-border bg-brand-surface2 text-text-primary text-sm p-3 focus:outline-none focus:border-accent" />
          </div>
        </div>
      </Modal>

      <ConfirmDialog isOpen={!!confirmId} title="Apply Adjustment" message="Apply this stock adjustment? This cannot be undone."
        confirmText="Apply" onConfirm={handleApply} onCancel={() => setConfirmId(null)} variant="warning" />
    </div>
  );
}
