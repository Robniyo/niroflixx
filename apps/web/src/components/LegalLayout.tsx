import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ChevronDown, FileText, ShieldCheck, Mail } from 'lucide-react';

export type LegalSection = { id: string; title: string; body: ReactNode };

type Props = {
  kind: 'terms' | 'privacy';
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
};

/* small building blocks used by the Terms and Privacy pages */
export const P = ({ children }: { children: ReactNode }) => (
  <p className="text-secondary-600 leading-relaxed mb-4 last:mb-0">{children}</p>
);

export const UL = ({ items }: { items: ReactNode[] }) => (
  <ul className="space-y-2 mb-4 last:mb-0">
    {items.map((item, i) => (
      <li key={i} className="flex gap-3 text-secondary-600 leading-relaxed">
        <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-primary-600 shrink-0" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

export const Callout = ({ children }: { children: ReactNode }) => (
  <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 text-sm text-primary-900 leading-relaxed mb-4 last:mb-0">
    {children}
  </div>
);

export default function LegalLayout({ kind, title, intro, updated, sections }: Props) {
  const [active, setActive] = useState(sections[0]?.id || '');
  const [showTop, setShowTop] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const Icon = kind === 'terms' ? FileText : ShieldCheck;

  useEffect(() => {
    document.title = `${title} | Future Scholars`;
  }, [title]);

  // highlight the section the reader is currently on
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-96px 0px -65% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActive(id);
  };

  const Toc = ({ onPick }: { onPick?: () => void }) => (
    <ol className="space-y-1">
      {sections.map((s, i) => (
        <li key={s.id}>
          <button
            type="button"
            onClick={() => {
              goTo(s.id);
              onPick?.();
            }}
            aria-current={active === s.id ? 'true' : undefined}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
              active === s.id ? 'bg-primary-50 text-primary-700 font-semibold' : 'text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900'
            }`}
          >
            <span className="text-secondary-400 mr-2">{i + 1}.</span>
            {s.title}
          </button>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="bg-secondary-50/40 min-h-screen pb-20">
      {/* hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary-50 via-white to-white border-b border-secondary-100">
        <div aria-hidden className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-primary-100/50 blur-3xl" />
        <div className="relative max-w-4xl mx-auto text-center px-4 pt-14 pb-12">
          <span className="w-14 h-14 rounded-2xl bg-white border border-primary-100 text-primary-600 shadow-sm flex items-center justify-center mx-auto mb-5">
            <Icon className="w-7 h-7" />
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-secondary-900 tracking-tight">{title}</h1>
          <p className="text-secondary-500 mt-4 max-w-2xl mx-auto text-base sm:text-lg">{intro}</p>
          <p className="text-sm text-secondary-400 mt-4">Last updated: {updated}</p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8 grid lg:grid-cols-[280px_1fr] gap-8 items-start">
        {/* table of contents */}
        <aside className="lg:sticky lg:top-24">
          <details
            open={tocOpen}
            onToggle={(e) => setTocOpen((e.currentTarget as HTMLDetailsElement).open)}
            className="lg:hidden bg-white rounded-2xl border border-secondary-100 group"
          >
            <summary className="flex items-center justify-between cursor-pointer list-none px-5 py-4 font-bold text-secondary-900">
              Contents
              <ChevronDown className="w-5 h-5 text-secondary-400 transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-3 pb-3">
              <Toc onPick={() => setTocOpen(false)} />
            </div>
          </details>

          <nav aria-label="Contents" className="hidden lg:block bg-white rounded-2xl border border-secondary-100 p-3 max-h-[calc(100vh-8rem)] overflow-y-auto">
            <p className="px-3 py-2 text-xs font-bold text-secondary-400">On this page</p>
            <Toc />
          </nav>
        </aside>

        {/* content */}
        <div className="space-y-5 min-w-0">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24 bg-white rounded-2xl border border-secondary-100 p-6 sm:p-8">
              <h2 className="text-xl sm:text-2xl font-extrabold text-secondary-900 mb-4 flex items-baseline gap-3">
                <span className="text-primary-600 text-base sm:text-lg">{i + 1}.</span>
                {s.title}
              </h2>
              {s.body}
            </section>
          ))}

          <div className="bg-secondary-900 rounded-2xl p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="font-bold text-lg">Questions about this page?</h2>
              <p className="text-secondary-400 text-sm mt-1">We are happy to explain anything that is not clear.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/contact" className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 px-5 py-2.5 rounded-xl text-sm font-bold transition-colors">
                <Mail className="w-4 h-4" /> Contact us
              </Link>
              <Link to={kind === 'terms' ? '/privacy' : '/terms'} className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors">
                {kind === 'terms' ? 'Read the Privacy Policy' : 'Read the Terms of Service'}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-6 right-6 z-30 w-12 h-12 rounded-full bg-primary-600 hover:bg-primary-700 text-white shadow-lg flex items-center justify-center transition-colors"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}