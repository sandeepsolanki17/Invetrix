import Modal from './Modal';
import Button from './Button';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({
  isOpen, title, message, confirmText = 'Confirm', onConfirm, onCancel, variant = 'danger',
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={title || 'Confirm Action'}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button variant={variant === 'danger' ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmText}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
          variant === 'danger' ? 'bg-danger/15 text-danger' : 'bg-amber-500/15 text-amber-400'
        }`}>
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-text-muted text-sm leading-relaxed">{message}</p>
      </div>
    </Modal>
  );
}
