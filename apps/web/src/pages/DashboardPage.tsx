import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Briefcase, Settings, LogOut, ArrowRight, LayoutDashboard, Search, Bell, MapPin, Calendar } from 'lucide-react';
import api from '../services/api';

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!user) return;
    api.get('/opportunities', { params: { status: 'PUBLISHED', limit: 6 } })
      .then(r => setOpportunities(r.data.data || []))
      .catch(() => setOpportunities([]))
      .finally(() => setFetching(false));
  }, [user]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>;
  if (!user) { window.location.href = '/login'; return null; }

  const handleLogout = async () => {
    try { await logout(); } catch (e) {}
    window.location.href = '/';
  };

  return (
    <div className="flex h-screen bg-secondary-50 overflow-hidden font-sans">
      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r border-secondary-100 flex flex-col hidden lg:flex">
        <div className="p-5 border-b border-secondary-100 flex items-center gap-2">
          <img src="/flogo.png" alt="Future Scholars" className="h-8 w-auto" />
          <span className="text-lg font-bold text-secondary-900">Future Scholars</span>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold bg-primary-50 text-primary-700">
            <LayoutDashboard className="w-5 h-5" /> Dashboard
          </Link>
          <Link to="/opportunities" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-secondary-600 hover:bg-secondary-50">
            <Briefcase className="w-5 h-5" /> Scholarships
          </Link>
          <Link to="/settings" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-secondary-600 hover:bg-secondary-50">
            <Settings className="w-5 h-5" /> Settings
          </Link>
        </nav>
        <div className="p-4 border-t border-secondary-100">
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-danger hover:bg-danger-light/30">
            <LogOut className="w-5 h-5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-secondary-100 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 flex-1">
            <div className="hidden sm:flex items-center gap-2 max-w-md w-full bg-secondary-50 px-4 py-2 rounded-full border border-secondary-100">
              <Search className="w-4 h-4 text-secondary-400" />
              <input type="text" placeholder="Search opportunities..." className="bg-transparent border-none outline-none text-sm w-full" />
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
                <p className="text-sm font-semibold text-secondary-900">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-secondary-500">Student</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">Welcome back, {user?.firstName} 👋</h1>
              <p className="text-secondary-500 mt-1">Find your next scholarship opportunity and apply.</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-secondary-900">Featured Opportunities</h2>
                <Link to="/opportunities" className="text-primary-600 font-medium text-sm hover:underline flex items-center gap-1">
                  View All <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {fetching ? (
                <div className="text-center py-10"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" /></div>
              ) : (opportunities?.length === 0) ? (
                <div className="text-center py-10 bg-white rounded-2xl border border-secondary-100 text-secondary-500">No opportunities found.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {opportunities?.map((opp) => (
                    <Link to={`/opportunities/${opp.id}`} key={opp.id} className="group bg-white rounded-2xl border border-secondary-100 overflow-hidden hover:shadow-lg transition-all flex flex-col">
                      <div className="relative h-48 w-full bg-secondary-100 overflow-hidden">
                        {opp.coverImage ? (
                          <img src={opp.coverImage} alt={opp.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><Briefcase className="w-10 h-10 text-secondary-300" /></div>
                        )}
                      </div>
                      <div className="p-5 flex flex-col flex-1">
                        <h3 className="font-bold text-lg text-secondary-900 leading-tight group-hover:text-primary-600 transition-colors line-clamp-2 mb-1">{opp.title}</h3>
                        <p className="text-sm text-secondary-500 mb-4">{opp.organization}</p>
                        <div className="mt-auto pt-4 border-t border-secondary-100 flex items-center justify-between text-xs font-medium text-secondary-600">
                          <div className="flex items-center gap-1"><MapPin className="w-4 h-4 text-secondary-400" /> <span className="truncate max-w-[100px]">{opp.country || 'Global'}</span></div>
                          <div className="flex items-center gap-1"><Calendar className="w-4 h-4" /> <span>{opp.deadline ? new Date(opp.deadline).toLocaleDateString() : 'Open'}</span></div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}