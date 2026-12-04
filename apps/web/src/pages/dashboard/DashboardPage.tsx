import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Briefcase, Settings, LogOut, User, 
  ArrowRight, LayoutDashboard, Search, Bell, 
  Menu, X, GraduationCap, MapPin, Calendar, Bookmark
} from 'lucide-react';
import api from '@/services/api';

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!user) return;
    
    // Fetch opportunities for dashboard
    api.get('/opportunities', { params: { status: 'PUBLISHED', limit: 6 } })
      .then(r => setOpportunities(r.data.data || []))
      .catch(() => {})
      .finally(() => setFetching(false));

    // Fetch saved bookmarks (optional, if API exists)
    api.get('/bookmarks').then(r => {
      setSavedIds(r.data.data?.map((b: any) => b.opportunityId) || []);
    }).catch(() => {});
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    window.location.href = '/login';
    return null;
  }

  const handleLogout = async () => {
    try { await logout(); } catch (e) {}
    window.location.href = '/';
  };

  const toggleSave = async (id: string) => {
    // Implement save/unsave logic
  };

  return (
    <div className="flex h-screen bg-secondary-50 overflow-hidden font-sans">
      
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
      )}

      {/* SIDEBAR (Left) */}
      <aside className={`
        fixed lg:sticky top-0 left-0 z-50 h-full w-64 bg-white border-r border-secondary-100 
        flex flex-col transition-transform duration-300 overflow-y-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-5 border-b border-secondary-100 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
            <img src="/flogo.png" alt="Future Scholars" className="h-8 w-auto" />
            <span className="text-lg font-bold text-secondary-900">Future Scholars</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 hover:bg-secondary-50 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold bg-primary-50 text-primary-700">
            <LayoutDashboard className="w-5 h-5" /> Dashboard
          </Link>
          <Link to="/opportunities" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-secondary-600 hover:bg-secondary-50 transition-colors">
            <Briefcase className="w-5 h-5" /> Scholarships
          </Link>
          <Link to="/academy" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-secondary-600 hover:bg-secondary-50 transition-colors">
            <GraduationCap className="w-5 h-5" /> Academy
          </Link>
          <Link to="/news" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-secondary-600 hover:bg-secondary-50 transition-colors">
            <Bookmark className="w-5 h-5" /> News
          </Link>
          
          <div className="pt-4 mt-4 border-t border-secondary-100">
             <Link to="/dashboard/candidate" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-secondary-600 hover:bg-secondary-50 transition-colors">
              <User className="w-5 h-5" /> My Profile
            </Link>
            <Link to="/dashboard/settings" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-secondary-600 hover:bg-secondary-50 transition-colors">
              <Settings className="w-5 h-5" /> Settings
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-secondary-100">
          <Link to="/dashboard/candidate" className="flex items-center justify-center w-full py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors shadow-sm">
            Complete Profile
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* TOP NAVBAR */}
        <header className="bg-white border-b border-secondary-100 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 flex-shrink-0">
          <div className="flex items-center gap-4 flex-1">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-secondary-500 hover:bg-secondary-50 rounded-lg">
              <Menu className="w-5 h-5" />
            </button>
            
            <div className="hidden sm:flex items-center gap-2 max-w-md w-full bg-secondary-50 px-4 py-2 rounded-full border border-secondary-100 focus-within:border-primary-300 focus-within:ring-2 focus-within:ring-primary-100 transition-all">
              <Search className="w-4 h-4 text-secondary-400" />
              <input type="text" placeholder="Search opportunities..." className="bg-transparent border-none outline-none text-sm w-full placeholder-secondary-400 text-secondary-900" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2 text-secondary-500 hover:bg-secondary-50 rounded-full relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-2 pl-3 border-l border-secondary-100">
              <div className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold text-sm">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-semibold text-secondary-900 leading-tight">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-secondary-500">Student</p>
              </div>
            </div>
            <button onClick={handleLogout} className="p-2 text-secondary-400 hover:text-danger hover:bg-danger-light/20 rounded-lg ml-2 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* DASHBOARD CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">Welcome back, {user?.firstName} 👋</h1>
                <p className="text-secondary-500 mt-1">Find your next scholarship opportunity and apply.</p>
              </div>
            </div>

            {/* FEATURED OPPORTUNITIES (Grid) */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-secondary-900">Featured Opportunities</h2>
                <Link to="/opportunities" className="text-primary-600 font-medium text-sm hover:underline flex items-center gap-1">
                  View All <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {fetching ? (
                <div className="text-center py-10"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" /></div>
              ) : opportunities.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-2xl border border-secondary-100 text-secondary-500">No opportunities found.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {opportunities.map((opp) => {
                    const isClosed = opp.computedStatus === 'CLOSED';
                    return (
                      <Link
                        to={`/opportunities/${opp.id}`}
                        key={opp.id}
                        className="group bg-white rounded-2xl border border-secondary-100 overflow-hidden transition-all flex flex-col hover:shadow-lg"
                      >
                        <div className="relative h-48 w-full bg-secondary-50 overflow-hidden flex-shrink-0">
                          {opp.coverImage ? (
                            <img src={opp.coverImage} alt={opp.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><Briefcase className="w-10 h-10 text-secondary-300" /></div>
                          )}
                          <div className="absolute top-3 left-3 flex gap-2">
                            <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary-700 shadow-sm uppercase tracking-wide">
                              {opp.type?.replace('_', ' ')}
                            </span>
                            {isClosed && (
                              <span className="bg-danger/90 text-white backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                                Closed
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="p-5 flex flex-col flex-1">
                          <h3 className="font-bold text-lg text-secondary-900 leading-tight group-hover:text-primary-600 transition-colors line-clamp-2 mb-1">
                            {opp.title}
                          </h3>
                          <p className="text-sm text-secondary-500 mb-4">{opp.organization}</p>
                          
                          <div className="mt-auto pt-4 border-t border-secondary-100 flex items-center justify-between text-xs font-medium text-secondary-600">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4 text-secondary-400" /> 
                              <span className="truncate max-w-[100px]">{opp.country || 'Global'}</span>
                            </div>
                            <div className={`flex items-center gap-1 ${isClosed ? 'text-danger' : 'text-secondary-600'}`}>
                              <Calendar className="w-4 h-4" /> 
                              <span>{opp.deadline ? new Date(opp.deadline).toLocaleDateString() : 'Open'}</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* QUICK TIPS / PROFILE (Right Side) */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-primary-50 to-white rounded-2xl border border-primary-100 p-6">
                <h4 className="font-bold text-primary-900 mb-3 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-primary-600" /> Quick Tips
                </h4>
                <ul className="space-y-3 text-sm text-primary-800">
                  <li className="flex gap-2"><span>•</span> Complete your profile to get matched 21x faster.</li>
                  <li className="flex gap-2"><span>•</span> Check deadlines regularly to avoid missing out.</li>
                  <li className="flex gap-2"><span>•</span> Save scholarships to apply for them later.</li>
                </ul>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}