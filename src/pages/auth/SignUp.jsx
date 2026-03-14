import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import useToastStore from '../../store/useToastStore';
import { isValidEmail, isRequired, passwordStrength } from '../../utils/validators';

const images = [
  '/signup-bg-1.png',
  '/signup-bg-2.png',
  '/signup-bg-3.png',
  '/signup-bg-4.png',
  '/signup-bg-5.png'
];

export default function SignUp() {
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);
  
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: '', terms: false });
  const [errors, setErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [currentImg, setCurrentImg] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImg((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const strength = passwordStrength(form.password);

  const validate = () => {
    const e = {};
    if (!isRequired(form.name)) e.name = 'Full name is required';
    if (!isRequired(form.email)) e.email = 'Email is required';
    else if (!isValidEmail(form.email)) e.email = 'Enter a valid email';
    if (!isRequired(form.password)) e.password = 'Password is required';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!form.role) e.role = 'Select a role';
    if (!form.terms) e.terms = 'You must agree to terms';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    addToast('Account created! Redirecting...', 'success');
    setTimeout(() => navigate('/login'), 1500);
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  return (
    <div className="min-h-screen flex bg-brand-surface">
      {/* Left side: Animated Realistic Image Showcase */}
      <div className="hidden lg:flex flex-col flex-1 relative overflow-hidden bg-black">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentImg}
            src={images[currentImg]}
            alt="Inventory Logistics"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.8, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>
        
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent" />
        
        <div className="relative z-10 p-12 mt-auto text-white">
          <h2 className="text-4xl font-bold font-heading mb-4 leading-tight">Master your supply chain.</h2>
          <p className="text-xl text-gray-200 mb-8 max-w-lg">
            Join thousands of businesses streamlining their operations with the ultimate inventory management system.
          </p>
          
          <div className="flex gap-4 items-center">
            {images.map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${currentImg === i ? 'w-8 bg-white' : 'w-4 bg-white/40'}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Right side: Signup Form */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24 py-12 bg-white overflow-y-auto">
        <div className="w-full max-w-md mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="mb-10 text-center lg:text-left flex flex-col items-center lg:items-start">
              <img src="/logo.png" alt="INVENTRIX" className="w-20 h-20 object-contain mb-4" />
              <h1 className="text-3xl font-bold font-heading text-text-primary mb-2">Create your account</h1>
              <p className="text-text-muted">Start managing your inventory with INVENTRIX</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <Field label="Full Name" value={form.name} onChange={(v) => handleChange('name', v)} error={errors.name} required />
              <Field label="Email" type="email" value={form.email} onChange={(v) => handleChange('email', v)} error={errors.email} required />

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-primary">Password <span className="text-danger">*</span></label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    placeholder="Create a password"
                    className={`w-full h-11 rounded-lg border bg-brand-surface2 text-text-primary text-sm px-4 pr-12 placeholder:text-text-subtle focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all ${errors.password ? 'border-danger' : 'border-brand-border'}`}
                  />
                  <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-subtle hover:text-text-primary">
                    {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {form.password && (
                  <div className="space-y-1 mt-1">
                    <div className="h-1.5 bg-brand-surface2 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-300" style={{ width: `${strength.score * 25}%`, backgroundColor: strength.color }} />
                    </div>
                    <p className="text-[11px] font-medium" style={{ color: strength.color }}>{strength.label}</p>
                  </div>
                )}
                {errors.password && <p className="text-xs text-danger">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-primary">Confirm Password <span className="text-danger">*</span></label>
                <div className="relative">
                  <input
                    type={showConfirmPwd ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(e) => handleChange('confirmPassword', e.target.value)}
                    placeholder="Confirm your password"
                    className={`w-full h-11 rounded-lg border bg-brand-surface2 text-text-primary text-sm px-4 pr-12 placeholder:text-text-subtle focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all ${errors.confirmPassword ? 'border-danger' : 'border-brand-border'}`}
                  />
                  <button type="button" onClick={() => setShowConfirmPwd(!showConfirmPwd)} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-subtle hover:text-text-primary">
                    {showConfirmPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-xs text-danger">{errors.confirmPassword}</p>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-primary">Role <span className="text-danger">*</span></label>
                <select value={form.role} onChange={(e) => handleChange('role', e.target.value)}
                  className={`w-full h-11 rounded-lg border bg-brand-surface2 text-text-primary text-sm px-4 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all ${errors.role ? 'border-danger' : 'border-brand-border'}`}>
                  <option value="">Select your role</option>
                  <option value="Inventory Manager">Inventory Manager</option>
                  <option value="Warehouse Staff">Warehouse Staff</option>
                  <option value="Admin">Administrator</option>
                </select>
                {errors.role && <p className="text-xs text-danger">{errors.role}</p>}
              </div>

              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center mt-0.5">
                    <input type="checkbox" checked={form.terms} onChange={(e) => handleChange('terms', e.target.checked)} className="peer sr-only" />
                    <div className="w-5 h-5 border-2 rounded border-brand-border bg-white peer-checked:bg-accent peer-checked:border-accent transition-all" />
                    <CheckCircle2 className="absolute text-white w-4 h-4 opacity-0 peer-checked:opacity-100 transition-opacity" />
                  </div>
                  <span className="text-sm text-text-muted leading-tight group-hover:text-text-primary transition-colors">
                    I agree to the <span className="text-accent hover:underline">Terms & Conditions</span> and <span className="text-accent hover:underline">Privacy Policy</span>
                  </span>
                </label>
                {errors.terms && <p className="text-xs text-danger mt-1">{errors.terms}</p>}
              </div>

              <motion.button type="submit" whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }} className="w-full h-12 mt-4 bg-accent hover:bg-accent-hover text-white font-bold rounded-lg shadow-md shadow-accent/20 transition-all flex items-center justify-center gap-2">
                Create Account
              </motion.button>
            </form>

            <p className="text-center text-sm text-text-muted mt-8">
              Already have an account? <Link to="/login" className="text-accent font-semibold hover:underline">Sign In</Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, type = 'text', value, onChange, error, required }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-text-primary">{label} {required && <span className="text-danger">*</span>}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={label}
        className={`w-full h-11 rounded-lg border bg-brand-surface2 text-text-primary text-sm px-4 placeholder:text-text-subtle focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all ${error ? 'border-danger' : 'border-brand-border'}`} />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
