import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import Stepper from '../../components/ui/Stepper';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import useInventoryStore from '../../store/useInventoryStore';
import useToastStore from '../../store/useToastStore';
import useAuthStore from '../../store/useAuthStore';
import { formatDate } from '../../utils/formatters';
import { useState } from 'react';

const steps = ['Draft', 'Confirmed', 'Receiving', 'Done'];
const statusToStep = { Draft: 0, Waiting: 1, Ready: 2, Done: 3, Canceled: -1 };

export default function ReceiptDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { receipts, updateReceiptStatus, validateReceipt } = useInventoryStore();
  const addToast = useToastStore((s) => s.addToast);
  const user = useAuthStore((s) => s.user);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const receipt = receipts.find((r) => r.id === id);
  if (!receipt) return <div className="text-text-muted p-8">Receipt not found</div>;

  const currentStep = statusToStep[receipt.status] ?? 0;

  const handleConfirm = () => {
    updateReceiptStatus(id, 'Waiting');
    addToast('Receipt confirmed', 'success');
  };

  const handleStartReceiving = () => {
    updateReceiptStatus(id, 'Ready');
    addToast('Receiving started', 'info');
  };

  const handleValidate = () => {
    validateReceipt(id);
    addToast(
      `Stock updated (+${receipt.products.reduce((s, p) => s + (p.receivedQty || p.expectedQty), 0)} units)`,
      'success'
    );
    setConfirmOpen(false);
  };

  const handleCancel = () => {
    updateReceiptStatus(id, 'Canceled');
    addToast('Receipt canceled', 'warning');
    setCancelOpen(false);
  };

  // Use live logged-in user name, fallback to stored createdBy
  const createdByName = user?.name || receipt.createdBy;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/receipts')}
          className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-brand-surface2 transition-colors"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <p className="text-xs text-text-muted">Receipts / {receipt.refNo}</p>
          <h1 className="text-2xl font-bold font-heading text-text-primary">{receipt.refNo}</h1>
        </div>
        <Badge status={receipt.status.toLowerCase()} />
      </div>

      {receipt.status !== 'Canceled' && (
        <Card>
          <Stepper steps={steps} currentStep={currentStep} />
        </Card>
      )}

      <Card>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <InfoItem label="Receipt #" value={receipt.refNo} />
          <InfoItem label="Supplier" value={receipt.supplier} />
          <InfoItem label="Expected Date" value={formatDate(receipt.expectedDate)} />
          <InfoItem label="Actual Date" value={formatDate(receipt.actualDate)} />
          <InfoItem label="Destination" value={receipt.destinationWarehouse} />
          <InfoItem label="Created By" value={createdByName} />
          {receipt.notes && (
            <div className="col-span-2 md:col-span-4">
              <InfoItem label="Notes" value={receipt.notes} />
            </div>
          )}
        </div>
      </Card>

      <Card>
        <h3 className="text-[11px] uppercase tracking-wider font-bold text-text-muted mb-4">Product Lines</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-border">
                {['Product', 'SKU', 'Expected Qty', 'Received Qty', 'Unit', 'Difference'].map((h) => (
                  <th
                    key={h}
                    className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-3"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {receipt.products.map((p, i) => {
                const diff = (p.receivedQty || 0) - p.expectedQty;
                return (
                  <tr key={i} className="border-b border-brand-border/50">
                    <td className="py-3 px-3 font-medium text-text-primary">{p.name}</td>
                    <td className="py-3 px-3 font-mono text-xs text-text-muted">{p.sku}</td>
                    <td className="py-3 px-3 text-text-muted">{p.expectedQty}</td>
                    <td className="py-3 px-3 font-heading font-bold">{p.receivedQty || p.expectedQty}</td>
                    <td className="py-3 px-3 text-text-muted">{p.unit}</td>
                    <td
                      className={`py-3 px-3 font-heading font-bold ${diff > 0 ? 'text-success' : diff < 0 ? 'text-danger' : 'text-text-muted'
                        }`}
                    >
                      {diff > 0 ? '+' : ''}{diff}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex items-center gap-3 justify-end">
        {receipt.status === 'Draft' && (
          <>
            <Button variant="danger" onClick={() => setCancelOpen(true)}>Cancel Receipt</Button>
            <Button onClick={handleConfirm}>Confirm Receipt</Button>
          </>
        )}
        {receipt.status === 'Waiting' && (
          <Button onClick={handleStartReceiving}>Start Receiving</Button>
        )}
        {receipt.status === 'Ready' && (
          <Button onClick={() => setConfirmOpen(true)} className="bg-success hover:bg-emerald-600 text-white">
            Validate Receipt
          </Button>
        )}
        {receipt.status === 'Done' && (
          <Button variant="ghost">Print Receipt</Button>
        )}
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Validate Receipt"
        message={`Validate this receipt? Stock for ${receipt.products.length} products will be added to ${receipt.destinationWarehouse}.`}
        confirmText="Validate"
        onConfirm={handleValidate}
        onCancel={() => setConfirmOpen(false)}
        variant="warning"
      />
      <ConfirmDialog
        isOpen={cancelOpen}
        title="Cancel Receipt"
        message="Cancel this receipt? This cannot be undone."
        confirmText="Cancel Receipt"
        onConfirm={handleCancel}
        onCancel={() => setCancelOpen(false)}
      />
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