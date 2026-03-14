import { motion } from 'framer-motion';

export default function Card({ className = '', hover = false, onClick, children }) {
  const Wrapper = hover ? motion.div : 'div';
  const motionProps = hover
    ? { whileHover: { y: -2, boxShadow: '0 8px 25px rgba(0,0,0,0.15)' }, transition: { duration: 0.2 } }
    : {};

  return (
    <Wrapper
      {...motionProps}
      onClick={onClick}
      className={`
        bg-brand-card border border-brand-border rounded-card p-5
        dark:bg-brand-card dark:border-brand-border
        ${hover ? 'cursor-pointer' : ''}
        ${className}
      `}
      style={{ borderRadius: '12px' }}
    >
      {children}
    </Wrapper>
  );
}
