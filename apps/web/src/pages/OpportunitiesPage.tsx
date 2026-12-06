import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Calendar, Briefcase } from 'lucide-react';
import api from '../services/api';

const TYPES = ['SCHOLARSHIP', 'ADMISSION', 'INTERNSHIP', 'JOB', 'COMPETITION', 'GRANT', 'FELLOWSHIP'];

export default function OpportunitiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [typeFilter, setTypeFilter] = useState(searchParams.get('type') || '');
  const [countryFilter, setCountryFilter] = useState(searchParams.get('dest') || '');
  const [educationLevelFilter, setEducationLevelFilter] = useState(searchParams.get('level') || '');
  const [search, setSearch] = useState(searchParams.get('q') || '');

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const params: any = { status: 'PUBLISHED', limit: 50 };
      if (typeFilter) params.type = typeFilter;
      if (countryFilter) params.country = countryFilter;
      if (educationLevelFilter) params.educationLevel = educationLevelFilter;
      if (search) params.search = search;

      const r = await api.get('/opportunities', { params });
      setItems(r.data.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOpportunities(); }, [typeFilter, countryFilter, educationLevelFilter, search]);

  const handleReset = () => {
    setSearch(''); setTypeFilter(''); setCountryFilter(''); setEducationLevelFilter('');
  };

  return (
    <div className="bg-secondary-50/30 min-h-screen pb-20">
      {/* Page Header */}
      <div className="bg-white border-b border-secondary-100 py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-3xl md:text-5xl font-extrabold text-secondary-900 mb-4">Find Your Next Opportunity</h1>
          <p className="text-secondary-500 max-w-2xl mx-auto text-lg">Scholarships, jobs, internships, and admissions curated for you.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-secondary-100 p-4 sm:p-6 mb-8 shadow-sm">
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-400" />
            <input
              type="text"
              placeholder="Search by title, organization, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-secondary-50 border border-secondary-200 rounded-xl text-secondary-900 focus:outline-none focus:ring-2 focus:ring-primary-100"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="w-full px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-sm font-medium">
              <option value="">All Types</option>
              {TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
            </select>
            <input type="text" placeholder="Destination / Country" value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)} className="w-full px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-sm" />
            <select value={educationLevelFilter} onChange={(e) => setEducationLevelFilter(e.target.value)} className="w-full px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-sm">
              <option value="">All Study Levels</option>
              <option value="Undergraduate">Undergraduate</option>
              <option value="Master">Masters</option>
              <option value="PhD">PhD</option>
            </select>
          </div>
          {(search || typeFilter || countryFilter || educationLevelFilter) && (
            <button onClick={handleReset} className="mt-4 text-sm font-semibold text-danger hover:underline">Clear Filters</button>
          )}
        </div>

        {/* Results Grid */}
        {loading ? (
          <div className="text-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" /></div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-secondary-100">
            <Briefcase className="w-12 h-12 text-secondary-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-secondary-900 mb-2">No Opportunities Found</h3>
            <button onClick={handleReset} className="px-6 py-2.5 bg-primary-600 text-white rounded-xl font-semibold mt-4">Clear All Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((opp) => (
              <Link to={`/opportunities/${opp.id}`} key={opp.id} className="group bg-white rounded-2xl border border-secondary-100 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col hover:-translate-y-1">
                <div className="relative h-56 w-full bg-secondary-100 overflow-hidden">
                  {opp.coverImage ? <img src={opp.coverImage} alt={opp.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /> : <div className="w-full h-full flex items-center justify-center"><Briefcase className="w-12 h-12 text-secondary-300" /></div>}
                  <div className="absolute top-4 left-4">
                    <span className="bg-white/95 backdrop-blur-sm px-4 py-1.5 rounded-full text-xs font-bold text-primary-700 shadow-sm uppercase tracking-wide">{opp.type?.replace('_', ' ')}</span>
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
      </div>
    </div>
  );
}