import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import Stepper from '../../components/ui/Stepper';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import useInventoryStore from '../../store/useInventoryStore';
import useToastStore from '../../store/useToastStore';
import { formatDate } from '../../utils/formatters';

const steps = ['Draft', 'Picking', 'Packing', 'Done'];
const statusToStep = { Draft: 0, Picking: 1, Packing: 2, Done: 3, Canceled: -1 };

export default function DeliveryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { deliveries, updateDeliveryStatus, validateDelivery } = useInventoryStore();
  const addToast = useToastStore((s) => s.addToast);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const delivery = deliveries.find((d) => d.id === id);
  if (!delivery) return <div className="text-text-muted p-8">Delivery not found</div>;

  const currentStep = statusToStep[delivery.status] ?? 0;

  const handlePicking = () => { updateDeliveryStatus(id, 'Picking'); addToast('Picking started', 'info'); };
  const handlePacking = () => { updateDeliveryStatus(id, 'Packing'); addToast('Marked as packed', 'info'); };
  const handleValidate = () => { validateDelivery(id); addToast('Delivery completed. Stock reduced.', 'success'); setConfirmOpen(false); };
  const handleCancel = () => { updateDeliveryStatus(id, 'Canceled'); addToast('Delivery canceled', 'warning'); setCancelOpen(false); };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/deliveries')} className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-brand-surface2 transition-colors" aria-label="Back"><ArrowLeft className="w-5 h-5" /></button>
        <div className="flex-1">
          <p className="text-xs text-text-muted">Deliveries / {delivery.refNo}</p>
          <h1 className="text-2xl font-bold font-heading text-text-primary">{delivery.refNo}</h1>
        </div>
        <Badge status={delivery.status.toLowerCase()} />
      </div>

      {delivery.status !== 'Canceled' && <Card><Stepper steps={steps} currentStep={currentStep} /></Card>}

      <Card>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <InfoItem label="Delivery #" value={delivery.refNo} />
          <InfoItem label="Customer" value={delivery.customer} />
          <InfoItem label="Scheduled Date" value={formatDate(delivery.scheduledDate)} />
          <InfoItem label="Actual Date" value={formatDate(delivery.actualDate)} />
          <InfoItem label="Source Warehouse" value={delivery.sourceWarehouse} />
          <InfoItem label="Created By" value={delivery.createdBy} />
          {delivery.notes && <div className="col-span-2 md:col-span-4"><InfoItem label="Notes" value={delivery.notes} /></div>}
        </div>
      </Card>

      <Card>
        <h3 className="text-[11px] uppercase tracking-wider font-bold text-text-muted mb-4">Product Lines</h3>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-brand-border">
            {['Product', 'SKU', 'Qty', 'Unit'].map((h) => <th key={h} className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-3">{h}</th>)}
          </tr></thead>
          <tbody>
            {delivery.products.map((p, i) => (
              <tr key={i} className="border-b border-brand-border/50">
                <td className="py-3 px-3 font-medium text-text-primary">{p.name}</td>
                <td className="py-3 px-3 font-mono text-xs text-text-muted">{p.sku}</td>
                <td className="py-3 px-3 font-heading font-bold">{p.qty}</td>
                <td className="py-3 px-3 text-text-muted">{p.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="flex items-center gap-3 justify-end">
        {delivery.status !== 'Done' && delivery.status !== 'Canceled' && <Button variant="danger" onClick={() => setCancelOpen(true)}>Cancel Delivery</Button>}
        {delivery.status === 'Draft' && <Button onClick={handlePicking}>Start Picking</Button>}
        {delivery.status === 'Picking' && <Button onClick={handlePacking}>Mark as Packed</Button>}
        {delivery.status === 'Packing' && <Button onClick={() => setConfirmOpen(true)}>Validate Delivery</Button>}
        {delivery.status === 'Done' && <Button variant="ghost">Print Delivery Note</Button>}
      </div>

      <ConfirmDialog isOpen={confirmOpen} title="Validate Delivery" message={`Stock for ${delivery.products.length} products will be deducted from ${delivery.sourceWarehouse}. Continue?`} confirmText="Validate" onConfirm={handleValidate} onCancel={() => setConfirmOpen(false)} variant="warning" />
      <ConfirmDialog isOpen={cancelOpen} title="Cancel Delivery" message="Cancel this delivery?" confirmText="Cancel Delivery" onConfirm={handleCancel} onCancel={() => setCancelOpen(false)} />
    </div>
  );
}

function InfoItem({ label, value }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wider font-bold text-text-subtle mb-1">{label}</p>
      <p className="text-sm text-text-primary">{value || '—'}</p>
    </div>
  );
}
