import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, Upload, Video, DollarSign } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import RichTextEditor from '../components/RichTextEditor';

const TYPES = [
  'SCHOLARSHIP', 'ADMISSION', 'INTERNSHIP', 'JOB', 'COMPETITION',
  'HACKATHON', 'GRANT', 'EXCHANGE_PROGRAM', 'VOLUNTEER', 'RESEARCH',
  'BOOTCAMP', 'FELLOWSHIP', 'EVENT',
];

const emptyForm = {
  title: '', organization: '', country: 'Rwanda', city: '',
  type: 'SCHOLARSHIP', educationLevel: '', deadline: '',
  description: '', requirements: '', benefits: '', howToApply: '',
  officialLink: '', youtubeLink: '', coverImage: '',
  status: 'PUBLISHED', featured: false, assistancePrice: 200,
};

export default function AdminOpportunitiesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    try {
      const r = await api.get('/opportunities?limit=100');
      setItems(r.data.data || []);
    } catch {
      toast.error('Failed to load');
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };

  const openEdit = async (id: string) => {
    try {
      const r = await api.get(`/opportunities/${id}`);
      const d = r.data.data;
      setForm({
        title: d.title || '', organization: d.organization || '', country: d.country || '',
        city: d.city || '', type: d.type || 'SCHOLARSHIP', educationLevel: d.educationLevel || '',
        deadline: d.deadline ? d.deadline.slice(0, 10) : '', description: d.description || '',
        requirements: d.requirements || '', benefits: d.benefits || '', howToApply: d.howToApply || '',
        officialLink: d.officialLink || '', youtubeLink: d.youtubeLink || '', coverImage: d.coverImage || '',
        status: d.status || 'PUBLISHED', featured: d.featured || false, assistancePrice: d.assistancePrice || 0,
      });
      setEditing(id);
      setShowModal(true);
    } catch { toast.error('Failed to load'); }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) await api.put(`/opportunities/${editing}`, form);
      else await api.post('/opportunities', form);
      toast.success('Saved successfully');
      setShowModal(false);
      fetchItems();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete?')) return;
    try { await api.delete(`/opportunities/${id}`); fetchItems(); } catch {}
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm({ ...form, coverImage: res.data.data.url });
    } catch { toast.error('Upload failed'); }
    finally { setUploading(false); }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">Manage Opportunities</h1>
        <button onClick={openCreate} className="bg-primary-600 text-white px-4 py-2 rounded-lg">Add New</button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b">
            <tr><th className="p-4">Title</th><th className="p-4">Price</th><th className="p-4">Actions</th></tr>
          </thead>
          <tbody>
            {items.map(i => (
              <tr key={i.id} className="border-b">
                <td className="p-4">{i.title}</td>
                <td className="p-4 text-primary-600 font-bold">{i.assistancePrice > 0 ? `$${i.assistancePrice}` : 'Free'}</td>
                <td className="p-4 space-x-2">
                  <button onClick={() => openEdit(i.id)} className="text-blue-600">Edit</button>
                  <button onClick={() => handleDelete(i.id)} className="text-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center pt-[5vh] z-50">
          <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between mb-4">
              <h2 className="text-xl font-bold">{editing ? 'Edit' : 'New'} Opportunity</h2>
              <button onClick={() => setShowModal(false)}><X /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="Title" required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="col-span-2 p-2 border rounded" />
                <input type="text" placeholder="Organization" value={form.organization} onChange={e => setForm({...form, organization: e.target.value})} className="p-2 border rounded" />
                <input type="number" placeholder="Assistance Price ($)" value={form.assistancePrice} onChange={e => setForm({...form, assistancePrice: Number(e.target.value)})} className="p-2 border rounded text-primary-600 font-bold" />
                <input type="text" placeholder="Country" value={form.country} onChange={e => setForm({...form, country: e.target.value})} className="p-2 border rounded" />
                <input type="date" value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})} className="p-2 border rounded" />
              </div>
              
              <div>
                <label className="block text-sm font-bold mb-1">Description</label>
                <RichTextEditor value={form.description} onChange={html => setForm({...form, description: html})} />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Requirements</label>
                <RichTextEditor value={form.requirements} onChange={html => setForm({...form, requirements: html})} />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Benefits</label>
                <RichTextEditor value={form.benefits} onChange={html => setForm({...form, benefits: html})} />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">How to Apply</label>
                <RichTextEditor value={form.howToApply} onChange={html => setForm({...form, howToApply: html})} />
              </div>

              <input type="url" placeholder="Official Link" value={form.officialLink} onChange={e => setForm({...form, officialLink: e.target.value})} className="w-full p-2 border rounded" />
              <input type="url" placeholder="YouTube Link" value={form.youtubeLink} onChange={e => setForm({...form, youtubeLink: e.target.value})} className="w-full p-2 border rounded" />
              
              <div className="flex items-center gap-2">
                <input type="file" onChange={handleImageUpload} disabled={uploading} />
                {form.coverImage && <span className="text-green-600">Uploaded ✓</span>}
              </div>

              <button type="submit" disabled={saving} className="w-full bg-primary-600 text-white py-3 rounded-lg font-bold">
                {saving ? 'Saving...' : 'Save Opportunity'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}