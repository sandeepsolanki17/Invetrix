import { useState } from 'react';
import { Settings as SettingsIcon, Bell, Ruler, Monitor, Shield } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Card from '../../components/ui/Card';
import useToastStore from '../../store/useToastStore';

const tabs = [
  { key: 'general', label: 'General', icon: SettingsIcon },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'units', label: 'Units & Measures', icon: Ruler },
  { key: 'display', label: 'Display', icon: Monitor },
  { key: 'security', label: 'Security', icon: Shield },
];

function Toggle({ checked, onChange }) {
  return (
    <button onClick={() => onChange(!checked)} className={`toggle-switch ${checked ? 'bg-accent' : 'bg-brand-surface2 border border-brand-border'}`} aria-label="Toggle">
      <span className={`toggle-dot ${checked ? 'translate-x-5' : 'translate-x-1'}`} />
    </button>
  );
}

export default function Settings() {
  const addToast = useToastStore((s) => s.addToast);
  const [tab, setTab] = useState('general');
  const [saving, setSaving] = useState(false);

  const [general, setGeneral] = useState({ company: 'INVENTRIX Corp', currency: 'INR', timezone: 'Asia/Kolkata', dateFormat: 'DD/MM/YYYY' });
  const [notifs, setNotifs] = useState({ lowStock: true, receipts: true, deliveries: true, dailySummary: false, weeklyReport: false });
  const [units, setUnits] = useState({ weight: 'kg', volume: 'liters', length: 'meters' });
  const [security, setSecurity] = useState({ twoFactor: false, sessionTimeout: '1hr' });

  const save = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); addToast('Settings saved!', 'success'); }, 1000);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold font-heading text-text-primary">Settings</h1>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <div className="w-full md:w-[200px] shrink-0 space-y-1">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${tab === t.key ? 'bg-accent/10 text-accent border-l-[3px] border-accent' : 'text-text-muted hover:text-text-primary hover:bg-brand-surface2'}`}>
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <Card className="flex-1">
          {tab === 'general' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold font-heading text-text-primary">General</h2>
              <Input label="Company Name" value={general.company} onChange={(e) => setGeneral({ ...general, company: e.target.value })} />
              <Select label="Currency" value={general.currency} onChange={(e) => setGeneral({ ...general, currency: e.target.value })} options={[{ value: 'INR', label: 'INR (Rupee)' }, { value: 'USD', label: 'USD ($)' }, { value: 'EUR', label: 'EUR' }]} />
              <Select label="Timezone" value={general.timezone} onChange={(e) => setGeneral({ ...general, timezone: e.target.value })} options={['Asia/Kolkata', 'America/New_York', 'Europe/London', 'Asia/Tokyo']} />
              <Select label="Date Format" value={general.dateFormat} onChange={(e) => setGeneral({ ...general, dateFormat: e.target.value })} options={['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']} />
              <Button onClick={save} loading={saving}>Save Changes</Button>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold font-heading text-text-primary">Notifications</h2>
              {[
                { key: 'lowStock', label: 'Low Stock Alerts', desc: 'Get notified when products fall below minimum stock levels' },
                { key: 'receipts', label: 'Receipt Reminders', desc: 'Reminders for pending and expected receipts' },
                { key: 'deliveries', label: 'Delivery Reminders', desc: 'Reminders for upcoming deliveries' },
                { key: 'dailySummary', label: 'Daily Summary Email', desc: 'Receive a daily summary of all inventory activity' },
                { key: 'weeklyReport', label: 'Weekly Report', desc: 'Get a weekly analytics report via email' },
              ].map((n) => (
                <div key={n.key} className="flex items-center justify-between py-3 border-b border-brand-border/50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-text-primary">{n.label}</p>
                    <p className="text-xs text-text-muted mt-0.5">{n.desc}</p>
                  </div>
                  <Toggle checked={notifs[n.key]} onChange={(v) => setNotifs({ ...notifs, [n.key]: v })} />
                </div>
              ))}
              <Button onClick={save} loading={saving}>Save Changes</Button>
            </div>
          )}

          {tab === 'units' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold font-heading text-text-primary">Units & Measures</h2>
              <Select label="Default Weight Unit" value={units.weight} onChange={(e) => setUnits({ ...units, weight: e.target.value })} options={['kg', 'g', 'lbs']} />
              <Select label="Default Volume Unit" value={units.volume} onChange={(e) => setUnits({ ...units, volume: e.target.value })} options={['liters', 'ml', 'gallons']} />
              <Select label="Default Length Unit" value={units.length} onChange={(e) => setUnits({ ...units, length: e.target.value })} options={['meters', 'cm', 'feet']} />
              <Button onClick={save} loading={saving}>Save Changes</Button>
            </div>
          )}

          {tab === 'display' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold font-heading text-text-primary">Display</h2>
              <div>
                <label className="text-sm font-medium text-text-primary mb-2 block">Language</label>
                <div className="flex gap-2">
                  <span className="px-3 py-1.5 rounded-lg bg-accent/10 text-accent text-sm font-medium">English</span>
                  <span className="px-3 py-1.5 rounded-lg bg-brand-surface2 text-text-subtle text-sm">Hindi — Coming soon</span>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-text-primary mb-2 block">Items per page</label>
                <Select value="10" onChange={() => {}} options={['10', '25', '50', '100']} />
              </div>
            </div>
          )}

          {tab === 'security' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold font-heading text-text-primary">Security</h2>
              <div className="flex items-center justify-between py-3 border-b border-brand-border/50">
                <div>
                  <p className="text-sm font-medium text-text-primary">Two-Factor Authentication</p>
                  <p className="text-xs text-text-muted">Add an extra layer of security to your account</p>
                </div>
                <Toggle checked={security.twoFactor} onChange={(v) => setSecurity({ ...security, twoFactor: v })} />
              </div>
              <Select label="Session Timeout" value={security.sessionTimeout} onChange={(e) => setSecurity({ ...security, sessionTimeout: e.target.value })} options={['30min', '1hr', '2hr', '4hr']} />
              <div>
                <h4 className="text-[11px] uppercase tracking-wider font-bold text-text-muted mb-3">Active Sessions</h4>
                <div className="space-y-2">
                  {[
                    { device: 'Chrome on Windows', location: 'Mumbai, IN', current: true },
                    { device: 'Safari on iPhone', location: 'Pune, IN', current: false },
                  ].map((s, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-brand-surface2 rounded-lg">
                      <div>
                        <p className="text-sm text-text-primary">{s.device}</p>
                        <p className="text-xs text-text-muted">{s.location}</p>
                      </div>
                      {s.current && <span className="text-xs text-success font-medium">Current</span>}
                    </div>
                  ))}
                </div>
              </div>
              <Button onClick={save} loading={saving}>Save Changes</Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
