import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import AuthLayout from './AuthLayout';
import useAuthStore from '../../store/useAuthStore';
import { isValidEmail, isRequired } from '../../utils/validators';

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(false);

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
    login(form.email);
    navigate('/dashboard');
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  return (
    <AuthLayout>
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div>
          <h2 className="text-[28px] font-bold font-heading text-text-primary">Welcome back</h2>
          <p className="text-text-muted mt-1">Sign in to your Invetrix account</p>
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text-primary">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle" />
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="name@company.com"
              className={`w-full h-11 rounded-lg border bg-brand-surface2 text-text-primary text-sm pl-10 pr-4 placeholder:text-text-subtle focus:outline-none focus:border-accent focus:bg-accent/5 transition-all ${errors.email ? 'border-danger' : 'border-brand-border'}`}
            />
          </div>
          {errors.email && <p className="text-xs text-danger">{errors.email}</p>}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text-primary">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle" />
            <input
              type={showPwd ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              placeholder="Enter your password"
              className={`w-full h-11 rounded-lg border bg-brand-surface2 text-text-primary text-sm pl-10 pr-12 placeholder:text-text-subtle focus:outline-none focus:border-accent focus:bg-accent/5 transition-all ${errors.password ? 'border-danger' : 'border-brand-border'}`}
            />
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-subtle hover:text-text-primary" aria-label="Toggle password visibility">
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-danger">{errors.password}</p>}
        </div>

        {/* Remember + Forgot */}
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="w-4 h-4 rounded border-brand-border accent-accent" />
            <span className="text-sm text-text-muted">Remember me</span>
          </label>
          <Link to="/forgot-password" className="text-sm text-accent hover:underline">Forgot password?</Link>
        </div>

        {/* Submit */}
        <motion.button
          type="submit"
          whileTap={{ scale: 0.97 }}
          className="w-full h-11 bg-accent hover:bg-accent-hover text-white font-bold rounded-lg transition-colors"
        >
          Sign In
        </motion.button>

        {/* Divider */}
        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-brand-border" />
          <span className="text-xs text-text-subtle">or</span>
          <div className="flex-1 h-px bg-brand-border" />
        </div>

        {/* Sign Up link */}
        <p className="text-center text-sm text-text-muted">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="text-accent font-semibold hover:underline">Sign Up</Link>
        </p>
      </motion.form>
    </AuthLayout>
  );
}
