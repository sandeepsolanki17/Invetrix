import { useState } from 'react';
import { Camera } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import useAuthStore from '../../store/useAuthStore';
import useToastStore from '../../store/useToastStore';
import { passwordStrength } from '../../utils/validators';

export default function Profile() {
  const { user, updateProfile } = useAuthStore();
  const addToast = useToastStore((s) => s.addToast);

  const [form, setForm] = useState({
    name: user?.name || 'Rajesh Patel',
    email: user?.email || 'rajesh@inventrix.com',
    phone: user?.phone || '+91 98765 43210',
    department: user?.department || 'Operations',
  });

  const [pwdForm, setPwdForm] = useState({ current: '', newPwd: '', confirm: '' });
  const [pwdErrors, setPwdErrors] = useState({});
  const [avatar, setAvatar] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  const strength = passwordStrength(pwdForm.newPwd);
  const initials = form.name.split(' ').map((n) => n[0]).join('').toUpperCase();

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setAvatar(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = () => {
    setSaving(true);
    setTimeout(() => {
      updateProfile(form);
      setSaving(false);
      addToast('Profile updated!', 'success');
    }, 1000);
  };

  const handleSavePassword = () => {
    const e = {};
    if (!pwdForm.current) e.current = 'Required';
    if (!pwdForm.newPwd) e.newPwd = 'Required';
    if (pwdForm.newPwd === pwdForm.current) e.newPwd = 'New password must be different';
    if (pwdForm.newPwd !== pwdForm.confirm) e.confirm = 'Passwords do not match';
    if (Object.keys(e).length) { setPwdErrors(e); return; }
    setSavingPwd(true);
    setTimeout(() => {
      setSavingPwd(false);
      setPwdForm({ current: '', newPwd: '', confirm: '' });
      addToast('Password updated successfully!', 'success');
    }, 1000);
  };

  return (
    <div className="max-w-[640px] mx-auto space-y-6">
      <h1 className="text-2xl font-bold font-heading text-text-primary">Profile</h1>

      {/* Avatar card */}
      <Card className="flex flex-col items-center text-center">
        <div className="relative group">
          <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center overflow-hidden">
            {avatar ? (
              <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-bold font-heading text-gray-900">{initials}</span>
            )}
          </div>
          <label className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
            <Camera className="w-5 h-5 text-white" />
            <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
          </label>
        </div>
        <h2 className="text-xl font-bold font-heading text-text-primary mt-4">{form.name}</h2>
        <Badge status="ready" label={user?.role || 'Inventory Manager'} />
        <p className="text-xs text-text-muted mt-2">Member since {user?.joinedDate || 'Jun 2024'}</p>
      </Card>

      {/* Edit profile */}
      <Card>
        <h3 className="text-lg font-bold font-heading text-text-primary mb-4">Personal Information</h3>
        <div className="space-y-4">
          <Input label="Full Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          <Input label="Role" value={user?.role || 'Inventory Manager'} readOnly disabled className="opacity-60" />
          <div className="flex justify-end">
            <Button onClick={handleSaveProfile} loading={saving}>Save Changes</Button>
          </div>
        </div>
      </Card>

      {/* Change password */}
      <Card>
        <h3 className="text-lg font-bold font-heading text-text-primary mb-4">Change Password</h3>
        <div className="space-y-4">
          <Input label="Current Password" type="password" value={pwdForm.current} onChange={(e) => { setPwdForm({ ...pwdForm, current: e.target.value }); setPwdErrors({}); }} error={pwdErrors.current} />
          <div className="flex flex-col gap-1.5">
            <Input label="New Password" type="password" value={pwdForm.newPwd} onChange={(e) => { setPwdForm({ ...pwdForm, newPwd: e.target.value }); setPwdErrors({}); }} error={pwdErrors.newPwd} />
            {pwdForm.newPwd && (
              <div className="space-y-1">
                <div className="h-1.5 bg-brand-surface2 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${strength.score * 25}%`, backgroundColor: strength.color }} />
                </div>
                <p className="text-xs font-medium" style={{ color: strength.color }}>{strength.label}</p>
              </div>
            )}
          </div>
          <Input label="Confirm New Password" type="password" value={pwdForm.confirm} onChange={(e) => { setPwdForm({ ...pwdForm, confirm: e.target.value }); setPwdErrors({}); }} error={pwdErrors.confirm} />
          <div className="flex justify-end">
            <Button onClick={handleSavePassword} loading={savingPwd}>Update Password</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
