import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, MapPin, Calendar, ChevronDown, Briefcase } from 'lucide-react';
import api from '../services/api';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/opportunities', { params: { status: 'PUBLISHED', limit: 6 } })
      .then(r => setOpportunities(r.data.data || []))
      .catch(() => setOpportunities([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-secondary-50/30 min-h-screen">
      {/* HERO SECTION */}
      <section className="bg-gradient-to-b from-primary-50 to-white pt-16 pb-12 px-4 border-b border-secondary-100">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-secondary-900 mb-4 tracking-tight leading-tight">
            Unlock Your Potential with <span className="text-primary-600">Global Scholarships</span>
          </h1>
          <p className="text-secondary-500 text-base md:text-lg mb-8 max-w-2xl mx-auto">
            Explore a range of opportunities to help fund your education and achieve your dreams. Apply now and invest in your future.
          </p>

          <div className="bg-white p-2 rounded-full shadow-lg border border-secondary-100 flex flex-col sm:flex-row items-center max-w-3xl mx-auto mb-6 gap-2 sm:gap-0">
            <div className="flex items-center w-full pl-4 text-secondary-400">
              <Search className="w-5 h-5 flex-shrink-0" />
              <input 
                type="text" 
                placeholder="Search for scholarships, courses, jobs..." 
                className="flex-1 bg-transparent border-none outline-none px-3 py-3 text-secondary-900 placeholder-secondary-400 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Link to={`/opportunities?q=${searchQuery}`} className="w-full sm:w-auto bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-full font-bold transition-colors text-sm whitespace-nowrap">
              Search
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        
        {/* FEATURED OPPORTUNITIES - PROFESSIONAL CARDS */}
        <section>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-2">
            <div>
              <h2 className="text-2xl font-bold text-secondary-900">Featured Scholarships</h2>
              <p className="text-secondary-500 mt-1">Explore top opportunities from around the world.</p>
            </div>
            <Link to="/opportunities" className="text-primary-600 font-semibold hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          {loading ? (
            <div className="text-center py-10"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" /></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {opportunities.map((opp) => (
                <Link to={`/opportunities/${opp.id}`} key={opp.id} className="group bg-white rounded-2xl border border-secondary-100 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col hover:-translate-y-1">
                  <div className="relative h-56 w-full bg-secondary-100 overflow-hidden">
                    {opp.coverImage ? (
                      <img src={opp.coverImage} alt={opp.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><Briefcase className="w-12 h-12 text-secondary-300" /></div>
                    )}
                    <div className="absolute top-4 left-4">
                      <span className="bg-white/95 backdrop-blur-sm px-4 py-1.5 rounded-full text-xs font-bold text-primary-700 shadow-sm uppercase tracking-wide">
                        {opp.type?.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-bold text-xl text-secondary-900 leading-snug group-hover:text-primary-600 transition-colors line-clamp-2 mb-2">{opp.title}</h3>
                    <p className="text-sm font-medium text-secondary-500 mb-4">{opp.organization}</p>
                    <div className="mt-auto pt-4 border-t border-secondary-100 flex items-center justify-between text-sm font-semibold text-secondary-600">
                      <div className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-secondary-400" /> <span className="truncate max-w-[120px]">{opp.country || 'Global'}</span></div>
                      <div className="flex items-center gap-1.5 text-danger"><Calendar className="w-4 h-4" /> <span>{opp.deadline ? new Date(opp.deadline).toLocaleDateString() : 'Open'}</span></div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* FAQS */}
        <section className="max-w-4xl mx-auto pt-8 border-t border-secondary-200">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-secondary-900 mb-2">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {[
              { q: 'What is Future Scholars?', a: 'Future Scholars is a unified education and opportunities platform. We help students and professionals find scholarships, jobs, internships, and courses.' },
              { q: 'How do I apply for Scholarships?', a: 'Browse our Opportunities page, find a scholarship that matches your profile, and click "Apply Now".' },
            ].map((faq, index) => (
              <div key={index} className="bg-white border border-secondary-100 rounded-xl overflow-hidden shadow-sm">
                <button onClick={() => setOpenFaq(openFaq === index ? null : index)} className="w-full flex items-center justify-between p-5 text-left focus:outline-none">
                  <span className="font-bold text-secondary-900">{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-secondary-400 transition-transform duration-300 ${openFaq === index ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === index && <div className="px-5 pb-5 text-secondary-600 leading-relaxed border-t border-secondary-50 pt-4">{faq.a}</div>}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}