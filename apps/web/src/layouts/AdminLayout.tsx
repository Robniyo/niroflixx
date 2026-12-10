import { useEffect, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, Users, Settings, LogOut, Menu, X, Shield, Mail } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const links = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Opportunities', href: '/admin/opportunities', icon: Briefcase },
    { label: 'Messages', href: '/admin/messages', icon: Mail, badge: true },
    { label: 'Users & Roles', href: '/admin/users', icon: Users },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  // number of unread contact messages, refreshed every minute and whenever the inbox changes
  useEffect(() => {
    let cancelled = false;
    const load = () => {
      api
        .get('/admin/messages/unread-count')
        .then((r) => !cancelled && setUnread(Number(r.data?.data?.count) || 0))
        .catch(() => {});
    };
    load();
    const timer = setInterval(load, 60000);
    window.addEventListener('fs:messages-changed', load);
    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener('fs:messages-changed', load);
    };
  }, []);

  const handleLogout = async () => {
    try { await logout(); } catch (e) {}
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-secondary-50 overflow-hidden">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 z-50 h-full w-64 bg-secondary-900 text-white flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-5 border-b border-secondary-800 flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary-400" />
            <span className="font-bold text-lg">Admin Panel</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-secondary-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.href;
            return (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-primary-600 text-white' : 'text-secondary-400 hover:bg-secondary-800 hover:text-white'}`}
              >
                <Icon className="w-5 h-5" /> {link.label}
                {link.badge && unread > 0 && (
                  <span className="ml-auto min-w-[1.5rem] h-6 px-2 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center" aria-label={`${unread} unread messages`}>
                    {unread > 99 ? '99+' : unread}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-secondary-800">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center font-bold text-white text-sm">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-primary-400">{user?.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-2 rounded-xl text-sm font-medium text-secondary-400 hover:text-danger hover:bg-danger-light/10 transition-colors">
            <LogOut className="w-5 h-5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="lg:hidden bg-white border-b border-secondary-100 px-4 py-3 flex items-center gap-3">
          <button onClick={() => setSidebarOpen(true)} className="p-2 text-secondary-600 relative" aria-label="Open menu">
            <Menu className="w-5 h-5" />
            {unread > 0 && <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-white" />}
          </button>
          <span className="font-bold text-secondary-900">Admin Panel</span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}