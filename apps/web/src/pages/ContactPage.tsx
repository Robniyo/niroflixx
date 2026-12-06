import { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      toast.success('Message sent successfully! We will get back to you soon.');
      setForm({ name: '', email: '', message: '' });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="pt-24 pb-16 bg-secondary-50/30 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-bold text-secondary-900 mb-4">Get in Touch</h1>
          <p className="text-lg text-secondary-600">Have questions? We'd love to hear from you.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl border border-secondary-100 p-6 shadow-sm">
            <h3 className="font-bold text-lg mb-4">Contact Information</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center"><Mail className="w-5 h-5 text-primary-600" /></div>
                <div><p className="text-sm font-medium">Email</p><p className="text-sm text-secondary-500">info@fscholars.online</p></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center"><Phone className="w-5 h-5 text-primary-600" /></div>
                <div><p className="text-sm font-medium">Phone</p><p className="text-sm text-secondary-500">+250 795 064 502</p></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center"><MapPin className="w-5 h-5 text-primary-600" /></div>
                <div><p className="text-sm font-medium">Location</p><p className="text-sm text-secondary-500">Kigali, Rwanda</p></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-secondary-100 p-6 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2.5 bg-secondary-50 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-3 py-2.5 bg-secondary-50 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <textarea required rows={4} value={form.message} onChange={e => setForm({...form, message: e.target.value})} className="w-full px-3 py-2.5 bg-secondary-50 border rounded-lg resize-none" />
              </div>
              <button type="submit" disabled={loading} className="w-full py-2.5 bg-primary-600 text-white rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-primary-700">
                {loading ? 'Sending...' : <><Send className="w-4 h-4" /> Send Message</>}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}