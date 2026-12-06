import { useState, useEffect, useMemo } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Briefcase, Settings, LogOut, ArrowRight, LayoutDashboard, Search, Bell, MapPin, Calendar,
  Menu, X, GraduationCap, Award, Trophy, Building2, BookOpen, Banknote, Bookmark, Clock,
  MessageCircle, Video, Compass,
} from 'lucide-react';
import api from '../services/api';

/* ----------------------------- helpers ----------------------------- */

const SAVED_KEY = 'fs_saved_opportunities'; // same key used by the detail page

const pretty = (t?: string) =>
  t ? t.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : 'Opportunity';

const daysLeft = (deadline?: string): number | null => {
  if (!deadline) return null;
  const d = new Date(deadline).getTime();
  if (Number.isNaN(d)) return null;
  return Math.ceil((d - Date.now()) / 86400000);
};

const formatDate = (d?: string) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Open';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};

const readSaved = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
  } catch {
    return [];
  }
};

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/opportunities', label: 'Scholarships', icon: Briefcase },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const QUICK = [
  { label: 'Scholarships', icon: GraduationCap, to: '/opportunities?type=SCHOLARSHIP' },
  { label: 'Admissions', icon: BookOpen, to: '/opportunities?type=ADMISSION' },
  { label: 'Internships', icon: Briefcase, to: '/opportunities?type=INTERNSHIP' },
  { label: 'Jobs', icon: Building2, to: '/opportunities?type=JOB' },
  { label: 'Fellowships', icon: Award, to: '/opportunities?type=FELLOWSHIP' },
  { label: 'Grants', icon: Banknote, to: '/opportunities?type=GRANT' },
  { label: 'Competitions', icon: Trophy, to: '/opportunities?type=COMPETITION' },
];

function Cover({ opp, className = '' }: { opp: any; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!opp.coverImage || failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-100 ${className}`}>
        <GraduationCap className="w-9 h-9 text-primary-600/40" />
      </div>
    );
  }
  return <img src={opp.coverImage} alt={opp.title} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}

function DeadlineBadge({ deadline }: { deadline?: string }) {
  const left = daysLeft(deadline);
  if (left === null) {
    return <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full"><Clock className="w-3.5 h-3.5" /> Open</span>;
  }
  if (left < 0) {
    return <span className="inline-flex items-center gap-1 text-xs font-semibold text-secondary-500 bg-secondary-100 px-2.5 py-1 rounded-full"><Clock className="w-3.5 h-3.5" /> Closed</span>;
  }
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${left <= 7 ? 'text-red-700 bg-red-50' : 'text-amber-700 bg-amber-50'}`}>
      <Clock className="w-3.5 h-3.5" />
      {left === 0 ? 'Closes today' : `${left} day${left === 1 ? '' : 's'} left`}
    </span>
  );
}

function SideNav({ onNavigate, onLogout }: { onNavigate?: () => void; onLogout: () => void }) {
  const { pathname } = useLocation();
  return (
    <>
      <div className="p-5 border-b border-secondary-100 flex items-center gap-2">
        <img src="/flogo.png" alt="Future Scholars" className="h-8 w-auto" />
        <span className="text-lg font-bold text-secondary-900">Future Scholars</span>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {NAV.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-colors ${
                active ? 'font-semibold bg-primary-50 text-primary-700' : 'font-medium text-secondary-600 hover:bg-secondary-50'
              }`}
            >
              <Icon className="w-5 h-5" /> {label}
            </Link>
          );
        })}
        <Link to="/" onClick={onNavigate} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-secondary-600 hover:bg-secondary-50 transition-colors">
          <Compass className="w-5 h-5" /> Back to website
        </Link>
      </nav>
      <div className="p-4 border-t border-secondary-100">
        <button onClick={onLogout} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-danger hover:bg-danger-light/30 transition-colors">
          <LogOut className="w-5 h-5" /> Sign out
        </button>
      </div>
    </>
  );
}

/* ----------------------------- page ----------------------------- */

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [query, setQuery] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savedItems, setSavedItems] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    api
      .get('/opportunities', { params: { status: 'PUBLISHED', limit: 12 } })
      .then((r) => setOpportunities(r.data.data || []))
      .catch(() => setOpportunities([]))
      .finally(() => setFetching(false));
  }, [user]);

  // saved opportunities (stored on this device by the detail page's Save button)
  useEffect(() => {
    if (!user) return;
    const ids = readSaved();
    setSavedIds(ids);
    let cancelled = false;
    Promise.all(
      ids.slice(-3).reverse().map((sid) =>
        api.get(`/opportunities/${sid}`).then((r) => r.data.data).catch(() => null)
      )
    ).then((list) => !cancelled && setSavedItems(list.filter(Boolean)));
    return () => {
      cancelled = true;
    };
  }, [user]);

  // close the drawer on Escape
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);

  const closingSoon = useMemo(
    () =>
      opportunities
        .filter((o) => {
          const d = daysLeft(o.deadline);
          return d !== null && d >= 0 && d <= 30;
        })
        .sort((a, b) => (daysLeft(a.deadline) ?? 0) - (daysLeft(b.deadline) ?? 0))
        .slice(0, 4),
    [opportunities]
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;

  const handleLogout = async () => {
    try { await logout(); } catch (e) {}
    window.location.href = '/';
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/opportunities?q=${encodeURIComponent(q)}` : '/opportunities');
  };

  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}` || 'U';

  return (
    <div className="flex h-screen bg-secondary-50 overflow-hidden font-sans">
      {/* DESKTOP SIDEBAR */}
      <aside className="w-64 bg-white border-r border-secondary-100 hidden lg:flex flex-col">
        <SideNav onLogout={handleLogout} />
      </aside>

      {/* MOBILE DRAWER */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-secondary-900/50" onClick={() => setDrawer(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 max-w-[85%] bg-white flex flex-col shadow-2xl">
            <button onClick={() => setDrawer(false)} aria-label="Close menu" className="absolute top-4 right-4 p-2 rounded-full text-secondary-500 hover:bg-secondary-100">
              <X className="w-5 h-5" />
            </button>
            <SideNav onNavigate={() => setDrawer(false)} onLogout={handleLogout} />
          </aside>
        </div>
      )}

      {/* MAIN */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-secondary-100 h-16 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button onClick={() => setDrawer(true)} aria-label="Open menu" className="lg:hidden p-2 -ml-2 rounded-lg text-secondary-600 hover:bg-secondary-50">
              <Menu className="w-5 h-5" />
            </button>
            <form onSubmit={submitSearch} className="hidden sm:flex items-center gap-2 max-w-md w-full bg-secondary-50 px-4 py-2 rounded-full border border-secondary-100 focus-within:border-primary-600 focus-within:bg-white transition-colors">
              <Search className="w-4 h-4 text-secondary-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search opportunities..."
                aria-label="Search opportunities"
                className="bg-transparent border-none outline-none text-sm w-full"
              />
            </form>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/opportunities" aria-label="Search opportunities" className="sm:hidden p-2 text-secondary-500 hover:bg-secondary-50 rounded-full">
              <Search className="w-5 h-5" />
            </Link>
            <button aria-label="Notifications" className="p-2 text-secondary-500 hover:bg-secondary-50 rounded-full">
              <Bell className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 pl-3 border-l border-secondary-100">
              <div className="w-9 h-9 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold text-sm">{initials}</div>
              <div className="hidden md:block">
                <p className="text-sm font-semibold text-secondary-900 leading-tight">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-secondary-500">Student</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            {/* WELCOME */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 to-primary-700 text-white p-6 sm:p-8">
              <div aria-hidden className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
              <div aria-hidden className="absolute -bottom-20 right-24 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
              <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {greeting()}, {user?.firstName} 👋
                  </h1>
                  <p className="text-white/80 mt-2 max-w-lg">Find your next scholarship opportunity and apply before the deadline.</p>
                </div>
                <Link to="/opportunities" className="inline-flex items-center justify-center gap-2 bg-white text-primary-700 font-bold px-6 py-3 rounded-full hover:bg-primary-50 transition-colors self-start md:self-auto">
                  Browse opportunities <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </section>

            {/* STATS */}
            <section className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-secondary-100 p-5 flex items-center gap-4">
                <span className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0"><Bookmark className="w-6 h-6" /></span>
                <div>
                  <p className="text-2xl font-extrabold text-secondary-900 leading-none">{savedIds.length}</p>
                  <p className="text-sm text-secondary-500 mt-1">Saved</p>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-secondary-100 p-5 flex items-center gap-4">
                <span className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0"><Clock className="w-6 h-6" /></span>
                <div>
                  <p className="text-2xl font-extrabold text-secondary-900 leading-none">{closingSoon.length}</p>
                  <p className="text-sm text-secondary-500 mt-1">Closing in 30 days</p>
                </div>
              </div>
              <Link to="/opportunities" className="col-span-2 lg:col-span-1 bg-white rounded-2xl border border-secondary-100 p-5 flex items-center gap-4 hover:shadow-md transition-shadow group">
                <span className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"><Compass className="w-6 h-6" /></span>
                <div className="flex-1">
                  <p className="font-bold text-secondary-900">Explore everything</p>
                  <p className="text-sm text-secondary-500">Search and filter all listings</p>
                </div>
                <ArrowRight className="w-5 h-5 text-secondary-400 group-hover:translate-x-1 transition-transform" />
              </Link>
            </section>

            {/* QUICK BROWSE */}
            <section>
              <h2 className="text-lg font-bold text-secondary-900 mb-3">Browse by type</h2>
              <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {QUICK.map(({ label, icon: Icon, to }) => (
                  <Link key={label} to={to} className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-secondary-200 text-sm font-semibold text-secondary-700 hover:border-primary-600 hover:text-primary-600 transition-colors">
                    <Icon className="w-4 h-4" /> {label}
                  </Link>
                ))}
              </div>
            </section>

            {/* SAVED + CLOSING SOON */}
            {(savedItems.length > 0 || closingSoon.length > 0) && (
              <section className="grid lg:grid-cols-2 gap-6">
                {savedItems.length > 0 && (
                  <div className="bg-white rounded-2xl border border-secondary-100 p-5">
                    <h2 className="text-lg font-bold text-secondary-900 mb-3 flex items-center gap-2"><Bookmark className="w-5 h-5 text-primary-600" /> Your saved</h2>
                    <div className="space-y-1">
                      {savedItems.map((o) => (
                        <Link key={o.id} to={`/opportunities/${o.id}`} className="group flex items-center gap-3 p-2 rounded-xl hover:bg-primary-50/60 transition-colors">
                          <div className="w-14 h-14 rounded-lg overflow-hidden bg-secondary-100 shrink-0"><Cover opp={o} className="w-full h-full" /></div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-sm text-secondary-900 line-clamp-1 group-hover:text-primary-600 transition-colors">{o.title}</h3>
                            <p className="text-xs text-secondary-500 line-clamp-1">{o.organization || pretty(o.type)}</p>
                          </div>
                          <DeadlineBadge deadline={o.deadline} />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {closingSoon.length > 0 && (
                  <div className="bg-gradient-to-br from-amber-50 to-white rounded-2xl border border-amber-100 p-5">
                    <h2 className="text-lg font-bold text-secondary-900 mb-3 flex items-center gap-2"><Clock className="w-5 h-5 text-amber-600" /> Closing soon</h2>
                    <div className="space-y-1">
                      {closingSoon.map((o) => (
                        <Link key={o.id} to={`/opportunities/${o.id}`} className="group flex items-center gap-3 p-2 rounded-xl hover:bg-white transition-colors">
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-sm text-secondary-900 line-clamp-1 group-hover:text-primary-600 transition-colors">{o.title}</h3>
                            <p className="text-xs text-secondary-500 line-clamp-1">{o.organization || pretty(o.type)}</p>
                          </div>
                          <DeadlineBadge deadline={o.deadline} />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* FEATURED */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-secondary-900">Featured opportunities</h2>
                <Link to="/opportunities" className="text-primary-600 font-medium text-sm hover:underline flex items-center gap-1">
                  View all <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {fetching ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="bg-white rounded-2xl border border-secondary-100 overflow-hidden animate-pulse">
                      <div className="h-44 bg-secondary-100" />
                      <div className="p-5 space-y-3"><div className="h-4 bg-secondary-100 rounded w-5/6" /><div className="h-3 bg-secondary-100 rounded w-1/2" /></div>
                    </div>
                  ))}
                </div>
              ) : opportunities.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-secondary-200 text-secondary-500">No opportunities found yet. Check back soon.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {opportunities.slice(0, 6).map((opp) => (
                    <Link to={`/opportunities/${opp.id}`} key={opp.id} className="group bg-white rounded-2xl border border-secondary-100 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600">
                      <div className="relative h-44 w-full bg-secondary-100 overflow-hidden">
                        <Cover opp={opp} className="w-full h-full group-hover:scale-105 transition-transform duration-500" />
                        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full text-[11px] font-bold text-primary-700 shadow-sm">{pretty(opp.type)}</span>
                      </div>
                      <div className="p-5 flex flex-col flex-1">
                        <h3 className="font-bold text-base text-secondary-900 leading-snug group-hover:text-primary-600 transition-colors line-clamp-2">{opp.title}</h3>
                        {opp.organization && <p className="text-sm text-secondary-500 mt-1 line-clamp-1">{opp.organization}</p>}
                        <div className="mt-auto pt-4 flex items-center justify-between gap-2 text-sm text-secondary-600">
                          <span className="flex items-center gap-1.5 min-w-0"><MapPin className="w-4 h-4 text-secondary-400 shrink-0" /><span className="truncate">{opp.country || 'Global'}</span></span>
                          <DeadlineBadge deadline={opp.deadline} />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* COMMUNITY */}
            <section className="bg-secondary-900 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="text-white">
                <h2 className="font-bold text-lg">Join our community</h2>
                <p className="text-secondary-400 text-sm">Get alerts on new scholarships.</p>
              </div>
              <div className="flex gap-3">
                <a href="https://chat.whatsapp.com/IfZ4GF2gkYDCiFWrnuXFgp" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors">
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </a>
                <a href="https://www.youtube.com/@FUTURESCHOLAR_S" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-colors">
                  <Video className="w-4 h-4" /> YouTube
                </a>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}