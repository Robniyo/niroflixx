import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search, MapPin, Calendar, Briefcase, GraduationCap, Award, Trophy, BookOpen,
  Banknote, LayoutGrid, List, X, Clock, Globe2, SlidersHorizontal, ArrowRight,
} from 'lucide-react';
import api from '../services/api';
import Seo from '../components/Seo';

/* ----------------------------- config ----------------------------- */

const TYPES = ['SCHOLARSHIP', 'ADMISSION', 'INTERNSHIP', 'JOB', 'COMPETITION', 'GRANT', 'FELLOWSHIP'];

const TYPE_ICONS: Record<string, any> = {
  SCHOLARSHIP: GraduationCap,
  ADMISSION: BookOpen,
  INTERNSHIP: Briefcase,
  JOB: Briefcase,
  COMPETITION: Trophy,
  GRANT: Banknote,
  FELLOWSHIP: Award,
};

const LEVELS = [
  { value: 'Undergraduate', label: 'Undergraduate' },
  { value: 'Master', label: 'Masters' },
  { value: 'PhD', label: 'PhD' },
];

const QUICK_COUNTRIES = ['China', 'Rwanda', 'USA', 'UK', 'Canada', 'Germany'];

const PAGE_SIZE = 12;

/* ----------------------------- helpers ----------------------------- */

const pretty = (t?: string) =>
  t ? t.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : 'Opportunity';

const daysLeft = (deadline?: string): number | null => {
  if (!deadline) return null;
  const d = new Date(deadline).getTime();
  if (Number.isNaN(d)) return null;
  return Math.ceil((d - Date.now()) / 86400000);
};

const isClosed = (o: any) =>
  o.computedStatus === 'CLOSED' || (daysLeft(o.deadline) !== null && (daysLeft(o.deadline) as number) < 0);

const formatDate = (d?: string) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Open';

function DeadlineBadge({ opp }: { opp: any }) {
  const left = daysLeft(opp.deadline);
  if (isClosed(opp)) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-secondary-500 bg-secondary-100 px-2.5 py-1 rounded-full">
        <Clock className="w-3.5 h-3.5" /> Closed
      </span>
    );
  }
  if (left === null) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
        <Clock className="w-3.5 h-3.5" /> Open
      </span>
    );
  }
  const urgent = left <= 7;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${urgent ? 'text-red-700 bg-red-50' : 'text-amber-700 bg-amber-50'}`}>
      <Clock className="w-3.5 h-3.5" />
      {left === 0 ? 'Closes today' : `${left} day${left === 1 ? '' : 's'} left`}
    </span>
  );
}

function Cover({ opp, className = '' }: { opp: any; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!opp.coverImage || failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-100 ${className}`}>
        <GraduationCap className="w-10 h-10 text-primary-600/40" />
      </div>
    );
  }
  return <img src={opp.coverImage} alt={opp.title} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}

/* ----------------------------- cards ----------------------------- */

function GridCard({ opp }: { opp: any }) {
  const closed = isClosed(opp);
  return (
    <Link
      to={`/opportunities/${opp.id}`}
      className={`group bg-white rounded-2xl border border-secondary-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 ${closed ? 'opacity-80' : ''}`}
    >
      <div className="relative h-52 w-full overflow-hidden bg-secondary-100">
        <Cover opp={opp} className={`w-full h-full group-hover:scale-105 transition-transform duration-500 ${closed ? 'grayscale-[40%]' : ''}`} />
        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full text-[11px] font-bold text-primary-700 shadow-sm">
          {pretty(opp.type)}
        </span>
        {opp.educationLevel && (
          <span className="absolute top-3 right-3 bg-secondary-900/80 backdrop-blur-sm px-3 py-1 rounded-full text-[11px] font-semibold text-white">
            {opp.educationLevel}
          </span>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-lg text-secondary-900 leading-snug group-hover:text-primary-600 transition-colors line-clamp-2">
          {opp.title}
        </h3>
        {opp.organization && <p className="text-sm text-secondary-500 mt-1.5 line-clamp-1">{opp.organization}</p>}
        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-sm text-secondary-600 min-w-0">
            <MapPin className="w-4 h-4 text-secondary-400 shrink-0" />
            <span className="truncate">{opp.country || 'Global'}</span>
          </span>
          <DeadlineBadge opp={opp} />
        </div>
      </div>
    </Link>
  );
}

function ListCard({ opp }: { opp: any }) {
  const closed = isClosed(opp);
  return (
    <Link
      to={`/opportunities/${opp.id}`}
      className={`group bg-white rounded-2xl border border-secondary-100 overflow-hidden hover:shadow-lg transition-all flex flex-col sm:flex-row focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 ${closed ? 'opacity-80' : ''}`}
    >
      <div className="relative sm:w-56 h-44 sm:h-auto shrink-0 overflow-hidden bg-secondary-100">
        <Cover opp={opp} className="w-full h-full group-hover:scale-105 transition-transform duration-500" />
      </div>
      <div className="p-5 flex flex-col flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-[11px] font-bold">{pretty(opp.type)}</span>
          {opp.educationLevel && <span className="bg-secondary-100 text-secondary-600 px-3 py-1 rounded-full text-[11px] font-semibold">{opp.educationLevel}</span>}
        </div>
        <h3 className="font-bold text-lg text-secondary-900 leading-snug group-hover:text-primary-600 transition-colors line-clamp-2">{opp.title}</h3>
        {opp.organization && <p className="text-sm text-secondary-500 mt-1">{opp.organization}</p>}
        <div className="mt-auto pt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-secondary-600">
          <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-secondary-400" />{opp.country || 'Global'}</span>
          <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-secondary-400" />{formatDate(opp.deadline)}</span>
          <DeadlineBadge opp={opp} />
        </div>
      </div>
    </Link>
  );
}

function Skeleton({ list }: { list: boolean }) {
  return list ? (
    <div className="bg-white rounded-2xl border border-secondary-100 overflow-hidden flex animate-pulse h-40">
      <div className="w-56 bg-secondary-100 hidden sm:block" />
      <div className="p-5 flex-1 space-y-3">
        <div className="h-4 bg-secondary-100 rounded w-1/4" />
        <div className="h-5 bg-secondary-100 rounded w-3/4" />
        <div className="h-4 bg-secondary-100 rounded w-1/2" />
      </div>
    </div>
  ) : (
    <div className="bg-white rounded-2xl border border-secondary-100 overflow-hidden animate-pulse">
      <div className="h-52 bg-secondary-100" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-secondary-100 rounded w-5/6" />
        <div className="h-4 bg-secondary-100 rounded w-2/3" />
        <div className="h-3 bg-secondary-100 rounded w-1/3 mt-6" />
      </div>
    </div>
  );
}

/* ----------------------------- page ----------------------------- */

export default function OpportunitiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // The URL is the single source of truth for filters, so links from the
  // home page, the back button and shared links all work.
  const typeFilter = searchParams.get('type') || '';
  const countryFilter = searchParams.get('dest') || '';
  const levelFilter = searchParams.get('level') || '';
  const search = searchParams.get('q') || '';

  const [searchInput, setSearchInput] = useState(search);
  const [destInput, setDestInput] = useState(countryFilter);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<'newest' | 'deadline'>('newest');
  const [openOnly, setOpenOnly] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [showFilters, setShowFilters] = useState(false);

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setSearchParams(next, { replace: true });
  };

  // keep inputs in sync when the URL changes from outside (links, back button)
  useEffect(() => setSearchInput(search), [search]);
  useEffect(() => setDestInput(countryFilter), [countryFilter]);

  // debounce typing into the URL
  useEffect(() => {
    if (searchInput.trim() === search) return;
    const t = setTimeout(() => update({ q: searchInput.trim() }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);
  useEffect(() => {
    if (destInput.trim() === countryFilter) return;
    const t = setTimeout(() => update({ dest: destInput.trim() }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destInput]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setVisible(PAGE_SIZE);
    const params: any = { status: 'PUBLISHED', limit: 50 };
    if (typeFilter) params.type = typeFilter;
    if (countryFilter) params.country = countryFilter;
    if (levelFilter) params.educationLevel = levelFilter;
    if (search) params.search = search;

    api
      .get('/opportunities', { params })
      .then((r) => !cancelled && setItems(r.data.data || []))
      .catch(() => !cancelled && setItems([]))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [typeFilter, countryFilter, levelFilter, search]);

  const results = useMemo(() => {
    let list = openOnly ? items.filter((o) => !isClosed(o)) : [...items];
    if (sort === 'deadline') {
      list.sort((a, b) => {
        const ca = isClosed(a), cb = isClosed(b);
        if (ca !== cb) return ca ? 1 : -1;
        const da = daysLeft(a.deadline), db = daysLeft(b.deadline);
        if (da === null && db === null) return 0;
        if (da === null) return 1;
        if (db === null) return -1;
        return da - db;
      });
    } else if (list.some((o) => o.createdAt)) {
      list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }
    return list;
  }, [items, sort, openOnly]);

  const activeFilters = [
    typeFilter && { key: 'type', label: pretty(typeFilter) },
    countryFilter && { key: 'dest', label: countryFilter },
    levelFilter && { key: 'level', label: LEVELS.find((l) => l.value === levelFilter)?.label || levelFilter },
    search && { key: 'q', label: `"${search}"` },
  ].filter(Boolean) as { key: string; label: string }[];

  const handleReset = () => {
    setSearchInput('');
    setDestInput('');
    setSearchParams({}, { replace: true });
    setOpenOnly(false);
  };

  return (
    <div className="bg-secondary-50/40 min-h-screen pb-20">
      <Seo
        title={typeFilter ? `${pretty(typeFilter)} Opportunities` : 'Find Scholarships, Jobs, Internships & More'}
        description="Browse scholarships, admissions, internships, jobs, grants and fellowships from around the world. Filter by type, country and study level, then apply with confidence."
        path="/opportunities"
      />
      {/* ============================ HEADER ============================ */}
      <div className="relative overflow-hidden bg-gradient-to-b from-primary-50 via-white to-white border-b border-secondary-100">
        <div aria-hidden className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-primary-100/50 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-amber-100/40 blur-3xl" />
        <div className="relative max-w-4xl mx-auto text-center px-4 pt-12 pb-10">
          <h1 className="text-3xl md:text-5xl font-extrabold text-secondary-900 tracking-tight mb-3">
            Find your next <span className="text-primary-600">opportunity</span>
          </h1>
          <p className="text-secondary-500 max-w-2xl mx-auto text-base md:text-lg mb-7">
            Scholarships, admissions, jobs and internships, curated for you.
          </p>

          <div className="bg-white p-2 rounded-3xl sm:rounded-full shadow-xl shadow-primary-600/10 border border-secondary-100 flex items-center max-w-3xl mx-auto">
            <label className="flex items-center flex-1 pl-4 text-secondary-400">
              <span className="sr-only">Search opportunities</span>
              <Search className="w-5 h-5 shrink-0" />
              <input
                type="text"
                placeholder="Search by title, organization, or keyword..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="flex-1 bg-transparent border-none outline-none px-3 py-3 text-secondary-900 placeholder-secondary-400 text-sm sm:text-base"
              />
            </label>
            {searchInput && (
              <button onClick={() => setSearchInput('')} aria-label="Clear search" className="p-2 mr-1 rounded-full text-secondary-400 hover:text-secondary-700 hover:bg-secondary-100">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ============================ TYPE CHIPS ============================ */}
      <div className="bg-white border-b border-secondary-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div role="tablist" aria-label="Opportunity type" className="flex gap-2 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              role="tab"
              aria-selected={!typeFilter}
              onClick={() => update({ type: '' })}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                !typeFilter ? 'bg-primary-600 text-white border-primary-600 shadow-sm' : 'bg-white text-secondary-600 border-secondary-200 hover:border-primary-600 hover:text-primary-600'
              }`}
            >
              <Globe2 className="w-4 h-4" /> All types
            </button>
            {TYPES.map((t) => {
              const Icon = TYPE_ICONS[t] || Briefcase;
              const active = typeFilter === t;
              return (
                <button
                  key={t}
                  role="tab"
                  aria-selected={active}
                  onClick={() => update({ type: active ? '' : t })}
                  className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                    active ? 'bg-primary-600 text-white border-primary-600 shadow-sm' : 'bg-white text-secondary-600 border-secondary-200 hover:border-primary-600 hover:text-primary-600'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {pretty(t)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* ============================ TOOLBAR ============================ */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-4">
          <button
            onClick={() => setShowFilters((s) => !s)}
            aria-expanded={showFilters}
            className="inline-flex items-center gap-2 self-start px-4 py-2.5 rounded-xl bg-white border border-secondary-200 text-sm font-semibold text-secondary-700 hover:border-primary-600 hover:text-primary-600 transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
            More filters
            {(countryFilter || levelFilter) && (
              <span className="w-5 h-5 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center">
                {Number(!!countryFilter) + Number(!!levelFilter)}
              </span>
            )}
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-sm text-secondary-600 cursor-pointer select-none">
              <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} className="w-4 h-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-600" />
              Hide closed
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as any)}
              aria-label="Sort by"
              className="px-3 py-2.5 bg-white border border-secondary-200 rounded-xl text-sm font-medium text-secondary-700"
            >
              <option value="newest">Newest first</option>
              <option value="deadline">Deadline soonest</option>
            </select>
            <div className="hidden sm:flex bg-white border border-secondary-200 rounded-xl p-1">
              <button onClick={() => setView('grid')} aria-label="Grid view" aria-pressed={view === 'grid'} className={`p-2 rounded-lg transition-colors ${view === 'grid' ? 'bg-primary-50 text-primary-600' : 'text-secondary-400 hover:text-secondary-700'}`}>
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button onClick={() => setView('list')} aria-label="List view" aria-pressed={view === 'list'} className={`p-2 rounded-lg transition-colors ${view === 'list' ? 'bg-primary-50 text-primary-600' : 'text-secondary-400 hover:text-secondary-700'}`}>
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ============================ MORE FILTERS ============================ */}
        {showFilters && (
          <div className="bg-white rounded-2xl border border-secondary-100 p-5 mb-4 shadow-sm grid md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="dest" className="block text-sm font-bold text-secondary-900 mb-2">Destination / country</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
                <input
                  id="dest"
                  type="text"
                  placeholder="e.g. China, Canada, Rwanda"
                  value={destInput}
                  onChange={(e) => setDestInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {QUICK_COUNTRIES.map((c) => {
                  const active = countryFilter.toLowerCase() === c.toLowerCase();
                  return (
                    <button
                      key={c}
                      onClick={() => update({ dest: active ? '' : c })}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${active ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-secondary-600 border-secondary-200 hover:border-primary-600 hover:text-primary-600'}`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <span className="block text-sm font-bold text-secondary-900 mb-2">Study level</span>
              <div className="flex flex-wrap gap-2">
                {LEVELS.map((l) => {
                  const active = levelFilter === l.value;
                  return (
                    <button
                      key={l.value}
                      onClick={() => update({ level: active ? '' : l.value })}
                      aria-pressed={active}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${active ? 'bg-primary-600 text-white border-primary-600' : 'bg-secondary-50 text-secondary-700 border-secondary-200 hover:border-primary-600'}`}
                    >
                      {l.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ============================ ACTIVE FILTERS + COUNT ============================ */}
        <div className="flex flex-wrap items-center gap-2 mb-6 min-h-[2rem]">
          {!loading && (
            <span className="text-sm text-secondary-500 mr-1">
              <strong className="text-secondary-900">{results.length}</strong> {results.length === 1 ? 'opportunity' : 'opportunities'}
            </span>
          )}
          {activeFilters.map((f) => (
            <button
              key={f.key}
              onClick={() => {
                if (f.key === 'q') setSearchInput('');
                if (f.key === 'dest') setDestInput('');
                update({ [f.key]: '' });
              }}
              className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold hover:bg-primary-100 transition-colors"
              aria-label={`Remove filter ${f.label}`}
            >
              {f.label} <X className="w-3.5 h-3.5" />
            </button>
          ))}
          {activeFilters.length > 0 && (
            <button onClick={handleReset} className="text-xs font-semibold text-danger hover:underline ml-1">
              Clear all
            </button>
          )}
        </div>

        {/* ============================ RESULTS ============================ */}
        {loading ? (
          <div className={view === 'list' ? 'space-y-4' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'}>
            {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} list={view === 'list'} />)}
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white rounded-2xl border border-dashed border-secondary-200">
            <Search className="w-12 h-12 text-secondary-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-secondary-900 mb-2">No opportunities found</h3>
            <p className="text-secondary-500 text-sm max-w-md mx-auto">
              Try a different keyword, remove a filter, or browse everything we have.
            </p>
            <button onClick={handleReset} className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-full font-semibold mt-6 transition-colors">
              Show all opportunities <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            {view === 'list' ? (
              <div className="space-y-4">
                {results.slice(0, visible).map((o) => <ListCard key={o.id} opp={o} />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.slice(0, visible).map((o) => <GridCard key={o.id} opp={o} />)}
              </div>
            )}
            {visible < results.length && (
              <div className="text-center mt-10">
                <button
                  onClick={() => setVisible((v) => v + PAGE_SIZE)}
                  className="px-8 py-3 rounded-full bg-white border border-secondary-200 text-secondary-700 font-semibold hover:border-primary-600 hover:text-primary-600 transition-colors"
                >
                  Load more ({results.length - visible} left)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}