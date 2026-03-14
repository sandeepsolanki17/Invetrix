import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import useToastStore from '../../store/useToastStore';
import { useEffect, useState } from 'react';

const typeConfig = {
  success: { icon: CheckCircle, color: 'border-emerald-500', iconColor: 'text-emerald-400', barColor: 'bg-emerald-500' },
  error: { icon: AlertCircle, color: 'border-red-500', iconColor: 'text-red-400', barColor: 'bg-red-500' },
  info: { icon: Info, color: 'border-blue-500', iconColor: 'text-blue-400', barColor: 'bg-blue-500' },
  warning: { icon: AlertTriangle, color: 'border-amber-500', iconColor: 'text-amber-400', barColor: 'bg-amber-500' },
};

function ToastItem({ toast, onRemove }) {
  const config = typeConfig[toast.type] || typeConfig.info;
  const Icon = config.icon;
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const start = Date.now();
    const duration = 3000;
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining <= 0) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 100, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.95 }}
      transition={{ duration: 0.25 }}
      className={`
        relative overflow-hidden
        w-80 bg-brand-card border border-brand-border rounded-xl shadow-2xl
        border-l-4 ${config.color}
      `}
    >
      <div className="flex items-start gap-3 p-4">
        <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${config.iconColor}`} />
        <p className="text-sm text-text-primary flex-1">{toast.message}</p>
        <button
          onClick={() => onRemove(toast.id)}
          aria-label="Dismiss notification"
          className="shrink-0 p-0.5 text-text-subtle hover:text-text-primary transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="h-0.5 bg-brand-surface2">
        <div
          className={`h-full ${config.barColor} transition-all duration-100 ease-linear`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </motion.div>
  );
}

export default function Toast() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="fixed top-4 right-4 z-[60] flex flex-col gap-3">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </AnimatePresence>
    </div>
  );
}
