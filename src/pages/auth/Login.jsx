import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';
import { isValidEmail, isRequired } from '../../utils/validators';

const images = [
  '/login-bg-1.png',
  '/signup-bg-2.png',
  '/signup-bg-4.png',
  '/signup-bg-3.png',
  '/signup-bg-1.png'
];

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [form, setForm] = useState({ email: '', password: '', role: 'Warehouse Staff' });
  const [errors, setErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(false);
  const [currentImg, setCurrentImg] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImg((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const validate = () => {
    const e = {};
    if (!isRequired(form.email)) e.email = 'Email is required';
    else if (!isValidEmail(form.email)) e.email = 'Enter a valid email';
    if (!isRequired(form.password)) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    login(form.email, form.role);
    navigate('/dashboard');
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
          <h2 className="text-4xl font-bold font-heading mb-4 leading-tight">Welcome to the future of logistics.</h2>
          <p className="text-xl text-gray-200 mb-8 max-w-lg">
            Real-time tracking, smart reordering, and powerful analytics. Every stock move, mastered.
          </p>
          
          <div className="flex gap-4 items-center">
            {images.map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${currentImg === i ? 'w-8 bg-white' : 'w-4 bg-white/40'}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Right side: Login Form */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24 py-12 bg-white overflow-y-auto">
        <div className="w-full max-w-md mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="mb-10 text-center lg:text-left flex flex-col items-center lg:items-start">
              <img src="/logo.png" alt="INVENTRIX" className="w-20 h-20 object-contain mb-4" />
              <h1 className="text-3xl font-bold font-heading text-text-primary mb-2">Welcome back</h1>
              <p className="text-text-muted">Sign in to your INVENTRIX account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-primary">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-subtle" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="name@company.com"
                    className={`w-full h-12 rounded-lg border bg-brand-surface2 text-text-primary text-sm pl-12 pr-4 placeholder:text-text-subtle focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all ${errors.email ? 'border-danger' : 'border-brand-border'}`}
                  />
                </div>
                {errors.email && <p className="text-xs text-danger">{errors.email}</p>}
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-primary">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-subtle" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    placeholder="Enter your password"
                    className={`w-full h-12 rounded-lg border bg-brand-surface2 text-text-primary text-sm pl-12 pr-12 placeholder:text-text-subtle focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all ${errors.password ? 'border-danger' : 'border-brand-border'}`}
                  />
                  <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-subtle hover:text-text-primary" aria-label="Toggle password visibility">
                    {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-danger">{errors.password}</p>}
              </div>

              {/* Role Selection (For Testing RBAC) */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-primary">Role <span className="text-text-muted font-normal">(for demo)</span></label>
                <select value={form.role} onChange={(e) => handleChange('role', e.target.value)}
                  className="w-full h-12 rounded-lg border bg-brand-surface2 text-text-primary text-sm px-4 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all border-brand-border">
                  <option value="Warehouse Staff">Warehouse Staff</option>
                  <option value="Inventory Manager">Inventory Manager</option>
                </select>
              </div>

              {/* Remember + Forgot */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative flex items-center justify-center">
                    <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="peer sr-only" />
                    <div className="w-4 h-4 border-2 rounded border-brand-border bg-white peer-checked:bg-accent peer-checked:border-accent transition-all" />
                    <svg className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <span className="text-sm text-text-muted leading-tight group-hover:text-text-primary transition-colors">Remember me</span>
                </label>
                <Link to="/forgot-password" className="text-sm font-medium text-accent hover:underline">Forgot password?</Link>
              </div>

              {/* Submit */}
              <motion.button
                type="submit"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="w-full h-12 mt-4 bg-accent hover:bg-accent-hover text-white font-bold rounded-lg shadow-md shadow-accent/20 transition-all flex items-center justify-center gap-2"
              >
                Sign In
              </motion.button>

              {/* Divider */}
              <div className="flex items-center gap-4 py-2">
                <div className="flex-1 h-px bg-brand-border" />
                <span className="text-xs font-medium text-text-subtle uppercase tracking-wider">or</span>
                <div className="flex-1 h-px bg-brand-border" />
              </div>

              {/* Sign Up link */}
              <p className="text-center text-sm text-text-muted">
                Don&apos;t have an account?{' '}
                <Link to="/signup" className="text-accent font-semibold hover:underline">Sign Up</Link>
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
