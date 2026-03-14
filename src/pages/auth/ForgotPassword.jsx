import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useToastStore from '../../store/useToastStore';
import { isValidEmail, passwordStrength } from '../../utils/validators';

const slideVariants = {
  enter: { x: 80, opacity: 0 },
  center: { x: 0, opacity: 1 },
  exit: { x: -80, opacity: 0 },
};

export default function ForgotPassword() {
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [countdown, setCountdown] = useState(45);
  const [errors, setErrors] = useState({});
  const otpRefs = useRef([]);

  const strength = passwordStrength(newPwd);

  // OTP countdown
  useEffect(() => {
    if (step !== 2 || countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [step, countdown]);

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const updated = [...otp];
    updated[index] = value.slice(-1);
    setOtp(updated);
    if (value && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (paste.length === 6) {
      setOtp(paste.split(''));
      otpRefs.current[5]?.focus();
    }
  };

  const handleStep1 = () => {
    if (!email || !isValidEmail(email)) { setErrors({ email: 'Enter a valid email' }); return; }
    setErrors({});
    setStep(2);
    setCountdown(45);
  };

  const handleStep2 = () => {
    if (otp.some((d) => !d)) { setErrors({ otp: 'Enter all digits' }); return; }
    setErrors({});
    setStep(3);
  };

  const handleStep3 = () => {
    const e = {};
    if (!newPwd) e.newPwd = 'Password is required';
    if (newPwd !== confirmPwd) e.confirmPwd = 'Passwords do not match';
    if (Object.keys(e).length) { setErrors(e); return; }
    addToast('Password updated successfully!', 'success');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg p-6">
      <div className="w-full max-w-[420px]">
        {/* Progress */}
        <div className="h-1 bg-brand-surface2 rounded-full mb-8 overflow-hidden">
          <div className="h-full bg-accent rounded-full transition-all duration-500" style={{ width: `${(step / 3) * 100}%` }} />
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="s1" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold font-heading text-text-primary">Reset password</h2>
                <p className="text-text-muted mt-1 text-sm">Enter your email to receive a verification code</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-primary">Email</label>
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors({}); }} placeholder="name@company.com"
                  className={`w-full h-10 rounded-lg border bg-brand-surface2 text-text-primary text-sm px-4 placeholder:text-text-subtle focus:outline-none focus:border-accent transition-all ${errors.email ? 'border-danger' : 'border-brand-border'}`} />
                {errors.email && <p className="text-xs text-danger">{errors.email}</p>}
              </div>
              <motion.button whileTap={{ scale: 0.97 }} onClick={handleStep1} className="w-full h-11 bg-accent hover:bg-accent-hover text-gray-900 font-bold rounded-lg">Send OTP</motion.button>
              <Link to="/login" className="block text-center text-sm text-accent hover:underline">Back to login</Link>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="s2" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold font-heading text-text-primary">Check your email</h2>
                <p className="text-text-muted mt-1 text-sm">We sent a 6-digit code to <span className="text-text-primary font-medium">{email}</span></p>
              </div>
              <div className="flex gap-3 justify-center" onPaste={handleOtpPaste}>
                {otp.map((digit, i) => (
                  <input key={i} ref={(el) => (otpRefs.current[i] = el)} type="text" inputMode="numeric" maxLength={1} value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    className="w-12 h-14 text-center text-xl font-bold font-heading rounded-lg border border-brand-border bg-brand-surface2 text-text-primary focus:outline-none focus:border-accent transition-all" />
                ))}
              </div>
              {errors.otp && <p className="text-xs text-danger text-center">{errors.otp}</p>}
              <p className="text-sm text-text-muted text-center">
                {countdown > 0
                  ? `Resend in 0:${String(countdown).padStart(2, '0')}`
                  : <button onClick={() => setCountdown(45)} className="text-accent hover:underline">Resend OTP</button>}
              </p>
              <motion.button whileTap={{ scale: 0.97 }} onClick={handleStep2} className="w-full h-11 bg-accent hover:bg-accent-hover text-gray-900 font-bold rounded-lg">Verify Code</motion.button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="s3" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold font-heading text-text-primary">Set new password</h2>
                <p className="text-text-muted mt-1 text-sm">Choose a strong password for your account</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-primary">New Password</label>
                <input type="password" value={newPwd} onChange={(e) => { setNewPwd(e.target.value); setErrors({}); }} placeholder="New password"
                  className={`w-full h-10 rounded-lg border bg-brand-surface2 text-text-primary text-sm px-4 focus:outline-none focus:border-accent transition-all ${errors.newPwd ? 'border-danger' : 'border-brand-border'}`} />
                {newPwd && (
                  <div className="space-y-1">
                    <div className="h-1.5 bg-brand-surface2 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${strength.score * 25}%`, backgroundColor: strength.color }} />
                    </div>
                    <p className="text-xs font-medium" style={{ color: strength.color }}>{strength.label}</p>
                  </div>
                )}
                {errors.newPwd && <p className="text-xs text-danger">{errors.newPwd}</p>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-primary">Confirm Password</label>
                <input type="password" value={confirmPwd} onChange={(e) => { setConfirmPwd(e.target.value); setErrors({}); }} placeholder="Confirm password"
                  className={`w-full h-10 rounded-lg border bg-brand-surface2 text-text-primary text-sm px-4 focus:outline-none focus:border-accent transition-all ${errors.confirmPwd ? 'border-danger' : 'border-brand-border'}`} />
                {errors.confirmPwd && <p className="text-xs text-danger">{errors.confirmPwd}</p>}
              </div>
              <motion.button whileTap={{ scale: 0.97 }} onClick={handleStep3} className="w-full h-11 bg-accent hover:bg-accent-hover text-gray-900 font-bold rounded-lg">Update Password</motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
