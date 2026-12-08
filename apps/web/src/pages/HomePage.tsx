import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, ArrowRight, MapPin, Calendar, ChevronDown, Briefcase, GraduationCap,
  BookOpen, Award, Globe2, FileText, Rocket, UserPlus, Send, Clock, Sparkles,
  Users, Building2, Microscope, Trophy, Lightbulb, MessageCircle, Mail,
} from 'lucide-react';
import api from '../services/api';
import Seo from '../components/Seo';

/* ----------------------------- helpers ----------------------------- */

type Opp = {
  id: string | number;
  title: string;
  organization?: string;
  type?: string;
  country?: string;
  deadline?: string;
  coverImage?: string;
  description?: string;
  createdAt?: string;
};

const typeLabel = (t?: string) => (t ? t.replace(/_/g, ' ') : 'Opportunity');

const daysLeft = (deadline?: string): number | null => {
  if (!deadline) return null;
  const d = new Date(deadline).getTime();
  if (Number.isNaN(d)) return null;
  return Math.ceil((d - Date.now()) / 86400000);
};

const formatDate = (deadline?: string) => {
  if (!deadline) return 'Open';
  const d = new Date(deadline);
  if (Number.isNaN(d.getTime())) return 'Open';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

const DeadlineBadge = ({ deadline }: { deadline?: string }) => {
  const left = daysLeft(deadline);
  if (left === null) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
        <Clock className="w-3.5 h-3.5" /> Open
      </span>
    );
  }
  if (left < 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-secondary-500 bg-secondary-100 px-2.5 py-1 rounded-full">
        <Clock className="w-3.5 h-3.5" /> Closed
      </span>
    );
  }
  const urgent = left <= 7;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
        urgent ? 'text-red-700 bg-red-50' : 'text-amber-700 bg-amber-50'
      }`}
    >
      <Clock className="w-3.5 h-3.5" />
      {left === 0 ? 'Closes today' : `${left} day${left === 1 ? '' : 's'} left`}
    </span>
  );
};

/* ----------------------------- static data ----------------------------- */

const QUICK_LINKS = [
  { label: 'Undergraduate', icon: GraduationCap, to: '/opportunities?level=Undergraduate' },
  { label: 'Masters', icon: BookOpen, to: '/opportunities?level=Master' },
  { label: 'PhD', icon: Microscope, to: '/opportunities?level=PhD' },
  { label: 'Fellowships', icon: Award, to: '/opportunities?type=FELLOWSHIP' },
  { label: 'Internships', icon: Briefcase, to: '/opportunities?type=INTERNSHIP' },
  { label: 'Jobs', icon: Building2, to: '/opportunities?type=JOB' },
  { label: 'Grants', icon: Lightbulb, to: '/opportunities?type=GRANT' },
  { label: 'Competitions', icon: Trophy, to: '/opportunities?type=COMPETITION' },
];

const POPULAR_SEARCHES = ['Fully funded', 'China', 'Rwanda', 'Masters', 'Canada', 'Internship'];

const REGIONS = [
  { name: 'Study in China', q: 'China', flag: '🇨🇳', tint: 'from-red-50 to-white' },
  { name: 'Study in Rwanda', q: 'Rwanda', flag: '🇷🇼', tint: 'from-sky-50 to-white' },
  { name: 'Study in USA', q: 'USA', flag: '🇺🇸', tint: 'from-blue-50 to-white' },
  { name: 'Study in UK', q: 'UK', flag: '🇬🇧', tint: 'from-indigo-50 to-white' },
  { name: 'Study in Canada', q: 'Canada', flag: '🇨🇦', tint: 'from-rose-50 to-white' },
  { name: 'Study in Europe', q: 'Europe', flag: '🇪🇺', tint: 'from-violet-50 to-white' },
  { name: 'Study in Asia', q: 'Asia', flag: '🌏', tint: 'from-amber-50 to-white' },
  { name: 'Study in Africa', q: 'Africa', flag: '🌍', tint: 'from-emerald-50 to-white' },
  { name: 'Study in Australia', q: 'Australia', flag: '🇦🇺', tint: 'from-cyan-50 to-white' },
];

const STEPS = [
  { icon: UserPlus, title: 'Create your profile', text: 'Sign up free and tell us what you study and where you want to go.' },
  { icon: Search, title: 'Find the right match', text: 'Search by country, level or type and save what fits you.' },
  { icon: Send, title: 'Apply with confidence', text: 'Check the deadline, read the requirements, then apply in one click.' },
];

const FEATURES = [
  { icon: Globe2, title: 'Opportunities worldwide', text: 'Scholarships, jobs, internships and courses in one place.' },
  { icon: FileText, title: 'Clear requirements', text: 'Deadlines, eligibility and how to apply, laid out simply.' },
  { icon: Users, title: 'Built for students', text: 'Made for learners and early-career professionals like you.' },
  { icon: Rocket, title: 'Your next step', text: 'Track what you applied to and never miss a deadline.' },
];

const FAQS = [
  {
    q: 'What is Future Scholars?',
    a: 'Future Scholars is a unified education and opportunities platform. We help students and professionals find scholarships, jobs, internships, and courses.',
  },
  {
    q: 'How do I apply for scholarships?',
    a: 'Browse our Opportunities page, find a scholarship that matches your profile, open it, and click "Apply Now".',
  },
  {
    q: 'Is Future Scholars free to use?',
    a: 'Yes. Creating an account and browsing opportunities is free. Always check each listing for any fee charged by the provider.',
  },
  {
    q: 'How often are new opportunities added?',
    a: 'New opportunities are published regularly. Check the Latest Opportunities section or visit the Opportunities page for the full list.',
  },
  {
    q: 'Can I search by country?',
    a: 'Yes. Use the search bar or the "Browse by destination" section to see opportunities for a specific country or region.',
  },
];

/* ----------------------------- small components ----------------------------- */

function SectionHeader({
  title, subtitle, to, linkText = 'View all',
}: { title: string; subtitle?: string; to?: string; linkText?: string }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-6">
      <div className="flex items-start gap-3">
        <span className="hidden sm:block w-1.5 h-10 rounded-full bg-primary-600 mt-0.5" />
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-secondary-900 tracking-tight">{title}</h2>
          {subtitle && <p className="text-secondary-500 text-sm mt-1">{subtitle}</p>}
        </div>
      </div>
      {to && (
        <Link
          to={to}
          className="shrink-0 inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700 group"
        >
          {linkText}
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

function CoverImage({ opp, className = '' }: { opp: Opp; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!opp.coverImage || failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-100 ${className}`}>
        <GraduationCap className="w-10 h-10 text-primary-600/40" />
      </div>
    );
  }
  return (
    <img
      src={opp.coverImage}
      alt={opp.title}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

function OppCard({ opp }: { opp: Opp }) {
  return (
    <Link
      to={`/opportunities/${opp.id}`}
      className="group bg-white rounded-2xl border border-secondary-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
    >
      <div className="relative h-48 w-full overflow-hidden bg-secondary-100">
        <CoverImage opp={opp} className="w-full h-full group-hover:scale-105 transition-transform duration-500" />
        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full text-[11px] font-bold text-primary-700 shadow-sm">
          {typeLabel(opp.type)}
        </span>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-base sm:text-lg text-secondary-900 leading-snug group-hover:text-primary-600 transition-colors line-clamp-2">
          {opp.title}
        </h3>
        {opp.organization && (
          <p className="text-sm text-secondary-500 mt-1.5 line-clamp-1">{opp.organization}</p>
        )}
        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-sm text-secondary-600 min-w-0">
            <MapPin className="w-4 h-4 text-secondary-400 shrink-0" />
            <span className="truncate">{opp.country || 'Global'}</span>
          </span>
          <DeadlineBadge deadline={opp.deadline} />
        </div>
      </div>
    </Link>
  );
}

function CompactRow({ opp }: { opp: Opp }) {
  return (
    <Link
      to={`/opportunities/${opp.id}`}
      className="group flex gap-3 p-3 rounded-xl hover:bg-primary-50/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
    >
      <div className="w-20 h-20 shrink-0 rounded-lg overflow-hidden bg-secondary-100">
        <CoverImage opp={opp} className="w-full h-full" />
      </div>
      <div className="min-w-0 flex flex-col justify-center">
        <span className="text-[11px] font-bold text-primary-600">{typeLabel(opp.type)}</span>
        <h4 className="font-semibold text-sm text-secondary-900 leading-snug line-clamp-2 group-hover:text-primary-600 transition-colors">
          {opp.title}
        </h4>
        <span className="text-xs text-secondary-500 mt-1 flex items-center gap-1">
          <Calendar className="w-3 h-3" /> {formatDate(opp.deadline)}
        </span>
      </div>
    </Link>
  );
}

function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-secondary-100 overflow-hidden animate-pulse">
      <div className="h-48 bg-secondary-100" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-secondary-100 rounded w-5/6" />
        <div className="h-4 bg-secondary-100 rounded w-2/3" />
        <div className="h-3 bg-secondary-100 rounded w-1/3 mt-6" />
      </div>
    </div>
  );
}

/* ----------------------------- page ----------------------------- */

export default function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [opportunities, setOpportunities] = useState<Opp[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');
  const [visible, setVisible] = useState(6);

  useEffect(() => {
    api
      .get('/opportunities', { params: { status: 'PUBLISHED', limit: 30 } })
      .then((r) => setOpportunities(r.data.data || []))
      .catch(() => setOpportunities([]))
      .finally(() => setLoading(false));
  }, []);

  const goSearch = (q: string) => {
    const term = q.trim();
    navigate(term ? `/opportunities?q=${encodeURIComponent(term)}` : '/opportunities');
  };

  // Recommended: first card is large, next 4 are compact rows
  const featured = opportunities[0];
  const sideList = opportunities.slice(1, 5);

  // Tabs built from the types that actually exist in your data
  const tabs = useMemo(() => {
    const types = Array.from(new Set(opportunities.map((o) => o.type).filter(Boolean))) as string[];
    return ['ALL', ...types];
  }, [opportunities]);

  const filtered = useMemo(
    () => (activeTab === 'ALL' ? opportunities : opportunities.filter((o) => o.type === activeTab)),
    [opportunities, activeTab]
  );

  // Closing soon: has a deadline in the next 30 days, soonest first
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

  return (
    <div className="bg-secondary-50/40 min-h-screen">
      <Seo
        title="Future Scholars | Scholarships, Jobs & Opportunities for Students"
        description="Find scholarships, admissions, internships, jobs, grants and fellowships worldwide, with clear guides and application support from Future Scholars in Kigali, Rwanda."
        path="/"
      />
      {/* ============================ HERO ============================ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary-50 via-white to-white border-b border-secondary-100">
        {/* soft background shapes */}
        <div aria-hidden className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-primary-100/50 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-amber-100/40 blur-3xl" />

        <div className="relative max-w-4xl mx-auto text-center px-4 pt-14 pb-12 sm:pt-20 sm:pb-16">
          <span className="inline-flex items-center gap-2 bg-white border border-primary-100 text-primary-700 text-xs sm:text-sm font-semibold px-4 py-1.5 rounded-full shadow-sm mb-6">
            <Sparkles className="w-4 h-4" /> Scholarships, admissions, jobs and internships
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold text-secondary-900 tracking-tight leading-[1.1] mb-5">
            Your future starts with the <span className="text-primary-600">right scholarship</span>
          </h1>
          <p className="text-secondary-500 text-base md:text-lg mb-9 max-w-2xl mx-auto">
            Explore opportunities to fund your education and reach your dreams. Find one that fits you, apply, and invest in your future.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              goSearch(searchQuery);
            }}
            className="bg-white p-2 rounded-3xl sm:rounded-full shadow-xl shadow-primary-600/10 border border-secondary-100 flex flex-col sm:flex-row items-stretch sm:items-center max-w-3xl mx-auto gap-2 sm:gap-0"
          >
            <label className="flex items-center flex-1 pl-4 text-secondary-400">
              <span className="sr-only">Search opportunities</span>
              <Search className="w-5 h-5 shrink-0" />
              <input
                type="text"
                placeholder="Search for scholarships, courses, jobs..."
                className="flex-1 bg-transparent border-none outline-none px-3 py-3 text-secondary-900 placeholder-secondary-400 text-sm sm:text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </label>
            <button
              type="submit"
              className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-full font-bold transition-colors text-sm whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2"
            >
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="text-secondary-500">Popular:</span>
            {POPULAR_SEARCHES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => goSearch(s)}
                className="px-3 py-1 rounded-full bg-white border border-secondary-200 text-secondary-600 hover:border-primary-600 hover:text-primary-600 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ QUICK NAV ============================ */}
      <section className="bg-white border-b border-secondary-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Browse by category" className="flex gap-2 overflow-x-auto py-3 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {QUICK_LINKS.map(({ label, icon: Icon, to }) => (
              <Link
                key={label}
                to={to}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary-50 hover:bg-primary-50 text-sm font-semibold text-secondary-700 hover:text-primary-700 border border-transparent hover:border-primary-100 transition-colors"
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* ============================ RECOMMENDED ============================ */}
        <section>
          <SectionHeader
            title="Recommended for you"
            subtitle="Top opportunities from around the world."
            to="/opportunities"
          />
          {loading ? (
            <div className="grid lg:grid-cols-5 gap-6">
              <div className="lg:col-span-3 h-80 bg-white rounded-2xl border border-secondary-100 animate-pulse" />
              <div className="lg:col-span-2 space-y-3">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-20 bg-white rounded-xl border border-secondary-100 animate-pulse" />
                ))}
              </div>
            </div>
          ) : !featured ? (
            <EmptyState />
          ) : (
            <div className="grid lg:grid-cols-5 gap-6">
              <Link
                to={`/opportunities/${featured.id}`}
                className="group lg:col-span-3 relative rounded-2xl overflow-hidden min-h-[320px] sm:min-h-[400px] flex items-end bg-secondary-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
              >
                <CoverImage opp={featured} className="absolute inset-0 w-full h-full group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="relative p-6 sm:p-8 text-white">
                  <span className="inline-block bg-white/95 text-primary-700 text-xs font-bold px-3 py-1 rounded-full mb-3">
                    {typeLabel(featured.type)}
                  </span>
                  <h3 className="text-xl sm:text-3xl font-extrabold leading-tight line-clamp-3">{featured.title}</h3>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/85">
                    {featured.organization && <span>{featured.organization}</span>}
                    <span className="inline-flex items-center gap-1"><MapPin className="w-4 h-4" />{featured.country || 'Global'}</span>
                    <span className="inline-flex items-center gap-1"><Calendar className="w-4 h-4" />{formatDate(featured.deadline)}</span>
                  </div>
                </div>
              </Link>

              <div className="lg:col-span-2 bg-white rounded-2xl border border-secondary-100 p-2 divide-y divide-secondary-50">
                {sideList.length === 0 ? (
                  <p className="p-6 text-sm text-secondary-500">More opportunities will appear here soon.</p>
                ) : (
                  sideList.map((o) => <CompactRow key={o.id} opp={o} />)
                )}
              </div>
            </div>
          )}
        </section>

        {/* ============================ LATEST ============================ */}
        <section>
          <SectionHeader
            title="Latest opportunities"
            subtitle="Fresh listings, added regularly."
            to="/opportunities"
          />

          {/* category tabs */}
          {tabs.length > 1 && (
            <div role="tablist" className="flex gap-2 overflow-x-auto pb-3 mb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {tabs.map((t) => {
                const active = activeTab === t;
                return (
                  <button
                    key={t}
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveTab(t);
                      setVisible(6);
                    }}
                    className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                      active
                        ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                        : 'bg-white text-secondary-600 border-secondary-200 hover:border-primary-600 hover:text-primary-600'
                    }`}
                  >
                    {t === 'ALL' ? 'All' : typeLabel(t)}
                  </button>
                );
              })}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => <CardSkeleton key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.slice(0, visible).map((opp) => <OppCard key={opp.id} opp={opp} />)}
              </div>
              {visible < filtered.length && (
                <div className="text-center mt-8">
                  <button
                    onClick={() => setVisible((v) => v + 6)}
                    className="px-8 py-3 rounded-full bg-white border border-secondary-200 text-secondary-700 font-semibold hover:border-primary-600 hover:text-primary-600 transition-colors"
                  >
                    Load more
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* ============================ CLOSING SOON ============================ */}
        {closingSoon.length > 0 && (
          <section className="rounded-3xl bg-gradient-to-br from-amber-50 to-white border border-amber-100 p-6 sm:p-8">
            <SectionHeader title="Closing soon" subtitle="Deadlines in the next 30 days. Apply before they close." />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {closingSoon.map((o) => (
                <Link
                  key={o.id}
                  to={`/opportunities/${o.id}`}
                  className="group flex items-center justify-between gap-4 bg-white rounded-xl border border-secondary-100 p-4 hover:shadow-md transition-shadow"
                >
                  <div className="min-w-0">
                    <h4 className="font-semibold text-secondary-900 line-clamp-1 group-hover:text-primary-600 transition-colors">{o.title}</h4>
                    <p className="text-xs text-secondary-500 mt-0.5">{o.organization || typeLabel(o.type)}</p>
                  </div>
                  <DeadlineBadge deadline={o.deadline} />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ============================ DESTINATIONS ============================ */}
        <section>
          <SectionHeader
            title="Browse by destination"
            subtitle="Pick a country or region and see what is open."
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {REGIONS.map((r) => (
              <Link
                key={r.name}
                to={`/opportunities?dest=${encodeURIComponent(r.q)}`}
                className={`group rounded-2xl border border-secondary-100 bg-gradient-to-br ${r.tint} p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all`}
              >
                <div className="text-4xl mb-3" aria-hidden>{r.flag}</div>
                <h3 className="font-bold text-secondary-900 text-sm sm:text-base">{r.name}</h3>
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary-600">
                  Explore <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ============================ HOW IT WORKS ============================ */}
        <section>
          <SectionHeader title="How it works" subtitle="Three steps from search to application." />
          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="relative bg-white rounded-2xl border border-secondary-100 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </span>
                  <span className="text-sm font-bold text-secondary-400">Step {i + 1}</span>
                </div>
                <h3 className="font-bold text-lg text-secondary-900 mb-1">{title}</h3>
                <p className="text-sm text-secondary-500 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================ WHY US ============================ */}
        <section className="rounded-3xl bg-secondary-900 text-white p-8 sm:p-12">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Why students choose Future Scholars</h2>
            <p className="text-white/70 mt-2">Everything you need to find and win opportunities, without the noise.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <span className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5 text-primary-100" />
                </span>
                <h3 className="font-bold mb-1">{title}</h3>
                <p className="text-sm text-white/65 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================ CTA ============================ */}
        <section className="rounded-3xl bg-gradient-to-r from-primary-600 to-primary-700 text-white p-8 sm:p-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Ready to find your scholarship?</h2>
            <p className="text-white/80 mt-2">Create a free account, save opportunities, and apply before the deadline.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-6 py-3 rounded-full hover:bg-primary-50 transition-colors">
              Create free account <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 border border-white/40 text-white font-semibold px-6 py-3 rounded-full hover:bg-white/10 transition-colors">
              <MessageCircle className="w-4 h-4" /> Talk to us
            </Link>
          </div>
        </section>

        {/* ============================ FAQ ============================ */}
        <section className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight">Frequently asked questions</h2>
            <p className="text-secondary-500 mt-2 text-sm">Quick answers to common questions.</p>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, index) => {
              const open = openFaq === index;
              return (
                <div key={faq.q} className={`bg-white border rounded-xl overflow-hidden transition-shadow ${open ? 'border-primary-100 shadow-md' : 'border-secondary-100 shadow-sm'}`}>
                  <button
                    onClick={() => setOpenFaq(open ? null : index)}
                    aria-expanded={open}
                    className="w-full flex items-center justify-between gap-4 p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
                  >
                    <span className="font-bold text-secondary-900">{faq.q}</span>
                    <ChevronDown className={`w-5 h-5 shrink-0 text-secondary-400 transition-transform duration-300 ${open ? 'rotate-180 text-primary-600' : ''}`} />
                  </button>
                  {open && (
                    <div className="px-5 pb-5 text-secondary-600 leading-relaxed border-t border-secondary-50 pt-4">{faq.a}</div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="text-center text-sm text-secondary-500 mt-6 flex items-center justify-center gap-2">
            <Mail className="w-4 h-4" /> Still have questions?
            <Link to="/contact" className="text-primary-600 font-semibold hover:underline">Contact us</Link>
          </p>
        </section>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center bg-white border border-dashed border-secondary-200 rounded-2xl py-14 px-4">
      <GraduationCap className="w-10 h-10 text-secondary-300 mx-auto mb-3" />
      <h3 className="font-bold text-secondary-900">No opportunities to show yet</h3>
      <p className="text-sm text-secondary-500 mt-1 mb-5">Check back soon or browse everything we have.</p>
      <Link to="/opportunities" className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-2.5 rounded-full transition-colors">
        Browse opportunities <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}