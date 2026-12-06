import { useState, useEffect } from 'react';
import { Save, Globe, Mail, Phone, MapPin, AlertTriangle, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [maintenance, setMaintenance] = useState(false);
  
  const [form, setForm] = useState({
    siteName: 'Future Scholars',
    contactEmail: 'info@fscholars.online',
    contactPhone: '+250795064502',
    contactAddress: 'Kigali, Rwanda',
    facebook: '',
    twitter: '',
    instagram: 'https://instagram.com/futurescholars',
    linkedin: 'https://linkedin.com/in/robertniyonkuru',
    youtube: 'https://www.youtube.com/@FUTURESCHOLAR_S',
    github: 'https://github.com/Robniyo/',
  });

  useEffect(() => {
    // Fetch current maintenance mode
    api.get('/admin/maintenance').then(r => {
      setMaintenance(r.data.data?.enabled || false);
    }).catch(() => {});

    // Fetch settings (Assuming you have an endpoint for this, or we use defaults)
    api.get('/admin/settings').then(r => {
      if (r.data.data) {
        setForm(prev => ({ ...prev, ...r.data.data }));
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleMaintenance = async () => {
    const newState = !maintenance;
    try {
      await api.put('/admin/maintenance', { enabled: newState });
      setMaintenance(newState);
      toast.success(newState ? 'Maintenance Mode ON' : 'Maintenance Mode OFF');
    } catch {
      toast.error('Failed to toggle maintenance mode');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Loop through all fields and save them
      for (const [key, value] of Object.entries(form)) {
        await api.put('/admin/settings', { key, value, group: 'general' });
      }
      toast.success('Settings saved successfully');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Platform Settings</h1>
        <p className="text-secondary-500">Manage your site's core configurations and social links.</p>
      </div>

      {/* Maintenance Mode Card */}
      <div className={`p-6 rounded-2xl border-2 flex items-center justify-between transition-colors ${maintenance ? 'bg-danger-light border-danger' : 'bg-white border-secondary-100'}`}>
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl ${maintenance ? 'bg-danger text-white' : 'bg-secondary-100 text-secondary-600'}`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className={`font-bold ${maintenance ? 'text-danger' : 'text-secondary-900'}`}>Maintenance Mode</h3>
            <p className={`text-sm mt-1 ${maintenance ? 'text-danger-dark' : 'text-secondary-500'}`}>
              When enabled, the public site will be hidden and only Admins can access it.
            </p>
          </div>
        </div>
        <button 
          onClick={toggleMaintenance}
          className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${maintenance ? 'bg-danger' : 'bg-secondary-300'}`}
        >
          <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${maintenance ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-secondary-100 p-6 shadow-sm space-y-6">
        
        {/* Core Info */}
        <div>
          <h3 className="text-lg font-bold text-secondary-900 mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary-600" /> General Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Site Name</label>
              <input type="text" value={form.siteName} onChange={e => setForm({ ...form, siteName: e.target.value })} className="w-full px-3 py-2.5 bg-secondary-50 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1"><Mail className="w-4 h-4 inline mr-1" /> Contact Email</label>
              <input type="email" value={form.contactEmail} onChange={e => setForm({ ...form, contactEmail: e.target.value })} className="w-full px-3 py-2.5 bg-secondary-50 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1"><Phone className="w-4 h-4 inline mr-1" /> Contact Phone</label>
              <input type="text" value={form.contactPhone} onChange={e => setForm({ ...form, contactPhone: e.target.value })} className="w-full px-3 py-2.5 bg-secondary-50 border rounded-lg" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1"><MapPin className="w-4 h-4 inline mr-1" /> Address</label>
              <input type="text" value={form.contactAddress} onChange={e => setForm({ ...form, contactAddress: e.target.value })} className="w-full px-3 py-2.5 bg-secondary-50 border rounded-lg" />
            </div>
          </div>
        </div>

        <hr className="border-secondary-100" />

        {/* Social Links */}
        <div>
          <h3 className="text-lg font-bold text-secondary-900 mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary-600" /> Social Media Links
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: 'facebook', label: 'Facebook' },
              { key: 'twitter', label: 'Twitter / X' },
              { key: 'instagram', label: 'Instagram' },
              { key: 'linkedin', label: 'LinkedIn' },
              { key: 'youtube', label: 'YouTube' },
              { key: 'github', label: 'GitHub' },
            ].map(social => (
              <div key={social.key}>
                <label className="block text-sm font-medium mb-1">{social.label}</label>
                <input 
                  type="url" 
                  value={(form as any)[social.key]} 
                  onChange={e => setForm({ ...form, [social.key]: e.target.value })} 
                  className="w-full px-3 py-2.5 bg-secondary-50 border rounded-lg text-sm" 
                />
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-secondary-100 flex justify-end">
          <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors">
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

      </form>
    </div>
  );
}