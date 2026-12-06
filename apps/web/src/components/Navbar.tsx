import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setIsOpen(false); }, [location]);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Opportunities', href: '/opportunities' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];

  const handleLogout = async () => {
    try { await logout(); } catch (e) {}
    window.location.href = '/';
  };

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 w-full ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-secondary-100' : 'bg-white'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <img src="/flogo.png" alt="Future Scholars" className="h-8 max-w-[140px] w-auto object-contain transition-transform group-hover:scale-105" />
            <span className="text-xs font-semibold text-secondary-700 whitespace-nowrap hidden sm:inline">Future Scholars</span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                to={link.href} 
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === link.href 
                    ? 'text-primary-600 bg-primary-50' 
                    : 'text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
            
            {/* Admin Link */}
            {isAdmin && (
              <Link 
                to="/admin/opportunities" 
                className="flex items-center gap-1 px-3 py-2 rounded-md text-sm font-bold text-danger bg-danger-light/20 hover:bg-danger-light/40 transition-colors ml-2"
              >
                <ShieldAlert className="w-4 h-4" /> Admin
              </Link>
            )}
          </div>

          {/* Auth Buttons (Desktop) */}
          <div className="hidden lg:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link to="/dashboard" className="flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-700 rounded-lg text-sm font-semibold hover:bg-primary-100 transition-colors">
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-secondary-500 hover:text-danger transition-colors">
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-secondary-600 hover:text-secondary-900 px-4 py-2">Sign In</Link>
                <Link to="/register" className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-semibold hover:bg-primary-700 transition-colors">Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-2">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-secondary-600 hover:text-secondary-900 rounded-md">
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="lg:hidden bg-white border-t border-secondary-100">
          <div className="px-4 py-4 space-y-1">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                to={link.href} 
                className={`block px-3 py-2.5 rounded-md text-sm font-medium ${
                  location.pathname === link.href 
                    ? 'text-primary-600 bg-primary-50' 
                    : 'text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50'
                }`}
              >
                {link.label}
              </Link>
            ))}

            {isAdmin && (
               <Link to="/admin/opportunities" className="flex items-center gap-2 px-3 py-2.5 rounded-md text-sm font-bold text-danger bg-danger-light/20">
                 <ShieldAlert className="w-4 h-4" /> Admin Panel
               </Link>
            )}
            
            <hr className="my-3" />
            
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="flex items-center gap-2 px-3 py-2.5 rounded-md text-sm font-semibold text-primary-600 bg-primary-50">
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-2 w-full px-3 py-2.5 rounded-md text-sm font-medium text-danger hover:bg-danger-light/30">
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block px-3 py-2.5 rounded-md text-sm font-medium text-secondary-600 hover:bg-secondary-50">Sign In</Link>
                <Link to="/register" className="block text-center px-3 py-2.5 rounded-md text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700">Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}