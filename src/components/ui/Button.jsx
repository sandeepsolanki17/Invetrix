import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-accent hover:bg-accent-hover text-white font-bold shadow-md shadow-accent/20',
  ghost: 'bg-transparent border border-brand-border hover:bg-brand-surface2 text-text-primary',
  danger: 'bg-danger hover:bg-red-600 text-white font-bold shadow-md shadow-danger/20',
  outline: 'bg-transparent border border-accent text-accent hover:bg-accent/10 font-semibold',
};

const sizes = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-md',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-12 px-6 text-base gap-2.5 rounded-lg',
};

export default function Button({
  variant = 'primary', size = 'md', icon: Icon, loading, disabled, onClick, children, className = '', type = 'button',
}) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center transition-all duration-150
        ${variants[variant]} ${sizes[size]}
        ${disabled || loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : Icon && <Icon className="w-4 h-4" />}
      {children}
    </motion.button>
  );
}
