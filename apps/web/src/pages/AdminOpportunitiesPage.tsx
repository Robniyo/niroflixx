import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Plus, Search, X, Pencil, Eye, EyeOff, Star, Archive, ArchiveRestore, ExternalLink,
  Upload, Loader2, GraduationCap, AlertCircle, ChevronLeft, ChevronRight, Image as ImageIcon,
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import RichTextEditor from '../components/RichTextEditor';

/* ----------------------------- config ----------------------------- */

const TYPES = [
  'SCHOLARSHIP', 'ADMISSION', 'INTERNSHIP', 'JOB', 'COMPETITION',
  'HACKATHON', 'GRANT', 'EXCHANGE_PROGRAM', 'VOLUNTEER', 'RESEARCH',
  'BOOTCAMP', 'FELLOWSHIP', 'EVENT',
];

// values match the filter on the public Opportunities page
const LEVELS = [
  { value: '', label: 'Any level' },
  { value: 'Undergraduate', label: 'Undergraduate' },
  { value: 'Master', label: 'Masters' },
  { value: 'PhD', label: 'PhD' },
];

const STATUSES = [
  { value: 'PUBLISHED', label: 'Published', hint: 'Visible on the website' },
  { value: 'DRAFT', label: 'Draft', hint: 'Hidden, still editing' },
  { value: 'ARCHIVED', label: 'Archived', hint: 'Hidden and set aside' },
];

const CONTENT_TABS = [
  { key: 'description', label: 'Description', required: true },
  { key: 'requirements', label: 'Requirements', required: false },
  { key: 'benefits', label: 'Benefits', required: false },
  { key: 'howToApply', label: 'How to apply', required: false },
] as const;

type ContentKey = (typeof CONTENT_TABS)[number]['key'];

type FormState = {
  title: string; organization: string; country: string; city: string;
  type: string; educationLevel: string; deadline: string;
  description: string; requirements: string; benefits: string; howToApply: string;
  officialLink: string; youtubeLink: string; coverImage: string;
  status: string; featured: boolean; assistancePrice: number;
};

const EMPTY: FormState = {
  title: '', organization: '', country: 'Rwanda', city: '',
  type: 'SCHOLARSHIP', educationLevel: '', deadline: '',
  description: '', requirements: '', benefits: '', howToApply: '',
  officialLink: '', youtubeLink: '', coverImage: '',
  status: 'PUBLISHED', featured: false, assistancePrice: 200,
};

const PAGE_SIZE = 10;

const inputCls =
  'w-full px-3.5 py-2.5 bg-white border border-secondary-200 rounded-xl text-sm text-secondary-900 placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-600 transition-colors';

/* ----------------------------- helpers ----------------------------- */

const pretty = (t?: string) =>
  t ? t.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : '';

const textOf = (html: string) => (html || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();

const daysLeft = (deadline?: string): number | null => {
  if (!deadline) return null;
  const d = new Date(deadline).getTime();
  if (Number.isNaN(d)) return null;
  return Math.ceil((d - Date.now()) / 86400000);
};

const formatDate = (d?: string) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'No deadline';

// Turns a failed request into a message that says what really happened.
const errMsg = (err: any, fallback: string) => {
  if (!err?.response) return 'Cannot reach the server. Check your internet and try again.';
  const status = err.response.status;
  const serverMsg = err.response.data?.message;
  if (status === 401) return 'Your session expired. Please sign in again.';
  if (status === 403) return 'You do not have permission to do this.';
  return `${serverMsg || fallback} (error ${status})`;
};

const toForm = (d: any): FormState => ({
  title: d.title || '',
  organization: d.organization || '',
  country: d.country || '',
  city: d.city || '',
  type: d.type || 'SCHOLARSHIP',
  educationLevel: d.educationLevel || '',
  deadline: d.deadline ? String(d.deadline).slice(0, 10) : '',
  description: d.description || '',
  requirements: d.requirements || '',
  benefits: d.benefits || '',
  howToApply: d.howToApply || '',
  officialLink: d.officialLink || '',
  youtubeLink: d.youtubeLink || '',
  coverImage: d.coverImage || '',
  status: d.status || 'DRAFT',
  featured: !!d.featured,
  assistancePrice: Number(d.assistancePrice) || 0,
});

// Sends only fields the database knows about, with empty text as null.
const toPayload = (f: FormState) => {
  const nul = (s: string) => (s.trim() ? s.trim() : null);
  const payload: any = {
    title: f.title.trim(),
    organization: nul(f.organization),
    country: nul(f.country),
    city: nul(f.city),
    type: f.type,
    educationLevel: f.educationLevel || null,
    description: f.description,
    requirements: textOf(f.requirements) ? f.requirements : null,
    benefits: textOf(f.benefits) ? f.benefits : null,
    howToApply: textOf(f.howToApply) ? f.howToApply : null,
    officialLink: nul(f.officialLink),
    youtubeLink: nul(f.youtubeLink),
    coverImage: nul(f.coverImage),
    status: f.status,
    featured: f.featured,
    assistancePrice: Math.max(0, Math.round(Number(f.assistancePrice) || 0)),
  };
  if (f.deadline) payload.deadline = f.deadline;
  return payload;
};

/* ----------------------------- small components ----------------------------- */

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    PUBLISHED: 'bg-emerald-50 text-emerald-700',
    DRAFT: 'bg-amber-50 text-amber-700',
    ARCHIVED: 'bg-secondary-100 text-secondary-500',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${map[status] || 'bg-secondary-100 text-secondary-600'}`}>
      {pretty(status) || 'Unknown'}
    </span>
  );
}

function Thumb({ src, className = '' }: { src?: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-100 ${className}`}>
        <GraduationCap className="w-5 h-5 text-primary-600/40" />
      </div>
    );
  }
  return <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}

function IconBtn({
  label, onClick, disabled, tone = 'default', children,
}: { label: string; onClick?: () => void; disabled?: boolean; tone?: 'default' | 'danger' | 'active'; children: React.ReactNode }) {
  const tones = {
    default: 'text-secondary-500 hover:bg-secondary-100 hover:text-secondary-900',
    danger: 'text-secondary-500 hover:bg-red-50 hover:text-red-600',
    active: 'text-amber-500 hover:bg-amber-50',
  };
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`p-2 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${tones[tone]}`}
    >
      {children}
    </button>
  );
}

function Field({ label, hint, required, children, className = '' }: { label: string; hint?: string; required?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-sm font-semibold text-secondary-900 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
      {hint && <span className="block text-xs text-secondary-500 mt-1">{hint}</span>}
    </label>
  );
}

function ConfirmDialog({
  title, message, confirmText, onConfirm, onCancel, busy,
}: { title: string; message: string; confirmText: string; onConfirm: () => void; onCancel: () => void; busy?: boolean }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-secondary-900/50" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
        <div className="w-11 h-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-4"><AlertCircle className="w-5 h-5" /></div>
        <h3 className="font-bold text-lg text-secondary-900">{title}</h3>
        <p className="text-sm text-secondary-500 mt-1.5">{message}</p>
        <div className="flex gap-3 mt-6">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl border border-secondary-200 text-sm font-semibold text-secondary-700 hover:bg-secondary-50">Cancel</button>
          <button onClick={onConfirm} disabled={busy} className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-60 inline-flex items-center justify-center gap-2">
            {busy && <Loader2 className="w-4 h-4 animate-spin" />} {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- page ----------------------------- */

export default function AdminOpportunitiesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('');
  const [sort, setSort] = useState<'newest' | 'deadline' | 'title'>('newest');
  const [page, setPage] = useState(1);

  // panel
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [initial, setInitial] = useState<FormState>(EMPTY);
  const [tab, setTab] = useState<ContentKey>('description');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // row actions
  const [busy, setBusy] = useState<Set<string>>(new Set());
  const [confirmItem, setConfirmItem] = useState<any | null>(null);

  const dirty = panelOpen && JSON.stringify(form) !== JSON.stringify(initial);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  /* ---------- data ---------- */

  const fetchItems = async (showSkeleton = true) => {
    if (showSkeleton) setLoading(true);
    setLoadError('');
    try {
      const r = await api.get('/opportunities', { params: { limit: 200 } });
      setItems(r.data.data || []);
    } catch (err: any) {
      console.error('Load opportunities failed', err?.response?.status, err?.response?.data);
      setLoadError(errMsg(err, 'Failed to load opportunities'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, []);
  useEffect(() => setPage(1), [search, statusFilter, typeFilter, sort]);

  const counts = useMemo(() => ({
    ALL: items.length,
    PUBLISHED: items.filter((i) => i.status === 'PUBLISHED').length,
    DRAFT: items.filter((i) => i.status === 'DRAFT').length,
    ARCHIVED: items.filter((i) => i.status === 'ARCHIVED').length,
  }), [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = items.filter((i) => {
      if (statusFilter !== 'ALL' && i.status !== statusFilter) return false;
      if (typeFilter && i.type !== typeFilter) return false;
      if (q && !`${i.title} ${i.organization || ''} ${i.country || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
    list = [...list];
    if (sort === 'title') list.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === 'deadline') {
      list.sort((a, b) => {
        const da = daysLeft(a.deadline), db = daysLeft(b.deadline);
        if (da === null && db === null) return 0;
        if (da === null) return 1;
        if (db === null) return -1;
        return da - db;
      });
    } else list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    return list;
  }, [items, search, statusFilter, typeFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  /* ---------- row actions ---------- */

  const patchItem = async (item: any, data: any, okMsg: string) => {
    setBusy((b) => new Set(b).add(item.id));
    try {
      const r = await api.put(`/opportunities/${item.id}`, data);
      const updated = r.data.data || data;
      setItems((list) => list.map((x) => (x.id === item.id ? { ...x, ...updated } : x)));
      toast.success(okMsg);
      return true;
    } catch (err: any) {
      console.error('Update failed', err?.response?.status, err?.response?.data);
      toast.error(errMsg(err, 'Update failed'), { duration: 6000 });
      return false;
    } finally {
      setBusy((b) => { const n = new Set(b); n.delete(item.id); return n; });
    }
  };

  const togglePublish = (i: any) =>
    patchItem(i, { status: i.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED' }, i.status === 'PUBLISHED' ? 'Moved to drafts' : 'Published');

  const toggleFeatured = (i: any) =>
    patchItem(i, { featured: !i.featured }, i.featured ? 'Removed from featured' : 'Marked as featured');

  const restore = (i: any) => patchItem(i, { status: 'DRAFT' }, 'Restored as a draft');

  const archive = async () => {
    if (!confirmItem) return;
    const ok = await patchItem(confirmItem, { status: 'ARCHIVED' }, 'Archived');
    if (ok) setConfirmItem(null);
  };

  /* ---------- panel ---------- */

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setInitial(EMPTY);
    setTab('description');
    setPanelOpen(true);
  };

  const openEdit = (item: any) => {
    const f = toForm(item);
    setEditing(item.id);
    setForm(f);
    setInitial(f);
    setTab('description');
    setPanelOpen(true);
  };

  const closePanel = (force = false) => {
    if (!force && dirty && !window.confirm('You have unsaved changes. Close without saving?')) return;
    setPanelOpen(false);
  };

  useEffect(() => {
    if (!panelOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !confirmItem && closePanel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panelOpen, dirty, confirmItem]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Please choose an image file.');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setField('coverImage', res.data.data.url);
      toast.success('Image uploaded');
    } catch (err: any) {
      console.error('Upload failed', err?.response?.status, err?.response?.data);
      toast.error(errMsg(err, 'Upload failed'), { duration: 6000 });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Please enter a title.');
    if (!textOf(form.description)) {
      setTab('description');
      return toast.error('Please add a description.');
    }
    setSaving(true);
    try {
      const payload = toPayload(form);
      if (editing) await api.put(`/opportunities/${editing}`, payload);
      else await api.post('/opportunities', payload);
      toast.success(editing ? 'Changes saved' : 'Opportunity created');
      closePanel(true);
      fetchItems(false);
    } catch (err: any) {
      console.error('Save failed', err?.response?.status, err?.response?.data);
      toast.error(errMsg(err, 'Failed to save'), { duration: 7000 });
    } finally {
      setSaving(false);
    }
  };

  /* ---------- row actions UI (shared by table and cards) ---------- */

  const RowActions = ({ i }: { i: any }) => {
    const b = busy.has(i.id);
    return (
      <div className="flex items-center gap-0.5">
        <a href={`/opportunities/${i.id}`} target="_blank" rel="noopener noreferrer" title="View on website" aria-label="View on website" className="p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 hover:text-secondary-900 transition-colors">
          <ExternalLink className="w-4 h-4" />
        </a>
        <IconBtn label="Edit" onClick={() => openEdit(i)}><Pencil className="w-4 h-4" /></IconBtn>
        {i.status !== 'ARCHIVED' && (
          <>
            <IconBtn label={i.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'} onClick={() => togglePublish(i)} disabled={b}>
              {i.status === 'PUBLISHED' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </IconBtn>
            <IconBtn label={i.featured ? 'Remove from featured' : 'Mark as featured'} onClick={() => toggleFeatured(i)} disabled={b} tone={i.featured ? 'active' : 'default'}>
              <Star className={`w-4 h-4 ${i.featured ? 'fill-amber-400' : ''}`} />
            </IconBtn>
            <IconBtn label="Archive" onClick={() => setConfirmItem(i)} disabled={b} tone="danger"><Archive className="w-4 h-4" /></IconBtn>
          </>
        )}
        {i.status === 'ARCHIVED' && (
          <IconBtn label="Restore" onClick={() => restore(i)} disabled={b}><ArchiveRestore className="w-4 h-4" /></IconBtn>
        )}
      </div>
    );
  };

  const DeadlineCell = ({ i }: { i: any }) => {
    const left = daysLeft(i.deadline);
    return (
      <div>
        <p className="text-sm text-secondary-700">{formatDate(i.deadline)}</p>
        {left !== null && (
          <p className={`text-xs font-semibold ${left < 0 ? 'text-secondary-400' : left <= 7 ? 'text-red-600' : 'text-secondary-500'}`}>
            {left < 0 ? 'Closed' : left === 0 ? 'Closes today' : `${left} day${left === 1 ? '' : 's'} left`}
          </p>
        )}
      </div>
    );
  };

  /* ----------------------------- render ----------------------------- */

  const statCards = [
    { key: 'ALL', label: 'Total', tone: 'text-secondary-900' },
    { key: 'PUBLISHED', label: 'Published', tone: 'text-emerald-600' },
    { key: 'DRAFT', label: 'Drafts', tone: 'text-amber-600' },
    { key: 'ARCHIVED', label: 'Archived', tone: 'text-secondary-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight">Opportunities</h1>
          <p className="text-secondary-500 mt-1 text-sm">Create, publish and manage everything shown on the website.</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-5 py-3 rounded-xl font-bold shadow-sm transition-colors">
          <Plus className="w-5 h-5" /> Add opportunity
        </button>
      </div>

      {/* stats (click to filter) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statCards.map((s) => {
          const active = statusFilter === s.key;
          return (
            <button
              key={s.key}
              onClick={() => setStatusFilter(s.key)}
              aria-pressed={active}
              className={`text-left bg-white rounded-2xl border p-4 transition-all ${active ? 'border-primary-600 ring-2 ring-primary-100' : 'border-secondary-100 hover:border-secondary-300'}`}
            >
              <p className={`text-2xl font-extrabold leading-none ${s.tone}`}>{(counts as any)[s.key]}</p>
              <p className="text-sm text-secondary-500 mt-1.5">{s.label}</p>
            </button>
          );
        })}
      </div>

      {/* toolbar */}
      <div className="bg-white rounded-2xl border border-secondary-100 p-3 sm:p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, organization or country..."
            aria-label="Search opportunities"
            className={`${inputCls} pl-10`}
          />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Filter by type" className={`${inputCls} lg:w-48`}>
          <option value="">All types</option>
          {TYPES.map((t) => <option key={t} value={t}>{pretty(t)}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as any)} aria-label="Sort by" className={`${inputCls} lg:w-48`}>
          <option value="newest">Newest first</option>
          <option value="deadline">Deadline soonest</option>
          <option value="title">Title A to Z</option>
        </select>
      </div>

      {/* list */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-secondary-100 divide-y divide-secondary-50">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 flex items-center gap-4 animate-pulse">
              <div className="w-14 h-14 rounded-xl bg-secondary-100" />
              <div className="flex-1 space-y-2"><div className="h-4 bg-secondary-100 rounded w-1/2" /><div className="h-3 bg-secondary-100 rounded w-1/4" /></div>
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="bg-white rounded-2xl border border-red-100 p-10 text-center">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <h3 className="font-bold text-secondary-900">Could not load opportunities</h3>
          <p className="text-sm text-secondary-500 mt-1">{loadError}</p>
          <button onClick={() => fetchItems()} className="mt-5 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold">Try again</button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-secondary-200 p-12 text-center">
          <GraduationCap className="w-10 h-10 text-secondary-300 mx-auto mb-3" />
          <h3 className="font-bold text-secondary-900">{items.length === 0 ? 'No opportunities yet' : 'Nothing matches your filters'}</h3>
          <p className="text-sm text-secondary-500 mt-1">{items.length === 0 ? 'Add your first one to get started.' : 'Try a different search or clear the filters.'}</p>
          {items.length === 0 ? (
            <button onClick={openCreate} className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold"><Plus className="w-4 h-4" /> Add opportunity</button>
          ) : (
            <button onClick={() => { setSearch(''); setTypeFilter(''); setStatusFilter('ALL'); }} className="mt-5 px-6 py-2.5 border border-secondary-200 rounded-xl font-semibold text-secondary-700 hover:bg-secondary-50">Clear filters</button>
          )}
        </div>
      ) : (
        <>
          {/* desktop table */}
          <div className="hidden md:block bg-white rounded-2xl border border-secondary-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-secondary-50 border-b border-secondary-100 text-xs font-semibold text-secondary-500">
                <tr>
                  <th className="px-4 py-3">Opportunity</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Deadline</th>
                  <th className="px-4 py-3">Assistance</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-50">
                {pageItems.map((i) => (
                  <tr key={i.id} className={`hover:bg-secondary-50/60 transition-colors ${i.status === 'ARCHIVED' ? 'opacity-60' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Thumb src={i.coverImage} className="w-14 h-14 rounded-xl shrink-0" />
                        <div className="min-w-0">
                          <button onClick={() => openEdit(i)} className="font-semibold text-secondary-900 hover:text-primary-600 text-left line-clamp-1 transition-colors">
                            {i.featured && <Star className="inline w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-1 -mt-0.5" />}
                            {i.title}
                          </button>
                          <p className="text-xs text-secondary-500 line-clamp-1">
                            {pretty(i.type)}{i.organization ? ` · ${i.organization}` : ''}{i.country ? ` · ${i.country}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={i.status} /></td>
                    <td className="px-4 py-3"><DeadlineCell i={i} /></td>
                    <td className="px-4 py-3 text-sm font-semibold">
                      {i.assistancePrice > 0 ? <span className="text-primary-600">${i.assistancePrice}</span> : <span className="text-secondary-400">Free</span>}
                    </td>
                    <td className="px-4 py-3"><div className="flex justify-end"><RowActions i={i} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* mobile cards */}
          <div className="md:hidden space-y-3">
            {pageItems.map((i) => (
              <div key={i.id} className={`bg-white rounded-2xl border border-secondary-100 p-4 ${i.status === 'ARCHIVED' ? 'opacity-60' : ''}`}>
                <div className="flex gap-3">
                  <Thumb src={i.coverImage} className="w-16 h-16 rounded-xl shrink-0" />
                  <div className="min-w-0 flex-1">
                    <button onClick={() => openEdit(i)} className="font-semibold text-secondary-900 text-left line-clamp-2">
                      {i.featured && <Star className="inline w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-1 -mt-0.5" />}{i.title}
                    </button>
                    <p className="text-xs text-secondary-500 mt-0.5">{pretty(i.type)}{i.country ? ` · ${i.country}` : ''}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2"><StatusBadge status={i.status} /></div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-secondary-50 flex items-center justify-between">
                  <DeadlineCell i={i} />
                  <RowActions i={i} />
                </div>
              </div>
            ))}
          </div>

          {/* pagination */}
          <div className="flex items-center justify-between text-sm text-secondary-500">
            <span>Showing {(page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} aria-label="Previous page" className="p-2 rounded-lg border border-secondary-200 bg-white disabled:opacity-40 hover:bg-secondary-50"><ChevronLeft className="w-4 h-4" /></button>
              <span className="font-semibold text-secondary-900">{page} / {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} aria-label="Next page" className="p-2 rounded-lg border border-secondary-200 bg-white disabled:opacity-40 hover:bg-secondary-50"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        </>
      )}

      {/* ============================ SLIDE-OVER FORM ============================ */}
      {panelOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={editing ? 'Edit opportunity' : 'New opportunity'}>
          <div className="absolute inset-0 bg-secondary-900/50" onClick={() => closePanel()} />
          <form onSubmit={handleSave} className="absolute right-0 top-0 bottom-0 w-full max-w-3xl bg-secondary-50 shadow-2xl flex flex-col">
            {/* header */}
            <div className="bg-white border-b border-secondary-100 px-5 sm:px-8 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-secondary-900">{editing ? 'Edit opportunity' : 'New opportunity'}</h2>
                {dirty && <p className="text-xs text-amber-600 font-medium mt-0.5">Unsaved changes</p>}
              </div>
              <button type="button" onClick={() => closePanel()} aria-label="Close" className="p-2 rounded-full text-secondary-500 hover:bg-secondary-100"><X className="w-5 h-5" /></button>
            </div>

            {/* body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 space-y-6">
              {/* status */}
              <section className="bg-white rounded-2xl border border-secondary-100 p-5">
                <h3 className="font-bold text-secondary-900 mb-3">Visibility</h3>
                <div className="grid grid-cols-3 gap-2">
                  {STATUSES.map((s) => {
                    const active = form.status === s.value;
                    return (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => setField('status', s.value)}
                        aria-pressed={active}
                        className={`text-left rounded-xl border p-3 transition-colors ${active ? 'border-primary-600 bg-primary-50 ring-2 ring-primary-100' : 'border-secondary-200 hover:border-secondary-300'}`}
                      >
                        <p className={`text-sm font-bold ${active ? 'text-primary-700' : 'text-secondary-900'}`}>{s.label}</p>
                        <p className="text-xs text-secondary-500 mt-0.5 hidden sm:block">{s.hint}</p>
                      </button>
                    );
                  })}
                </div>
                <label className="mt-4 flex items-center gap-3 cursor-pointer select-none">
                  <input type="checkbox" checked={form.featured} onChange={(e) => setField('featured', e.target.checked)} className="w-4 h-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-600" />
                  <span className="text-sm text-secondary-700"><Star className="inline w-4 h-4 text-amber-400 -mt-0.5 mr-1" />Feature this opportunity</span>
                </label>
              </section>

              {/* basics */}
              <section className="bg-white rounded-2xl border border-secondary-100 p-5">
                <h3 className="font-bold text-secondary-900 mb-4">Basic information</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Title" required className="sm:col-span-2">
                    <input type="text" value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="e.g. Chinese Government Scholarship 2027" className={inputCls} />
                  </Field>
                  <Field label="Organization">
                    <input type="text" value={form.organization} onChange={(e) => setField('organization', e.target.value)} placeholder="Who is offering it" className={inputCls} />
                  </Field>
                  <Field label="Type">
                    <select value={form.type} onChange={(e) => setField('type', e.target.value)} className={inputCls}>
                      {TYPES.map((t) => <option key={t} value={t}>{pretty(t)}</option>)}
                    </select>
                  </Field>
                  <Field label="Country">
                    <input type="text" value={form.country} onChange={(e) => setField('country', e.target.value)} placeholder="Destination country" className={inputCls} />
                  </Field>
                  <Field label="City">
                    <input type="text" value={form.city} onChange={(e) => setField('city', e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Study level">
                    <select value={form.educationLevel} onChange={(e) => setField('educationLevel', e.target.value)} className={inputCls}>
                      {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Deadline" hint={editing ? 'Leave as is to keep the current deadline.' : 'Leave empty if there is no deadline.'}>
                    <input type="date" value={form.deadline} onChange={(e) => setField('deadline', e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Assistance price (USD)" hint="Set 0 to hide the assistance option." className="sm:col-span-2">
                    <input type="number" min={0} value={form.assistancePrice} onChange={(e) => setField('assistancePrice', Number(e.target.value))} className={inputCls} />
                  </Field>
                </div>
              </section>

              {/* content */}
              <section className="bg-white rounded-2xl border border-secondary-100 overflow-hidden">
                <div role="tablist" className="flex overflow-x-auto border-b border-secondary-100 px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {CONTENT_TABS.map((t) => {
                    const filled = !!textOf(form[t.key]);
                    return (
                      <button
                        key={t.key}
                        type="button"
                        role="tab"
                        aria-selected={tab === t.key}
                        onClick={() => setTab(t.key)}
                        className={`px-4 py-3.5 text-sm font-bold whitespace-nowrap border-b-2 -mb-px transition-colors inline-flex items-center gap-2 ${tab === t.key ? 'border-primary-600 text-primary-600' : 'border-transparent text-secondary-500 hover:text-secondary-900'}`}
                      >
                        {t.label}{t.required && <span className="text-red-500">*</span>}
                        {filled && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-label="has content" />}
                      </button>
                    );
                  })}
                </div>
                <div className="p-5">
                  {/* one editor at a time; key makes it reload when switching tabs */}
                  <RichTextEditor key={tab} value={form[tab]} onChange={(html) => setField(tab, html)} />
                </div>
              </section>

              {/* links + media */}
              <section className="bg-white rounded-2xl border border-secondary-100 p-5">
                <h3 className="font-bold text-secondary-900 mb-4">Links and image</h3>
                <div className="grid sm:grid-cols-2 gap-4 mb-5">
                  <Field label="Official link">
                    <input type="url" value={form.officialLink} onChange={(e) => setField('officialLink', e.target.value)} placeholder="https://" className={inputCls} />
                  </Field>
                  <Field label="YouTube guide link">
                    <input type="url" value={form.youtubeLink} onChange={(e) => setField('youtubeLink', e.target.value)} placeholder="https://youtube.com/..." className={inputCls} />
                  </Field>
                </div>

                <span className="block text-sm font-semibold text-secondary-900 mb-1.5">Cover image</span>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="w-full sm:w-56 aspect-[4/3] rounded-xl overflow-hidden bg-secondary-100 border border-secondary-200 shrink-0">
                    {form.coverImage ? (
                      <Thumb src={form.coverImage} className="w-full h-full" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-secondary-400"><ImageIcon className="w-8 h-8 mb-1" /><span className="text-xs">No image</span></div>
                    )}
                  </div>
                  <div className="flex-1 space-y-3">
                    <input ref={fileRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-50 hover:bg-primary-100 text-primary-700 text-sm font-semibold disabled:opacity-60">
                        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                        {uploading ? 'Uploading...' : form.coverImage ? 'Replace image' : 'Upload image'}
                      </button>
                      {form.coverImage && (
                        <button type="button" onClick={() => setField('coverImage', '')} className="px-4 py-2.5 rounded-xl border border-secondary-200 text-sm font-semibold text-secondary-600 hover:bg-secondary-50">Remove</button>
                      )}
                    </div>
                    <input type="url" value={form.coverImage} onChange={(e) => setField('coverImage', e.target.value)} placeholder="or paste an image link" className={inputCls} aria-label="Cover image link" />
                  </div>
                </div>
              </section>
            </div>

            {/* footer */}
            <div className="bg-white border-t border-secondary-100 px-5 sm:px-8 py-4 flex items-center justify-end gap-3">
              <button type="button" onClick={() => closePanel()} className="px-5 py-3 rounded-xl border border-secondary-200 text-sm font-semibold text-secondary-700 hover:bg-secondary-50">Cancel</button>
              <button type="submit" disabled={saving || uploading} className="px-7 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold disabled:opacity-60 inline-flex items-center gap-2 shadow-sm">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {saving ? 'Saving...' : form.status === 'PUBLISHED' ? (editing ? 'Save and publish' : 'Publish') : form.status === 'DRAFT' ? 'Save draft' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {confirmItem && (
        <ConfirmDialog
          title="Archive this opportunity?"
          message={`"${confirmItem.title}" will disappear from the website. You can restore it later.`}
          confirmText="Archive"
          busy={busy.has(confirmItem.id)}
          onConfirm={archive}
          onCancel={() => setConfirmItem(null)}
        />
      )}
    </div>
  );
}