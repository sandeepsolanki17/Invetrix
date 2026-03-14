import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import AuthLayout from './AuthLayout';
import useToastStore from '../../store/useToastStore';
import { isValidEmail, isRequired, passwordStrength } from '../../utils/validators';

export default function SignUp() {
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: '', terms: false });
  const [errors, setErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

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
    <AuthLayout>
      <motion.form onSubmit={handleSubmit} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-5">
        <div>
          <h2 className="text-[28px] font-bold font-heading text-text-primary">Create your account</h2>
          <p className="text-text-muted mt-1">Start managing your inventory with Invetrix</p>
        </div>

        <Field label="Full Name" value={form.name} onChange={(v) => handleChange('name', v)} error={errors.name} required />
        <Field label="Email" type="email" value={form.email} onChange={(v) => handleChange('email', v)} error={errors.email} required />

        {/* Password with eye toggle */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text-primary">Password <span className="text-danger">*</span></label>
          <div className="relative">
            <input
              type={showPwd ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              placeholder="Create a password"
              className={`w-full h-10 rounded-lg border bg-brand-surface2 text-text-primary text-sm px-4 pr-12 placeholder:text-text-subtle focus:outline-none focus:border-accent transition-all ${errors.password ? 'border-danger' : 'border-brand-border'}`}
            />
            <button
              type="button"
              onClick={() => setShowPwd(!showPwd)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-subtle hover:text-text-primary"
              aria-label="Toggle password visibility"
            >
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {form.password && (
            <div className="space-y-1">
              <div className="h-1.5 bg-brand-surface2 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-300" style={{ width: `${strength.score * 25}%`, backgroundColor: strength.color }} />
              </div>
              <p className="text-xs font-medium" style={{ color: strength.color }}>{strength.label}</p>
            </div>
          )}
          {errors.password && <p className="text-xs text-danger">{errors.password}</p>}
        </div>

        {/* Confirm Password with eye toggle */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text-primary">Confirm Password <span className="text-danger">*</span></label>
          <div className="relative">
            <input
              type={showConfirmPwd ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e.target.value)}
              placeholder="Confirm your password"
              className={`w-full h-10 rounded-lg border bg-brand-surface2 text-text-primary text-sm px-4 pr-12 placeholder:text-text-subtle focus:outline-none focus:border-accent transition-all ${errors.confirmPassword ? 'border-danger' : 'border-brand-border'}`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPwd(!showConfirmPwd)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-subtle hover:text-text-primary"
              aria-label="Toggle confirm password visibility"
            >
              {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && <p className="text-xs text-danger">{errors.confirmPassword}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text-primary">Role <span className="text-danger">*</span></label>
          <select value={form.role} onChange={(e) => handleChange('role', e.target.value)}
            className={`w-full h-10 rounded-lg border bg-brand-surface2 text-text-primary text-sm px-4 focus:outline-none focus:border-accent transition-all ${errors.role ? 'border-danger' : 'border-brand-border'}`}>
            <option value="">Select your role</option>
            <option value="Inventory Manager">Inventory Manager</option>
            <option value="Warehouse Staff">Warehouse Staff</option>
          </select>
          {errors.role && <p className="text-xs text-danger">{errors.role}</p>}
        </div>

        <label className="flex items-start gap-2 cursor-pointer">
          <input type="checkbox" checked={form.terms} onChange={(e) => handleChange('terms', e.target.checked)} className="mt-1 w-4 h-4 rounded accent-accent" />
          <span className="text-sm text-text-muted">I agree to the <span className="text-accent">Terms & Conditions</span></span>
        </label>
        {errors.terms && <p className="text-xs text-danger">{errors.terms}</p>}

        <motion.button type="submit" whileTap={{ scale: 0.97 }} className="w-full h-11 bg-accent hover:bg-accent-hover text-white font-bold rounded-lg transition-colors">
          Create Account
        </motion.button>

        <p className="text-center text-sm text-text-muted">
          Already have an account? <Link to="/login" className="text-accent font-semibold hover:underline">Sign In</Link>
        </p>
      </motion.form>
    </AuthLayout>
  );
}

function Field({ label, type = 'text', value, onChange, error, required }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-text-primary">{label} {required && <span className="text-danger">*</span>}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={label}
        className={`w-full h-10 rounded-lg border bg-brand-surface2 text-text-primary text-sm px-4 placeholder:text-text-subtle focus:outline-none focus:border-accent transition-all ${error ? 'border-danger' : 'border-brand-border'}`} />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
