import { useState } from 'react';
import { Plus, Pencil, Trash2, Building2, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import useInventoryStore from '../../store/useInventoryStore';
import useToastStore from '../../store/useToastStore';
import { formatNumber } from '../../utils/formatters';

export default function Warehouses() {
  const { warehouses, addWarehouse, updateWarehouse, deleteWarehouse } = useInventoryStore();
  const addToast = useToastStore((s) => s.addToast);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [form, setForm] = useState({ name: '', address: '', manager: '', capacity: '', notes: '', locations: [] });
  const [errors, setErrors] = useState({});

  const openAdd = () => { setEditItem(null); setForm({ name: '', address: '', manager: '', capacity: '', notes: '', locations: [{ name: '', type: 'Rack', capacity: '' }] }); setErrors({}); setModalOpen(true); };
  const openEdit = (w) => { setEditItem(w); setForm({ ...w, capacity: String(w.capacity) }); setErrors({}); setModalOpen(true); };

  const handleSave = () => {
    const e = {};
    if (!form.name) e.name = 'Required';
    if (!form.address) e.address = 'Required';
    if (!form.manager) e.manager = 'Required';
    if (!form.capacity) e.capacity = 'Required';
    if (Object.keys(e).length) { setErrors(e); return; }
    const data = { ...form, capacity: +form.capacity, used: editItem?.used || 0, locations: form.locations.filter((l) => l.name).map((l) => ({ ...l, capacity: +l.capacity || 100, used: l.used || 0 })) };
    if (editItem) { updateWarehouse(editItem.id, data); addToast('Warehouse updated', 'success'); }
    else { addWarehouse(data); addToast('Warehouse added', 'success'); }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-heading text-text-primary">Warehouses</h1>
        <Button icon={Plus} onClick={openAdd}>Add Warehouse</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {warehouses.map((w) => {
          const pct = Math.round((w.used / w.capacity) * 100);
          const circumference = 2 * Math.PI * 36;
          const dashoffset = circumference - (pct / 100) * circumference;
          const isExpanded = expandedId === w.id;
          return (
            <Card key={w.id} hover>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-heading text-text-primary">{w.name}</h3>
                    <p className="text-xs text-text-muted">{w.address}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(w)} className="p-1.5 rounded-lg text-text-subtle hover:text-text-primary hover:bg-brand-surface2 transition-colors" aria-label="Edit"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setDeleteId(w.id)} className="p-1.5 rounded-lg text-text-subtle hover:text-danger hover:bg-danger/10 transition-colors" aria-label="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>

              <div className="flex items-center gap-6 mb-4">
                <svg width="90" height="90" className="shrink-0">
                  <circle cx="45" cy="45" r="36" fill="none" stroke="currentColor" strokeWidth="6" className="text-brand-surface2" />
                  <circle cx="45" cy="45" r="36" fill="none" stroke="currentColor" strokeWidth="6" className="text-accent" strokeDasharray={circumference} strokeDashoffset={dashoffset} strokeLinecap="round" transform="rotate(-90 45 45)" style={{ transition: 'stroke-dashoffset 1s' }} />
                  <text x="45" y="45" textAnchor="middle" dominantBaseline="middle" className="fill-text-primary text-sm font-bold font-heading">{pct}%</text>
                </svg>
                <div>
                  <p className="text-sm text-text-primary">Used: {formatNumber(w.used)} / {formatNumber(w.capacity)}</p>
                  <p className="text-xs text-text-muted mt-1">Manager: {w.manager}</p>
                  <div className="flex gap-2 mt-2">
                    <span className="text-xs bg-brand-surface2 text-text-muted px-2 py-0.5 rounded-full">{w.locations.length} Locations</span>
                  </div>
                </div>
              </div>

              <button onClick={() => setExpandedId(isExpanded ? null : w.id)}
                className="flex items-center gap-1.5 text-xs text-accent hover:underline">
                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {isExpanded ? 'Hide Locations' : 'View Locations'}
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                    <table className="w-full text-sm mt-3">
                      <thead><tr className="border-b border-brand-border">
                        {['Location', 'Type', 'Capacity', 'Used', '%'].map((h) => <th key={h} className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-2">{h}</th>)}
                      </tr></thead>
                      <tbody>
                        {w.locations.map((loc, i) => (
                          <tr key={i} className="border-b border-brand-border/50">
                            <td className="py-2 px-2 text-text-primary">{loc.name}</td>
                            <td className="py-2 px-2 text-text-muted">{loc.type}</td>
                            <td className="py-2 px-2 text-text-muted">{loc.capacity}</td>
                            <td className="py-2 px-2 text-text-muted">{loc.used}</td>
                            <td className="py-2 px-2 text-text-muted">{Math.round((loc.used / loc.capacity) * 100)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          );
        })}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Warehouse' : 'Add Warehouse'} size="lg"
        footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSave}>Save</Button></>}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
            <Input label="Address" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} error={errors.address} />
            <Input label="Manager" required value={form.manager} onChange={(e) => setForm({ ...form, manager: e.target.value })} error={errors.manager} />
            <Input label="Total Capacity" required type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} error={errors.capacity} />
          </div>
          <div>
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-text-muted mb-3">Locations</h4>
            {form.locations.map((loc, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <input value={loc.name} onChange={(e) => { const locs = [...form.locations]; locs[i] = { ...locs[i], name: e.target.value }; setForm({ ...form, locations: locs }); }} placeholder="Location name"
                  className="flex-1 h-9 rounded-lg border border-brand-border bg-brand-surface2 text-text-primary text-sm px-3 focus:outline-none focus:border-accent" />
                <select value={loc.type} onChange={(e) => { const locs = [...form.locations]; locs[i] = { ...locs[i], type: e.target.value }; setForm({ ...form, locations: locs }); }}
                  className="h-9 rounded-lg border border-brand-border bg-brand-surface2 text-text-primary text-sm px-3 focus:outline-none focus:border-accent">
                  {['Rack', 'Bulk', 'Cold Storage', 'Floor', 'Other'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <input type="number" value={loc.capacity || ''} onChange={(e) => { const locs = [...form.locations]; locs[i] = { ...locs[i], capacity: e.target.value }; setForm({ ...form, locations: locs }); }} placeholder="Cap"
                  className="w-20 h-9 rounded-lg border border-brand-border bg-brand-surface2 text-text-primary text-sm px-3 focus:outline-none focus:border-accent" />
                <button onClick={() => setForm({ ...form, locations: form.locations.filter((_, j) => j !== i) })} className="text-danger hover:bg-danger/10 rounded-lg p-2">×</button>
              </div>
            ))}
            <Button variant="ghost" size="sm" onClick={() => setForm({ ...form, locations: [...form.locations, { name: '', type: 'Rack', capacity: '' }] })}>+ Add Location</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} title="Delete Warehouse" message="Delete this warehouse?" confirmText="Delete" onConfirm={() => { deleteWarehouse(deleteId); addToast('Warehouse deleted', 'success'); setDeleteId(null); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
