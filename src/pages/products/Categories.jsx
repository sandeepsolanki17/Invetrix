import { useState } from 'react';
import { Plus, Pencil, Trash2, Package, Factory, Truck, Wrench, ShieldCheck, Layers, Box, HardHat, Cpu, Warehouse as WarehouseIcon, Archive, Blocks } from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import useInventoryStore from '../../store/useInventoryStore';
import useToastStore from '../../store/useToastStore';
import { listItemVariants } from '../../utils/animations';

const iconOptions = [
  { key: 'Package', icon: Package, label: 'Package' },
  { key: 'Factory', icon: Factory, label: 'Factory' },
  { key: 'Truck', icon: Truck, label: 'Truck' },
  { key: 'Wrench', icon: Wrench, label: 'Wrench' },
  { key: 'ShieldCheck', icon: ShieldCheck, label: 'Safety' },
  { key: 'Layers', icon: Layers, label: 'Layers' },
  { key: 'Box', icon: Box, label: 'Box' },
  { key: 'HardHat', icon: HardHat, label: 'Hard Hat' },
  { key: 'Cpu', icon: Cpu, label: 'Electronics' },
  { key: 'WarehouseIcon', icon: WarehouseIcon, label: 'Warehouse' },
  { key: 'Archive', icon: Archive, label: 'Archive' },
  { key: 'Blocks', icon: Blocks, label: 'Blocks' },
];

const iconColors = [
  'text-sky-500 bg-sky-50',
  'text-emerald-500 bg-emerald-50',
  'text-amber-500 bg-amber-50',
  'text-rose-500 bg-rose-50',
  'text-violet-500 bg-violet-50',
  'text-teal-500 bg-teal-50',
];

function getCategoryIcon(name, idx) {
  const map = {
    'Raw Materials': 'Factory',
    'Finished Goods': 'Package',
    'Packaging': 'Box',
    'Safety Equipment': 'ShieldCheck',
    'Office Supplies': 'Layers',
  };
  const key = map[name] || iconOptions[idx % iconOptions.length].key;
  const opt = iconOptions.find((o) => o.key === key) || iconOptions[0];
  return opt;
}

export default function Categories() {
  const { categories, addCategory, updateCategory, deleteCategory } = useInventoryStore();
  const addToast = useToastStore((s) => s.addToast);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ name: '', iconKey: 'Package', description: '' });
  const [errors, setErrors] = useState({});

  const openAdd = () => { setEditItem(null); setForm({ name: '', iconKey: 'Package', description: '' }); setErrors({}); setModalOpen(true); };
  const openEdit = (c) => { setEditItem(c); setForm({ name: c.name, iconKey: c.iconKey || 'Package', description: c.description }); setErrors({}); setModalOpen(true); };

  const handleSave = () => {
    if (!form.name) { setErrors({ name: 'Required' }); return; }
    if (editItem) { updateCategory(editItem.id, form); addToast('Category updated', 'success'); }
    else { addCategory(form); addToast('Category added', 'success'); }
    setModalOpen(false);
  };

  const handleDelete = () => { deleteCategory(deleteId); addToast('Category deleted', 'success'); setDeleteId(null); };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-heading text-text-primary">Categories</h1>
        <Button icon={Plus} onClick={openAdd}>Add Category</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat, i) => {
          const iconOpt = getCategoryIcon(cat.name, i);
          const IconComp = iconOpt.icon;
          const colorClass = iconColors[i % iconColors.length];
          return (
            <motion.div key={cat.id} custom={i} variants={listItemVariants} initial="hidden" animate="visible">
              <Card hover className="relative group">
                <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(cat)} className="p-1.5 rounded-lg text-text-subtle hover:text-text-primary hover:bg-brand-surface2 transition-colors" aria-label="Edit"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setDeleteId(cat.id)} className="p-1.5 rounded-lg text-text-subtle hover:text-danger hover:bg-danger/10 transition-colors" aria-label="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${colorClass}`}>
                  <IconComp className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold font-heading text-text-primary mt-3">{cat.name}</h3>
                <p className="text-[13px] text-text-muted mt-1">{cat.description}</p>
                <span className="inline-block mt-3 text-xs font-medium bg-brand-surface2 text-text-muted px-2.5 py-1 rounded-full">
                  {cat.productCount} Products
                </span>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Category' : 'Add Category'} size="md"
        footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSave}>Save</Button></>}
      >
        <div className="space-y-4">
          <Input label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
          <div>
            <label className="text-sm font-medium text-text-primary mb-2 block">Icon</label>
            <div className="grid grid-cols-6 gap-2">
              {iconOptions.map((opt) => {
                const Ic = opt.icon;
                return (
                  <button key={opt.key} onClick={() => setForm({ ...form, iconKey: opt.key })}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${form.iconKey === opt.key ? 'bg-accent/15 ring-2 ring-accent text-accent' : 'bg-brand-surface2 text-text-muted hover:bg-brand-border'}`}>
                    <Ic className="w-5 h-5" />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-primary">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
              className="w-full rounded-lg border border-brand-border bg-brand-surface2 text-text-primary text-sm p-3 focus:outline-none focus:border-accent" />
          </div>
        </div>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} title="Delete Category" message="This will not delete products in this category. Continue?"
        confirmText="Delete" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
