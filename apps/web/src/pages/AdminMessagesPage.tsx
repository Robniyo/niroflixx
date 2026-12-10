import { useState, useEffect, useMemo } from 'react';
import {
  Mail, Phone, MessageCircle, Search, ArrowLeft, Trash2, CheckCheck, MailOpen, Reply,
  Loader2, AlertCircle, Inbox, RefreshCw, CheckCircle,
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

/* ----------------------------- helpers ----------------------------- */

type Msg = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
  replied: boolean;
  isRead: boolean;
  createdAt: string;
};

const inputCls =
  'w-full px-3.5 py-2.5 bg-white border border-secondary-200 rounded-xl text-sm text-secondary-900 placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-600 transition-colors';

const errMsg = (err: any, fallback: string) => {
  if (!err?.response) return 'Cannot reach the server. Check your internet and try again.';
  if (err.response.status === 401) return 'Your session expired. Please sign in again.';
  return err.response.data?.message || `${fallback} (error ${err.response.status})`;
};

const timeAgo = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

const fullDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const initial = (name: string) => (name?.trim()[0] || '?').toUpperCase();

// WhatsApp needs the number with the country code and no symbols
const whatsappNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10 && digits.startsWith('07')) return `250${digits.slice(1)}`; // Rwanda local format
  return digits;
};

// lets the sidebar badge refresh straight away
const notifyChanged = () => window.dispatchEvent(new Event('fs:messages-changed'));

/* ----------------------------- page ----------------------------- */

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'UNREAD' | 'REPLIED'>('ALL');
  const [topic, setTopic] = useState('ALL');

  const [confirmDelete, setConfirmDelete] = useState<Msg | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  /* ---------- data ---------- */

  const fetchMessages = async (showSkeleton = true) => {
    if (showSkeleton) setLoading(true);
    setLoadError('');
    try {
      const r = await api.get('/admin/messages');
      setMessages(r.data.data || []);
    } catch (err: any) {
      console.error('Load messages failed', err?.response?.status, err?.response?.data);
      setLoadError(errMsg(err, 'Failed to load messages'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMessages(); }, []);

  const counts = useMemo(() => ({
    all: messages.length,
    unread: messages.filter((m) => !m.isRead).length,
    replied: messages.filter((m) => m.replied).length,
  }), [messages]);

  const topics = useMemo(() => Array.from(new Set(messages.map((m) => m.subject).filter(Boolean))), [messages]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === 'UNREAD' && m.isRead) return false;
      if (filter === 'REPLIED' && !m.replied) return false;
      if (topic !== 'ALL' && m.subject !== topic) return false;
      if (q && !`${m.name} ${m.email} ${m.phone || ''} ${m.subject} ${m.message}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [messages, search, filter, topic]);

  const selected = messages.find((m) => m.id === selectedId) || null;

  /* ---------- actions ---------- */

  // updates the screen first, then the server, and undoes it if the server says no
  const patch = async (m: Msg, data: Partial<Pick<Msg, 'isRead' | 'replied'>>, okMsg?: string) => {
    const before = { isRead: m.isRead, replied: m.replied };
    setMessages((list) => list.map((x) => (x.id === m.id ? { ...x, ...data } : x)));
    try {
      await api.patch(`/admin/messages/${m.id}`, data);
      if (okMsg) toast.success(okMsg);
      notifyChanged();
    } catch (err: any) {
      console.error('Update message failed', err?.response?.status, err?.response?.data);
      setMessages((list) => list.map((x) => (x.id === m.id ? { ...x, ...before } : x)));
      toast.error(errMsg(err, 'Could not update the message'), { duration: 6000 });
    }
  };

  const openMessage = (m: Msg) => {
    setSelectedId(m.id);
    if (!m.isRead) patch(m, { isRead: true });
  };

  const markAllRead = async () => {
    setMarkingAll(true);
    try {
      await api.patch('/admin/messages/read-all');
      setMessages((list) => list.map((m) => ({ ...m, isRead: true })));
      toast.success('All messages marked as read');
      notifyChanged();
    } catch (err: any) {
      toast.error(errMsg(err, 'Could not update the messages'), { duration: 6000 });
    } finally {
      setMarkingAll(false);
    }
  };

  const doDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/messages/${confirmDelete.id}`);
      setMessages((list) => list.filter((m) => m.id !== confirmDelete.id));
      if (selectedId === confirmDelete.id) setSelectedId(null);
      toast.success('Message deleted');
      setConfirmDelete(null);
      notifyChanged();
    } catch (err: any) {
      console.error('Delete message failed', err?.response?.status, err?.response?.data);
      toast.error(errMsg(err, 'Could not delete the message'), { duration: 6000 });
    } finally {
      setDeleting(false);
    }
  };

  const replyHref = (m: Msg) => {
    const quote = m.message.length > 500 ? `${m.message.slice(0, 500)}...` : m.message;
    const body = `Hello ${m.name},\n\nThank you for contacting Future Scholars.\n\n\n\n---\nOn ${fullDate(m.createdAt)} you wrote:\n${quote}`;
    return `mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}&body=${encodeURIComponent(body)}`;
  };

  const whatsappHref = (m: Msg) =>
    `https://wa.me/${whatsappNumber(m.phone || '')}?text=${encodeURIComponent(`Hello ${m.name}, this is Future Scholars replying to your message about "${m.subject}".`)}`;

  /* ----------------------------- render ----------------------------- */

  const tabs: { key: 'ALL' | 'UNREAD' | 'REPLIED'; label: string; n: number }[] = [
    { key: 'ALL', label: 'All', n: counts.all },
    { key: 'UNREAD', label: 'Unread', n: counts.unread },
    { key: 'REPLIED', label: 'Replied', n: counts.replied },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight">Messages</h1>
          <p className="text-secondary-500 mt-1 text-sm">Everything people send through the Contact page lands here.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => fetchMessages(false)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-secondary-200 bg-white text-sm font-semibold text-secondary-700 hover:bg-secondary-50">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          {counts.unread > 0 && (
            <button onClick={markAllRead} disabled={markingAll} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold disabled:opacity-60">
              {markingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCheck className="w-4 h-4" />} Mark all as read
            </button>
          )}
        </div>
      </div>

      {/* tabs + search */}
      <div className="bg-white rounded-2xl border border-secondary-100 p-3 sm:p-4 flex flex-col lg:flex-row gap-3 lg:items-center">
        <div role="tablist" className="flex gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={filter === t.key}
              onClick={() => setFilter(t.key)}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors whitespace-nowrap ${
                filter === t.key ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-secondary-600 border-secondary-200 hover:border-primary-600 hover:text-primary-600'
              }`}
            >
              {t.label} <span className={filter === t.key ? 'text-white/80' : 'text-secondary-400'}>{t.n}</span>
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email, phone or message..." aria-label="Search messages" className={`${inputCls} pl-10`} />
        </div>
        <select value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Filter by topic" className={`${inputCls} lg:w-60`}>
          <option value="ALL">All topics</option>
          {topics.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* body */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-secondary-100 divide-y divide-secondary-50">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 flex items-center gap-4 animate-pulse">
              <div className="w-10 h-10 rounded-full bg-secondary-100" />
              <div className="flex-1 space-y-2"><div className="h-4 bg-secondary-100 rounded w-1/3" /><div className="h-3 bg-secondary-100 rounded w-2/3" /></div>
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="bg-white rounded-2xl border border-red-100 p-10 text-center">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <h3 className="font-bold text-secondary-900">Could not load messages</h3>
          <p className="text-sm text-secondary-500 mt-1">{loadError}</p>
          <button onClick={() => fetchMessages()} className="mt-5 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold">Try again</button>
        </div>
      ) : messages.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-secondary-200 p-14 text-center">
          <Inbox className="w-12 h-12 text-secondary-300 mx-auto mb-3" />
          <h3 className="font-bold text-secondary-900">No messages yet</h3>
          <p className="text-sm text-secondary-500 mt-1">When someone writes to you from the Contact page, it will show up here.</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[400px_1fr] gap-4 items-start">
          {/* list */}
          <div className={`${selected ? 'hidden lg:block' : 'block'} bg-white rounded-2xl border border-secondary-100 overflow-hidden`}>
            {filtered.length === 0 ? (
              <div className="p-10 text-center text-sm text-secondary-500">
                No messages match your filters.
                <button onClick={() => { setSearch(''); setFilter('ALL'); setTopic('ALL'); }} className="block mx-auto mt-3 font-semibold text-primary-600 hover:underline">Clear filters</button>
              </div>
            ) : (
              <ul className="divide-y divide-secondary-50 lg:max-h-[calc(100vh-18rem)] overflow-y-auto">
                {filtered.map((m) => {
                  const active = m.id === selectedId;
                  return (
                    <li key={m.id}>
                      <button
                        onClick={() => openMessage(m)}
                        aria-current={active ? 'true' : undefined}
                        className={`w-full text-left px-4 py-3.5 flex gap-3 transition-colors ${active ? 'bg-primary-50' : 'hover:bg-secondary-50/70'}`}
                      >
                        <span className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-bold text-sm ${m.isRead ? 'bg-secondary-100 text-secondary-500' : 'bg-primary-100 text-primary-700'}`}>{initial(m.name)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className={`truncate text-sm ${m.isRead ? 'text-secondary-700' : 'font-bold text-secondary-900'}`}>{m.name}</span>
                            <span className="text-xs text-secondary-400 shrink-0">{timeAgo(m.createdAt)}</span>
                          </span>
                          <span className="block text-xs font-semibold text-primary-600 truncate mt-0.5">{m.subject}</span>
                          <span className="block text-xs text-secondary-500 line-clamp-2 mt-0.5">{m.message}</span>
                          <span className="flex items-center gap-2 mt-1.5">
                            {!m.isRead && <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary-700"><span className="w-1.5 h-1.5 rounded-full bg-primary-600" /> New</span>}
                            {m.replied && <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600"><CheckCircle className="w-3 h-3" /> Replied</span>}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* detail */}
          <div className={`${selected ? 'block' : 'hidden lg:block'} bg-white rounded-2xl border border-secondary-100 overflow-hidden`}>
            {!selected ? (
              <div className="p-14 text-center text-secondary-400">
                <MailOpen className="w-12 h-12 mx-auto mb-3 text-secondary-300" />
                <p className="text-sm">Choose a message to read it</p>
              </div>
            ) : (
              <>
                <div className="p-5 sm:p-6 border-b border-secondary-100">
                  <button onClick={() => setSelectedId(null)} className="lg:hidden inline-flex items-center gap-2 text-sm font-semibold text-secondary-500 hover:text-primary-600 mb-4">
                    <ArrowLeft className="w-4 h-4" /> Back to messages
                  </button>
                  <div className="flex items-start gap-4">
                    <span className="w-12 h-12 shrink-0 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-lg">{initial(selected.name)}</span>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg sm:text-xl font-extrabold text-secondary-900">{selected.name}</h2>
                      <p className="text-sm text-secondary-500 break-all">{selected.email}</p>
                      {selected.phone && <p className="text-sm text-secondary-500">{selected.phone}</p>}
                    </div>
                    {selected.replied && <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full"><CheckCircle className="w-3.5 h-3.5" /> Replied</span>}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-secondary-500">
                    <span className="font-bold text-primary-600 bg-primary-50 px-3 py-1 rounded-full">{selected.subject}</span>
                    <span>Received {fullDate(selected.createdAt)}</span>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <p className="text-secondary-800 leading-relaxed whitespace-pre-wrap break-words">{selected.message}</p>
                </div>

                <div className="p-5 sm:p-6 border-t border-secondary-100 bg-secondary-50/50 space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <a href={replyHref(selected)} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold transition-colors">
                      <Reply className="w-4 h-4" /> Reply by email
                    </a>
                    {selected.phone && (
                      <>
                        <a href={whatsappHref(selected)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold transition-colors">
                          <MessageCircle className="w-4 h-4" /> WhatsApp
                        </a>
                        <a href={`tel:${selected.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-secondary-200 hover:bg-secondary-50 text-secondary-700 text-sm font-semibold transition-colors">
                          <Phone className="w-4 h-4" /> Call
                        </a>
                      </>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={() => patch(selected, { replied: !selected.replied }, selected.replied ? 'Marked as not replied' : 'Marked as replied')}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-secondary-200 bg-white text-sm font-semibold text-secondary-700 hover:bg-secondary-50"
                    >
                      <CheckCircle className="w-4 h-4" /> {selected.replied ? 'Mark as not replied' : 'Mark as replied'}
                    </button>
                    <button
                      onClick={() => { patch(selected, { isRead: false }, 'Marked as unread'); setSelectedId(null); }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-secondary-200 bg-white text-sm font-semibold text-secondary-700 hover:bg-secondary-50"
                    >
                      <Mail className="w-4 h-4" /> Mark as unread
                    </button>
                    <button
                      onClick={() => setConfirmDelete(selected)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-red-100 bg-white text-sm font-semibold text-red-600 hover:bg-red-50 ml-auto"
                    >
                      <Trash2 className="w-4 h-4" /> Delete
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-label="Delete message">
          <div className="absolute inset-0 bg-secondary-900/50" onClick={() => !deleting && setConfirmDelete(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
            <div className="w-11 h-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-4"><Trash2 className="w-5 h-5" /></div>
            <h3 className="font-bold text-lg text-secondary-900">Delete this message?</h3>
            <p className="text-sm text-secondary-500 mt-1.5">The message from {confirmDelete.name} will be removed for good. This cannot be undone.</p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setConfirmDelete(null)} disabled={deleting} className="flex-1 py-2.5 rounded-xl border border-secondary-200 text-sm font-semibold text-secondary-700 hover:bg-secondary-50">Cancel</button>
              <button onClick={doDelete} disabled={deleting} className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-60 inline-flex items-center justify-center gap-2">
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />} Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}