import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import Stepper from '../../components/ui/Stepper';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import useInventoryStore from '../../store/useInventoryStore';
import useToastStore from '../../store/useToastStore';
import { formatDate } from '../../utils/formatters';

const steps = ['Draft', 'Ready', 'In Transit', 'Done'];
const statusToStep = { Draft: 0, Ready: 1, 'In Transit': 2, Done: 3 };

export default function TransferDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { transfers, updateTransferStatus, validateTransfer } = useInventoryStore();
  const addToast = useToastStore((s) => s.addToast);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const transfer = transfers.find((t) => t.id === id);
  if (!transfer) return <div className="text-text-muted p-8">Transfer not found</div>;

  const currentStep = statusToStep[transfer.status] ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/transfers')} className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-brand-surface2 transition-colors" aria-label="Back"><ArrowLeft className="w-5 h-5" /></button>
        <div className="flex-1">
          <p className="text-xs text-text-muted">Transfers / {transfer.refNo}</p>
          <h1 className="text-2xl font-bold font-heading text-text-primary">{transfer.refNo}</h1>
        </div>
        <Badge status={transfer.status.toLowerCase().replace(' ', '-')} />
      </div>

      <Card><Stepper steps={steps} currentStep={currentStep} /></Card>

      <Card>
        <div className="flex items-center justify-center gap-6 py-4">
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-wider font-bold text-text-subtle mb-1">From</p>
            <p className="text-lg font-bold font-heading text-text-primary">{transfer.fromWarehouse}</p>
          </div>
          <ArrowRight className="w-6 h-6 text-accent" />
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-wider font-bold text-text-subtle mb-1">To</p>
            <p className="text-lg font-bold font-heading text-text-primary">{transfer.toWarehouse}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-4 pt-4 border-t border-brand-border">
          <Info label="Scheduled Date" value={formatDate(transfer.scheduledDate)} />
          <Info label="Created By" value={transfer.createdBy} />
          {transfer.notes && <Info label="Notes" value={transfer.notes} />}
        </div>
      </Card>

      <Card>
        <h3 className="text-[11px] uppercase tracking-wider font-bold text-text-muted mb-4">Products</h3>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-brand-border">
            {['Product', 'Qty', 'Unit'].map((h) => <th key={h} className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-3">{h}</th>)}
          </tr></thead>
          <tbody>
            {transfer.products.map((p, i) => (
              <tr key={i} className="border-b border-brand-border/50">
                <td className="py-3 px-3 font-medium text-text-primary">{p.name}</td>
                <td className="py-3 px-3 font-heading font-bold">{p.qty}</td>
                <td className="py-3 px-3 text-text-muted">{p.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="flex items-center gap-3 justify-end">
        {transfer.status === 'Draft' && <Button onClick={() => { updateTransferStatus(id, 'Ready'); addToast('Transfer marked as ready', 'info'); }}>Mark as Ready</Button>}
        {transfer.status === 'Ready' && <Button onClick={() => { updateTransferStatus(id, 'In Transit'); addToast('Transfer started', 'info'); }}>Start Transfer</Button>}
        {transfer.status === 'In Transit' && <Button onClick={() => setConfirmOpen(true)}>Confirm Arrival</Button>}
        {transfer.status === 'Done' && <p className="text-sm text-text-muted italic">Transfer completed</p>}
      </div>

      <ConfirmDialog isOpen={confirmOpen} title="Confirm Arrival" message="Confirm the transfer has arrived? Location data will be updated." confirmText="Confirm"
        onConfirm={() => { validateTransfer(id); addToast('Transfer complete. Location data updated.', 'success'); setConfirmOpen(false); }} onCancel={() => setConfirmOpen(false)} variant="warning" />
    </div>
  );
}

function Info({ label, value }) {
  return <div><p className="text-[11px] uppercase tracking-wider font-bold text-text-subtle mb-1">{label}</p><p className="text-sm text-text-primary">{value || '—'}</p></div>;
}
