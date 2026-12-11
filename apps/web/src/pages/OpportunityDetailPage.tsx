import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Briefcase, ArrowLeft, Calendar, MapPin, Video, MessageCircle, Wallet, ExternalLink,
  CheckCircle, Bookmark, BookmarkCheck, Share2, GraduationCap, Building2, Clock, Tag,
  ChevronRight, AlertCircle, ArrowRight,
} from 'lucide-react';
import api from '../services/api';
import DOMPurify from 'dompurify';
import toast from 'react-hot-toast';
import Seo from '../components/Seo';

/* ----------------------------- helpers ----------------------------- */

type TabId = 'overview' | 'requirements' | 'benefits' | 'apply';

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'requirements', label: 'Requirements' },
  { id: 'benefits', label: 'Benefits' },
  { id: 'apply', label: 'How to apply' },
];

const SAVED_KEY = 'fs_saved_opportunities';

const pretty = (t?: string) =>
  t ? t.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : 'Opportunity';

const daysLeft = (deadline?: string): number | null => {
  if (!deadline) return null;
  const d = new Date(deadline).getTime();
  if (Number.isNaN(d)) return null;
  return Math.ceil((d - Date.now()) / 86400000);
};

const formatDate = (d?: string) =>
  d ? new Date(d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }) : 'Open';

const readSaved = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
  } catch {
    return [];
  }
};

const writeSaved = (ids: string[]) => {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
  } catch {
    /* storage may be blocked; ignore */
  }
};

function Cover({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-100 ${className}`}>
        <GraduationCap className="w-16 h-16 text-primary-600/40" />
      </div>
    );
  }
  return <img src={src} alt={alt} onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}

function Fact({ icon: Icon, label, value }: { icon: any; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-9 h-9 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-secondary-500">{label}</p>
        <p className="text-sm font-semibold text-secondary-900 break-words">{value}</p>
      </div>
    </div>
  );
}

/* ----------------------------- page ----------------------------- */

export default function OpportunityDetailPage() {
  const { id } = useParams();
  const [opp, setOpp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [saved, setSaved] = useState(false);
  const [related, setRelated] = useState<any[]>([]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setActiveTab('overview');
    window.scrollTo({ top: 0 });
    api
      .get(`/opportunities/${id}`)
      .then((r) => setOpp(r.data.data))
      .catch(() => setOpp(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (id) setSaved(readSaved().includes(String(id)));
  }, [id]);

  // more of the same type
  useEffect(() => {
    if (!opp?.type) return;
    let cancelled = false;
    api
      .get('/opportunities', { params: { status: 'PUBLISHED', type: opp.type, limit: 5 } })
      .then((r) => {
        if (cancelled) return;
        const list = (r.data.data || []).filter((o: any) => String(o.id) !== String(opp.id));
        setRelated(list.slice(0, 3));
      })
      .catch(() => !cancelled && setRelated([]));
    return () => {
      cancelled = true;
    };
  }, [opp?.id, opp?.type]);

  if (loading) {
    return (
      <div className="pt-32 pb-16 text-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  if (!opp) {
    return (
      <div className="pt-32 pb-16 text-center px-4">
        <AlertCircle className="w-12 h-12 text-secondary-300 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-secondary-900">Opportunity not found</h1>
        <p className="text-secondary-500 mt-2">It may have been removed or the link is incorrect.</p>
        <Link to="/opportunities" className="inline-flex items-center gap-2 mt-6 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-full font-semibold transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to opportunities
        </Link>
      </div>
    );
  }

  const left = daysLeft(opp.deadline);
  const isClosed = opp.computedStatus === 'CLOSED' || (left !== null && left < 0);
  const hasAssistance = opp.assistancePrice && opp.assistancePrice > 0;
  const location = [opp.country, opp.city].filter(Boolean).join(', ') || 'Global';

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: opp.title, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  const handleSave = () => {
    const key = String(opp.id);
    const current = readSaved();
    if (current.includes(key)) {
      writeSaved(current.filter((x) => x !== key));
      setSaved(false);
      toast('Removed from saved');
    } else {
      writeSaved([...current, key]);
      setSaved(true);
      toast.success('Saved to your list');
    }
  };

  const goToApply = () => {
    setActiveTab('apply');
    document.getElementById('detail-tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const countdown =
    isClosed ? { big: 'Closed', small: 'This opportunity is no longer accepting applications', tone: 'bg-secondary-100 text-secondary-700' }
    : left === null ? { big: 'Open', small: 'No deadline listed. Apply any time.', tone: 'bg-emerald-50 text-emerald-800' }
    : left === 0 ? { big: 'Today', small: 'Last day to apply', tone: 'bg-red-50 text-red-800' }
    : { big: `${left} day${left === 1 ? '' : 's'}`, small: 'left to apply', tone: left <= 7 ? 'bg-red-50 text-red-800' : 'bg-amber-50 text-amber-800' };

  return (
    <div className="bg-secondary-50/40 min-h-screen pb-28 lg:pb-16">
      <Seo
        title={opp.title}
        description={`${opp.title}${opp.organization ? ` by ${opp.organization}` : ''}. ${String(opp.description || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ')}`}
        path={`/opportunities/${opp.id}`}
        image={opp.coverImage}
      />
      {/* ============================ HERO ============================ */}
      <section className="relative overflow-hidden bg-secondary-900">
        {opp.coverImage && (
          <img src={opp.coverImage} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover opacity-25 blur-2xl scale-110" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-secondary-900/60 via-secondary-900/80 to-secondary-900" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-10">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-white/60 mb-6 flex-wrap">
            <Link to="/opportunities" className="hover:text-white transition-colors">Opportunities</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to={`/opportunities?type=${opp.type}`} className="hover:text-white transition-colors">{pretty(opp.type)}</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white/90 line-clamp-1 max-w-[16rem]">{opp.title}</span>
          </nav>

          <div className="grid md:grid-cols-[320px_1fr] gap-8 items-center">
            <div className={`relative rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 aspect-[4/3] bg-secondary-800 ${isClosed ? 'grayscale-[40%]' : ''}`}>
              <Cover src={opp.coverImage} alt={opp.title} className="w-full h-full" />
            </div>

            <div className="text-white">
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="bg-white text-primary-700 px-3 py-1 rounded-full text-xs font-bold">{pretty(opp.type)}</span>
                {opp.educationLevel && <span className="bg-white/15 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold">{opp.educationLevel}</span>}
                {isClosed && <span className="bg-red-600 px-3 py-1 rounded-full text-xs font-bold">Closed</span>}
              </div>

              <h1 className="text-2xl md:text-4xl font-extrabold leading-tight tracking-tight">{opp.title}</h1>
              {opp.organization && (
                <p className="mt-2 text-lg text-white/75 flex items-center gap-2">
                  <Building2 className="w-5 h-5 shrink-0" /> {opp.organization}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
                <span className="inline-flex items-center gap-2"><MapPin className="w-4 h-4" /> {location}</span>
                <span className="inline-flex items-center gap-2"><Calendar className="w-4 h-4" /> {opp.deadline ? `Deadline ${formatDate(opp.deadline)}` : 'No deadline'}</span>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {!isClosed && (
                  opp.officialLink ? (
                    <a href={opp.officialLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-full font-bold shadow-lg shadow-primary-600/30 transition-colors">
                      Apply now <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <button onClick={goToApply} className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-full font-bold shadow-lg shadow-primary-600/30 transition-colors">
                      How to apply <ArrowRight className="w-4 h-4" />
                    </button>
                  )
                )}
                <button onClick={handleSave} aria-pressed={saved} className="inline-flex items-center gap-2 px-5 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white rounded-full text-sm font-semibold transition-colors">
                  {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  {saved ? 'Saved' : 'Save'}
                </button>
                <button onClick={handleShare} className="inline-flex items-center gap-2 px-5 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white rounded-full text-sm font-semibold transition-colors">
                  <Share2 className="w-4 h-4" /> Share
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================ BODY ============================ */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8 grid lg:grid-cols-3 gap-8 items-start">
        {/* ---------- main column ---------- */}
        <div className="lg:col-span-2 space-y-8 min-w-0">
          {isClosed && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-800 rounded-2xl p-4">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="text-sm">
                This opportunity has closed. You can still read the details, or{' '}
                <Link to="/opportunities" className="font-bold underline">browse open opportunities</Link>.
              </p>
            </div>
          )}

          <div id="detail-tabs" className={`bg-white rounded-3xl border border-secondary-100 shadow-sm overflow-hidden scroll-mt-24 ${isClosed ? 'opacity-95' : ''}`}>
            <div role="tablist" className="flex overflow-x-auto border-b border-secondary-100 px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-4 text-sm font-bold whitespace-nowrap transition-colors border-b-2 -mb-px ${
                    activeTab === tab.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-secondary-500 hover:text-secondary-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6 md:p-8 min-h-[320px]">
              {activeTab === 'overview' && (
                <div className="prose prose-sm md:prose-base max-w-none text-secondary-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(opp.description || '<p>No description provided.</p>') }} />
              )}

              {activeTab === 'requirements' && (
                <div className="prose prose-sm md:prose-base max-w-none text-secondary-700" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(opp.requirements || '<p>No specific requirements provided.</p>') }} />
              )}

              {activeTab === 'benefits' && (
                <div className="prose prose-sm md:prose-base max-w-none text-secondary-700" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(opp.benefits || '<p>No specific benefits provided.</p>') }} />
              )}

              {activeTab === 'apply' && (
                <div className="space-y-6">
                  {String(opp.howToApply || '').replace(/<[^>]*>/g, '').trim() && (
                    <div>
                      <h3 className="text-lg font-bold text-secondary-900 mb-3">Step-by-step guide</h3>
                      <div
                        className="prose prose-sm md:prose-base max-w-none text-secondary-700 leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(opp.howToApply) }}
                      />
                    </div>
                  )}
                  <div className="bg-primary-50 rounded-2xl p-6 border border-primary-100">
                    <h3 className="text-lg font-bold text-primary-900 mb-2 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-primary-600" /> Ready to apply?
                    </h3>
                    <p className="text-sm text-primary-800 mb-6">
                      You can apply directly on the official website, or let our team help you with your application for a better chance of success.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                      {opp.officialLink && !isClosed && (
                        <a href={opp.officialLink} target="_blank" rel="noopener noreferrer" className="flex-1 px-6 py-3.5 bg-white border border-primary-200 text-primary-700 rounded-xl font-bold hover:bg-primary-100 transition-colors flex items-center justify-center gap-2">
                          <ExternalLink className="w-5 h-5" /> Apply with official link
                        </a>
                      )}
                      {hasAssistance && !isClosed && (
                        // Hook your assistance / payment flow up here (the original button had no handler either).
                        <button className="flex-1 px-6 py-3.5 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 shadow-md">
                          <Wallet className="w-5 h-5" /> Apply with assistance (${opp.assistancePrice})
                        </button>
                      )}
                      {isClosed && <p className="text-sm text-primary-800">Applications are closed for this opportunity.</p>}
                    </div>
                  </div>

                  {opp.youtubeLink && (
                    <div className="bg-red-50 rounded-2xl p-6 border border-red-100 flex items-start gap-4">
                      <Video className="w-8 h-8 text-red-600 shrink-0" />
                      <div>
                        <h4 className="text-base font-bold text-red-900">Watch how to apply</h4>
                        <p className="text-sm text-red-700 mt-1 mb-3">See our step-by-step video guide on YouTube.</p>
                        <a href={opp.youtubeLink} target="_blank" rel="noopener noreferrer" className="inline-flex text-sm font-bold text-red-700 hover:underline items-center gap-1">
                          Watch video <ArrowRight className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ---------- related ---------- */}
          {related.length > 0 && (
            <section>
              <div className="flex items-end justify-between mb-4">
                <h2 className="text-xl font-extrabold text-secondary-900">More {pretty(opp.type).toLowerCase()} opportunities</h2>
                <Link to={`/opportunities?type=${opp.type}`} className="text-sm font-semibold text-primary-600 hover:underline inline-flex items-center gap-1">
                  View all <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                {related.map((r) => (
                  <Link key={r.id} to={`/opportunities/${r.id}`} className="group bg-white rounded-2xl border border-secondary-100 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all">
                    <div className="h-32 overflow-hidden bg-secondary-100">
                      <Cover src={r.coverImage} alt={r.title} className="w-full h-full group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-sm text-secondary-900 line-clamp-2 group-hover:text-primary-600 transition-colors">{r.title}</h3>
                      <p className="text-xs text-secondary-500 mt-1.5 flex items-center gap-1"><MapPin className="w-3 h-3" />{r.country || 'Global'}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* ---------- sidebar ---------- */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          <div className={`rounded-2xl p-5 flex items-center gap-4 ${countdown.tone}`}>
            <Clock className="w-8 h-8 shrink-0" />
            <div>
              <p className="text-2xl font-extrabold leading-none">{countdown.big}</p>
              <p className="text-sm mt-1 opacity-80">{countdown.small}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-secondary-100 p-5 space-y-4">
            <h2 className="font-bold text-secondary-900">Quick facts</h2>
            <Fact icon={Tag} label="Type" value={pretty(opp.type)} />
            {opp.organization && <Fact icon={Building2} label="Organization" value={opp.organization} />}
            <Fact icon={MapPin} label="Location" value={location} />
            <Fact icon={Briefcase} label="Study level" value={opp.educationLevel || 'Any level'} />
            <Fact icon={Calendar} label="Deadline" value={opp.deadline ? formatDate(opp.deadline) : 'Open'} />
          </div>

          {!isClosed && (opp.officialLink || hasAssistance) && (
            <div className="bg-white rounded-2xl border border-secondary-100 p-5 space-y-3">
              <h2 className="font-bold text-secondary-900">Apply</h2>
              {opp.officialLink && (
                <a href={opp.officialLink} target="_blank" rel="noopener noreferrer" className="w-full px-5 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
                  <ExternalLink className="w-4 h-4" /> Official website
                </a>
              )}
              {hasAssistance && (
                <button onClick={goToApply} className="w-full px-5 py-3 bg-primary-50 hover:bg-primary-100 text-primary-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
                  <Wallet className="w-4 h-4" /> Get help applying
                </button>
              )}
            </div>
          )}

          <div className="bg-secondary-900 rounded-2xl p-5 text-white">
            <h2 className="font-bold mb-1">Join our community</h2>
            <p className="text-secondary-400 text-sm mb-4">Get alerts on new scholarships.</p>
            <div className="flex flex-col gap-2">
              <a href="https://chat.whatsapp.com/IfZ4GF2gkYDCiFWrnuXFgp" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors">
                <MessageCircle className="w-4 h-4" /> Join on WhatsApp
              </a>
              <a href="https://www.youtube.com/@FUTURESCHOLAR_S" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-colors">
                <Video className="w-4 h-4" /> Watch on YouTube
              </a>
            </div>
          </div>
        </aside>
      </div>

      {/* ============================ MOBILE APPLY BAR ============================ */}
      {!isClosed && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-secondary-100 p-3 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-secondary-500">{left === null ? 'Open' : left === 0 ? 'Closes today' : `${left} day${left === 1 ? '' : 's'} left`}</p>
            <p className="text-sm font-bold text-secondary-900 line-clamp-1">{opp.title}</p>
          </div>
          {opp.officialLink ? (
            <a href={opp.officialLink} target="_blank" rel="noopener noreferrer" className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-full text-sm font-bold">
              Apply now <ExternalLink className="w-4 h-4" />
            </a>
          ) : (
            <button onClick={goToApply} className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-full text-sm font-bold">
              How to apply
            </button>
          )}
        </div>
      )}
    </div>
  );
}