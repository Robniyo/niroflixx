import { useState, useEffect, useMemo } from 'react';
import {
  UserPlus, Search, X, Ban, CheckCircle, UserX, RotateCcw, Trash2, Lock, Eye, EyeOff, Copy,
  Loader2, AlertCircle, ChevronLeft, ChevronRight, Wand2, ShieldCheck,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

/* ----------------------------- config ----------------------------- */

type AdminUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  role: string;
  status: string;
  lastLogin?: string | null;
  createdAt?: string;
};

const ROLE_LABEL: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Admin',
  CONTENT_MANAGER: 'Content Manager',
  INSTRUCTOR: 'Instructor',
  CANDIDATE: 'Candidate',
  USER: 'User',
};

const ROLE_STYLE: Record<string, string> = {
  SUPER_ADMIN: 'bg-red-50 text-red-700',
  ADMIN: 'bg-primary-50 text-primary-700',
  CONTENT_MANAGER: 'bg-violet-50 text-violet-700',
  INSTRUCTOR: 'bg-cyan-50 text-cyan-700',
  CANDIDATE: 'bg-amber-50 text-amber-700',
  USER: 'bg-secondary-100 text-secondary-600',
};

const STATUS_LABEL: Record<string, string> = { ACTIVE: 'Active', SUSPENDED: 'Suspended', DELETED: 'Removed' };
const STATUS_STYLE: Record<string, string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700',
  SUSPENDED: 'bg-amber-50 text-amber-700',
  DELETED: 'bg-secondary-100 text-secondary-500',
};

const TEAM_ROLES = ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'];
const PAGE_SIZE = 10;

const inputCls =
  'w-full px-3.5 py-2.5 bg-white border border-secondary-200 rounded-xl text-sm text-secondary-900 placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-600 transition-colors';

/* ----------------------------- helpers ----------------------------- */

// These mirror the server rules so the buttons match what is allowed.
// The server checks everything again, so these only decide what to show.
const canManage = (actorId: string | undefined, actorRole: string | undefined, target: AdminUser) => {
  if (target.role === 'SUPER_ADMIN') return false;
  if (target.id === actorId) return false;
  if (actorRole === 'SUPER_ADMIN') return true;
  if (actorRole === 'ADMIN') return target.role !== 'ADMIN';
  return false;
};

const protectedReason = (actorId: string | undefined, target: AdminUser) => {
  if (target.role === 'SUPER_ADMIN') return 'The Super Admin account is protected';
  if (target.id === actorId) return 'This is your own account';
  return 'Only the Super Admin can manage Admins';
};

const roleChoices = (actorRole: string | undefined, current: string) => {
  const base = actorRole === 'SUPER_ADMIN' ? ['USER', 'CONTENT_MANAGER', 'ADMIN'] : ['USER', 'CONTENT_MANAGER'];
  return base.includes(current) ? base : [current, ...base];
};

const errMsg = (err: any, fallback: string) => {
  if (!err?.response) return 'Cannot reach the server. Check your internet and try again.';
  if (err.response.status === 401) return 'Your session expired. Please sign in again.';
  return err.response.data?.message || `${fallback} (error ${err.response.status})`;
};

const initials = (u: AdminUser) => `${u.firstName?.[0] || ''}${u.lastName?.[0] || ''}`.toUpperCase() || '?';

const formatDate = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Never';

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const generatePassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = new Uint32Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
};

/* ----------------------------- small components ----------------------------- */

function Badge({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${className}`}>{children}</span>;
}

function IconBtn({
  label, onClick, disabled, tone = 'default', children,
}: { label: string; onClick: () => void; disabled?: boolean; tone?: 'default' | 'danger' | 'success'; children: React.ReactNode }) {
  const tones = {
    default: 'text-secondary-500 hover:bg-secondary-100 hover:text-secondary-900',
    danger: 'text-secondary-500 hover:bg-red-50 hover:text-red-600',
    success: 'text-secondary-500 hover:bg-emerald-50 hover:text-emerald-600',
  };
  return (
    <button type="button" title={label} aria-label={label} onClick={onClick} disabled={disabled} className={`p-2 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${tones[tone]}`}>
      {children}
    </button>
  );
}

function Confirm({
  title, message, confirmText, danger, mustType, busy, onConfirm, onCancel,
}: {
  title: string; message: string; confirmText: string; danger?: boolean; mustType?: string; busy: boolean;
  onConfirm: () => void; onCancel: () => void;
}) {
  const [typed, setTyped] = useState('');
  const locked = !!mustType && typed.trim().toLowerCase() !== mustType.toLowerCase();
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-secondary-900/50" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <div className={`w-11 h-11 rounded-full flex items-center justify-center mb-4 ${danger ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}><AlertCircle className="w-5 h-5" /></div>
        <h3 className="font-bold text-lg text-secondary-900">{title}</h3>
        <p className="text-sm text-secondary-500 mt-1.5">{message}</p>
        {mustType && (
          <label className="block mt-4">
            <span className="block text-xs text-secondary-500 mb-1.5">To confirm, type <strong className="text-secondary-900">{mustType}</strong></span>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} className={inputCls} autoFocus />
          </label>
        )}
        <div className="flex gap-3 mt-6">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl border border-secondary-200 text-sm font-semibold text-secondary-700 hover:bg-secondary-50">Cancel</button>
          <button
            onClick={onConfirm}
            disabled={busy || locked}
            className={`flex-1 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50 inline-flex items-center justify-center gap-2 ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-600 hover:bg-amber-700'}`}
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />} {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- page ----------------------------- */

export default function AdminUsersPage() {
  const { user: me } = useAuth();
  const myRole = me?.role as string | undefined;
  const isSuper = myRole === 'SUPER_ADMIN';

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('VISIBLE');
  const [page, setPage] = useState(1);

  const [busy, setBusy] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState<{ kind: 'suspend' | 'remove' | 'permanent'; user: AdminUser } | null>(null);

  // add-user modal
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', role: 'USER' });
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [created, setCreated] = useState<{ name: string; email: string; password: string; role: string } | null>(null);

  /* ---------- data ---------- */

  const fetchUsers = async (showSkeleton = true) => {
    if (showSkeleton) setLoading(true);
    setLoadError('');
    try {
      const r = await api.get('/admin/users');
      setUsers(r.data.data || []);
    } catch (err: any) {
      console.error('Load users failed', err?.response?.status, err?.response?.data);
      setLoadError(errMsg(err, 'Failed to load users'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);
  useEffect(() => setPage(1), [search, roleFilter, statusFilter]);

  const counts = useMemo(() => {
    const live = users.filter((u) => u.status !== 'DELETED');
    return {
      total: live.length,
      active: live.filter((u) => u.status === 'ACTIVE').length,
      suspended: live.filter((u) => u.status === 'SUSPENDED').length,
      team: live.filter((u) => TEAM_ROLES.includes(u.role)).length,
    };
  }, [users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter === 'VISIBLE' && u.status === 'DELETED') return false;
      if (['ACTIVE', 'SUSPENDED', 'DELETED'].includes(statusFilter) && u.status !== statusFilter) return false;
      if (roleFilter === 'TEAM' && !TEAM_ROLES.includes(u.role)) return false;
      if (!['ALL', 'TEAM'].includes(roleFilter) && u.role !== roleFilter) return false;
      if (q && !`${u.firstName} ${u.lastName} ${u.email} ${u.phone || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [users, search, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  /* ---------- actions ---------- */

  const mergeUser = (updated: Partial<AdminUser> & { id: string }) =>
    setUsers((list) => list.map((u) => (u.id === updated.id ? { ...u, ...updated } : u)));

  const run = async (id: string, request: () => Promise<any>, okMsg: string) => {
    setBusy((b) => new Set(b).add(id));
    try {
      const r = await request();
      if (r?.data?.data?.id) mergeUser(r.data.data);
      toast.success(okMsg);
      return true;
    } catch (err: any) {
      console.error('User action failed', err?.response?.status, err?.response?.data);
      toast.error(errMsg(err, 'Something went wrong'), { duration: 6000 });
      return false;
    } finally {
      setBusy((b) => { const n = new Set(b); n.delete(id); return n; });
    }
  };

  const changeRole = (u: AdminUser, role: string) => {
    if (role === u.role) return;
    run(u.id, () => api.patch(`/admin/users/${u.id}/role`, { role }), `${u.firstName} is now ${ROLE_LABEL[role] || role}`);
  };

  const reactivate = (u: AdminUser) =>
    run(u.id, () => api.patch(`/admin/users/${u.id}/status`, { status: 'ACTIVE' }), `${u.firstName}'s account is active again`);

  const doConfirm = async () => {
    if (!confirm) return;
    const { kind, user: u } = confirm;
    let ok = false;
    if (kind === 'suspend') ok = await run(u.id, () => api.patch(`/admin/users/${u.id}/status`, { status: 'SUSPENDED' }), `${u.firstName} was suspended`);
    if (kind === 'remove') ok = await run(u.id, () => api.delete(`/admin/users/${u.id}`), `${u.firstName}'s account was removed`);
    if (kind === 'permanent') {
      ok = await run(u.id, () => api.delete(`/admin/users/${u.id}/permanent`), 'The account was deleted permanently');
      if (ok) setUsers((list) => list.filter((x) => x.id !== u.id));
    }
    if (ok) setConfirm(null);
  };

  /* ---------- add user ---------- */

  const openAdd = () => {
    setForm({ firstName: '', lastName: '', email: '', phone: '', password: generatePassword(), role: 'USER' });
    setShowPw(true);
    setFormError('');
    setAddOpen(true);
  };

  const submitAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!form.firstName.trim() || !form.lastName.trim()) return setFormError('Please enter the first and last name.');
    if (!isEmail(form.email.trim())) return setFormError('Please enter a valid email address.');
    if (form.password.length < 8) return setFormError('The password must be at least 8 characters long.');

    setSaving(true);
    try {
      const r = await api.post('/admin/users', {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        role: form.role,
      });
      setUsers((list) => [r.data.data, ...list]);
      setCreated({ name: `${form.firstName.trim()} ${form.lastName.trim()}`, email: form.email.trim(), password: form.password, role: form.role });
      setAddOpen(false);
    } catch (err: any) {
      console.error('Create user failed', err?.response?.status, err?.response?.data);
      setFormError(errMsg(err, 'Could not create the user'));
    } finally {
      setSaving(false);
    }
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied');
    } catch {
      toast.error('Could not copy. Please select and copy it by hand.');
    }
  };

  /* ---------- row pieces ---------- */

  const RoleCell = ({ u }: { u: AdminUser }) => {
    const allowed = canManage(me?.id, myRole, u) && u.status !== 'DELETED';
    if (!allowed) return <Badge className={ROLE_STYLE[u.role] || ROLE_STYLE.USER}>{ROLE_LABEL[u.role] || u.role}</Badge>;
    return (
      <select
        value={u.role}
        disabled={busy.has(u.id)}
        onChange={(e) => changeRole(u, e.target.value)}
        aria-label={`Role for ${u.firstName} ${u.lastName}`}
        className="px-3 py-1.5 bg-secondary-50 border border-secondary-200 rounded-lg text-sm font-medium text-secondary-700 disabled:opacity-50"
      >
        {roleChoices(myRole, u.role).map((r) => <option key={r} value={r}>{ROLE_LABEL[r] || r}</option>)}
      </select>
    );
  };

  const Actions = ({ u }: { u: AdminUser }) => {
    if (!canManage(me?.id, myRole, u)) {
      return (
        <span title={protectedReason(me?.id, u)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary-400 px-2">
          <Lock className="w-3.5 h-3.5" /> Protected
        </span>
      );
    }
    const b = busy.has(u.id);
    if (u.status === 'DELETED') {
      return (
        <div className="flex items-center">
          <IconBtn label="Restore account" onClick={() => reactivate(u)} disabled={b} tone="success"><RotateCcw className="w-4 h-4" /></IconBtn>
          {isSuper && <IconBtn label="Delete permanently" onClick={() => setConfirm({ kind: 'permanent', user: u })} disabled={b} tone="danger"><Trash2 className="w-4 h-4" /></IconBtn>}
        </div>
      );
    }
    return (
      <div className="flex items-center">
        {u.status === 'SUSPENDED' ? (
          <IconBtn label="Reactivate" onClick={() => reactivate(u)} disabled={b} tone="success"><CheckCircle className="w-4 h-4" /></IconBtn>
        ) : (
          <IconBtn label="Suspend" onClick={() => setConfirm({ kind: 'suspend', user: u })} disabled={b}><Ban className="w-4 h-4" /></IconBtn>
        )}
        <IconBtn label="Remove account" onClick={() => setConfirm({ kind: 'remove', user: u })} disabled={b} tone="danger"><UserX className="w-4 h-4" /></IconBtn>
      </div>
    );
  };

  const statCards = [
    { label: 'Users', value: counts.total, tone: 'text-secondary-900', on: () => { setStatusFilter('VISIBLE'); setRoleFilter('ALL'); } },
    { label: 'Active', value: counts.active, tone: 'text-emerald-600', on: () => { setStatusFilter('ACTIVE'); setRoleFilter('ALL'); } },
    { label: 'Suspended', value: counts.suspended, tone: 'text-amber-600', on: () => { setStatusFilter('SUSPENDED'); setRoleFilter('ALL'); } },
    { label: 'Team members', value: counts.team, tone: 'text-primary-600', on: () => { setStatusFilter('VISIBLE'); setRoleFilter('TEAM'); } },
  ];

  /* ----------------------------- render ----------------------------- */

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight">Users &amp; Roles</h1>
          <p className="text-secondary-500 mt-1 text-sm">Add people, give them a role, and keep your community safe.</p>
        </div>
        {isSuper && (
          <button onClick={openAdd} className="inline-flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-5 py-3 rounded-xl font-bold shadow-sm transition-colors">
            <UserPlus className="w-5 h-5" /> Add user
          </button>
        )}
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statCards.map((s) => (
          <button key={s.label} onClick={s.on} className="text-left bg-white rounded-2xl border border-secondary-100 p-4 hover:border-secondary-300 transition-colors">
            <p className={`text-2xl font-extrabold leading-none ${s.tone}`}>{s.value}</p>
            <p className="text-sm text-secondary-500 mt-1.5">{s.label}</p>
          </button>
        ))}
      </div>

      {/* rules note */}
      <div className="flex items-start gap-3 bg-primary-50 border border-primary-100 rounded-2xl p-4 text-sm text-primary-900">
        <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-primary-600" />
        <p className="leading-relaxed">
          {isSuper
            ? 'You are the Super Admin. Only you can add users, make someone an Admin, or manage Admins. The Super Admin account itself can never be changed or deleted.'
            : 'You can manage Users and Content Managers. Admins and the Super Admin are protected. Only the Super Admin can change them.'}
        </p>
      </div>

      {/* toolbar */}
      <div className="bg-white rounded-2xl border border-secondary-100 p-3 sm:p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email or phone..." aria-label="Search users" className={`${inputCls} pl-10`} />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Filter by role" className={`${inputCls} lg:w-48`}>
          <option value="ALL">All roles</option>
          <option value="TEAM">Team members</option>
          <option value="USER">Users</option>
          <option value="CONTENT_MANAGER">Content Managers</option>
          <option value="ADMIN">Admins</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status" className={`${inputCls} lg:w-48`}>
          <option value="VISIBLE">Active and suspended</option>
          <option value="ACTIVE">Active only</option>
          <option value="SUSPENDED">Suspended only</option>
          <option value="DELETED">Removed accounts</option>
          <option value="ALL">Everyone</option>
        </select>
      </div>

      {/* list */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-secondary-100 divide-y divide-secondary-50">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 flex items-center gap-4 animate-pulse">
              <div className="w-10 h-10 rounded-full bg-secondary-100" />
              <div className="flex-1 space-y-2"><div className="h-4 bg-secondary-100 rounded w-1/3" /><div className="h-3 bg-secondary-100 rounded w-1/4" /></div>
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="bg-white rounded-2xl border border-red-100 p-10 text-center">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <h3 className="font-bold text-secondary-900">Could not load users</h3>
          <p className="text-sm text-secondary-500 mt-1">{loadError}</p>
          <button onClick={() => fetchUsers()} className="mt-5 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold">Try again</button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-secondary-200 p-12 text-center">
          <p className="font-bold text-secondary-900">No users match your filters</p>
          <button onClick={() => { setSearch(''); setRoleFilter('ALL'); setStatusFilter('VISIBLE'); }} className="mt-4 px-6 py-2.5 border border-secondary-200 rounded-xl font-semibold text-secondary-700 hover:bg-secondary-50">Clear filters</button>
        </div>
      ) : (
        <>
          {/* desktop table */}
          <div className="hidden md:block bg-white rounded-2xl border border-secondary-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-secondary-50 border-b border-secondary-100 text-xs font-semibold text-secondary-500">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Joined / last login</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-50">
                {pageItems.map((u) => (
                  <tr key={u.id} className={`hover:bg-secondary-50/60 transition-colors ${u.status === 'DELETED' ? 'opacity-60' : ''}`}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-10 h-10 shrink-0 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold text-sm">{initials(u)}</span>
                        <div className="min-w-0">
                          <p className="font-semibold text-secondary-900 truncate">{u.firstName} {u.lastName}{u.id === me?.id && <span className="ml-2 text-xs font-medium text-secondary-400">(you)</span>}</p>
                          <p className="text-xs text-secondary-500 truncate">{u.email}</p>
                          {u.phone && <p className="text-xs text-secondary-400">{u.phone}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3"><RoleCell u={u} /></td>
                    <td className="px-5 py-3"><Badge className={STATUS_STYLE[u.status] || STATUS_STYLE.ACTIVE}>{STATUS_LABEL[u.status] || u.status}</Badge></td>
                    <td className="px-5 py-3 text-sm text-secondary-600">
                      <p>{formatDate(u.createdAt)}</p>
                      <p className="text-xs text-secondary-400">Last login: {formatDate(u.lastLogin)}</p>
                    </td>
                    <td className="px-5 py-3"><div className="flex justify-end"><Actions u={u} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* mobile cards */}
          <div className="md:hidden space-y-3">
            {pageItems.map((u) => (
              <div key={u.id} className={`bg-white rounded-2xl border border-secondary-100 p-4 ${u.status === 'DELETED' ? 'opacity-60' : ''}`}>
                <div className="flex items-start gap-3">
                  <span className="w-11 h-11 shrink-0 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold">{initials(u)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-secondary-900">{u.firstName} {u.lastName}{u.id === me?.id && <span className="ml-2 text-xs text-secondary-400">(you)</span>}</p>
                    <p className="text-xs text-secondary-500 break-all">{u.email}</p>
                    {u.phone && <p className="text-xs text-secondary-400">{u.phone}</p>}
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge className={STATUS_STYLE[u.status] || STATUS_STYLE.ACTIVE}>{STATUS_LABEL[u.status] || u.status}</Badge>
                      <RoleCell u={u} />
                    </div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-secondary-50 flex items-center justify-between">
                  <p className="text-xs text-secondary-400">Joined {formatDate(u.createdAt)}</p>
                  <Actions u={u} />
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

      {/* ============================ ADD USER ============================ */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Add user">
          <div className="absolute inset-0 bg-secondary-900/50" onClick={() => !saving && setAddOpen(false)} />
          <form onSubmit={submitAdd} noValidate className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg p-6 sm:p-8 my-8">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-xl font-extrabold text-secondary-900">Add a user</h2>
                <p className="text-sm text-secondary-500 mt-1">The account is active right away.</p>
              </div>
              <button type="button" onClick={() => setAddOpen(false)} aria-label="Close" className="p-2 rounded-full text-secondary-500 hover:bg-secondary-100"><X className="w-5 h-5" /></button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="block"><span className="block text-sm font-semibold text-secondary-900 mb-1.5">First name</span>
                  <input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className={inputCls} autoComplete="off" /></label>
                <label className="block"><span className="block text-sm font-semibold text-secondary-900 mb-1.5">Last name</span>
                  <input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className={inputCls} autoComplete="off" /></label>
              </div>
              <label className="block"><span className="block text-sm font-semibold text-secondary-900 mb-1.5">Email</span>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} autoComplete="off" placeholder="name@example.com" /></label>
              <label className="block"><span className="block text-sm font-semibold text-secondary-900 mb-1.5">Phone <span className="text-secondary-400 font-normal">(optional)</span></span>
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} placeholder="+250 ..." /></label>

              <div>
                <span className="block text-sm font-semibold text-secondary-900 mb-1.5">Password</span>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input type={showPw ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={`${inputCls} pr-11`} autoComplete="new-password" />
                    <button type="button" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-secondary-400 hover:text-secondary-700">
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <button type="button" onClick={() => { setForm({ ...form, password: generatePassword() }); setShowPw(true); }} title="Generate a strong password" aria-label="Generate a strong password" className="px-3 rounded-xl border border-secondary-200 text-secondary-600 hover:bg-secondary-50"><Wand2 className="w-4 h-4" /></button>
                </div>
                <p className="text-xs text-secondary-500 mt-1.5">At least 8 characters. We do not email it, so you will see it once after creating the account.</p>
              </div>

              <div>
                <span className="block text-sm font-semibold text-secondary-900 mb-1.5">Role</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { v: 'USER', l: 'User', d: 'Normal member' },
                    { v: 'CONTENT_MANAGER', l: 'Content Manager', d: 'Publishes content' },
                    { v: 'ADMIN', l: 'Admin', d: 'Manages the site' },
                  ].map((r) => {
                    const active = form.role === r.v;
                    return (
                      <button key={r.v} type="button" onClick={() => setForm({ ...form, role: r.v })} aria-pressed={active}
                        className={`text-left rounded-xl border p-3 transition-colors ${active ? 'border-primary-600 bg-primary-50 ring-2 ring-primary-100' : 'border-secondary-200 hover:border-secondary-300'}`}>
                        <p className={`text-sm font-bold ${active ? 'text-primary-700' : 'text-secondary-900'}`}>{r.l}</p>
                        <p className="text-xs text-secondary-500 mt-0.5">{r.d}</p>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-secondary-500 mt-1.5">There can only be one Super Admin, so that role cannot be given.</p>
              </div>

              {formError && (
                <div role="alert" className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-800 rounded-xl p-3.5 text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" /> <span>{formError}</span>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button type="button" onClick={() => setAddOpen(false)} disabled={saving} className="flex-1 py-3 rounded-xl border border-secondary-200 text-sm font-semibold text-secondary-700 hover:bg-secondary-50">Cancel</button>
              <button type="submit" disabled={saving} className="flex-1 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />} {saving ? 'Creating...' : 'Create user'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================ CREATED ============================ */}
      {created && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="User created">
          <div className="absolute inset-0 bg-secondary-900/50" />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8">
            <span className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4"><CheckCircle className="w-7 h-7" /></span>
            <h2 className="text-xl font-extrabold text-secondary-900 text-center">{created.name} was added</h2>
            <p className="text-sm text-secondary-500 text-center mt-1">Role: {ROLE_LABEL[created.role] || created.role}. Share these details with them yourself.</p>
            <div className="mt-5 bg-secondary-50 border border-secondary-100 rounded-2xl p-4 space-y-3 text-sm">
              {[{ l: 'Email', v: created.email }, { l: 'Password', v: created.password }].map((row) => (
                <div key={row.l} className="flex items-center justify-between gap-3">
                  <div className="min-w-0"><p className="text-xs text-secondary-500">{row.l}</p><p className="font-mono font-semibold text-secondary-900 break-all">{row.v}</p></div>
                  <button type="button" onClick={() => copy(row.v)} aria-label={`Copy ${row.l}`} className="p-2 rounded-lg text-secondary-500 hover:bg-white shrink-0"><Copy className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
            <p className="text-xs text-amber-700 bg-amber-50 rounded-xl p-3 mt-4">This password is shown only now. Copy it before you close this window. They can reset it later with "Forgot password".</p>
            <button onClick={() => setCreated(null)} className="w-full mt-5 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold">Done</button>
          </div>
        </div>
      )}

      {/* ============================ CONFIRM ============================ */}
      {confirm && (
        <Confirm
          title={confirm.kind === 'suspend' ? 'Suspend this account?' : confirm.kind === 'remove' ? 'Remove this account?' : 'Delete permanently?'}
          message={
            confirm.kind === 'suspend'
              ? `${confirm.user.firstName} ${confirm.user.lastName} will be signed out and will not be able to sign in until you reactivate the account.`
              : confirm.kind === 'remove'
              ? `${confirm.user.firstName} ${confirm.user.lastName} will be signed out and lose access. Their data is kept, and you can restore the account later.`
              : `This erases ${confirm.user.firstName} ${confirm.user.lastName} and all of their data (applications, saved items, notifications and more). This cannot be undone.`
          }
          confirmText={confirm.kind === 'suspend' ? 'Suspend' : confirm.kind === 'remove' ? 'Remove' : 'Delete forever'}
          danger={confirm.kind !== 'suspend'}
          mustType={confirm.kind === 'permanent' ? confirm.user.email : undefined}
          busy={busy.has(confirm.user.id)}
          onConfirm={doConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}