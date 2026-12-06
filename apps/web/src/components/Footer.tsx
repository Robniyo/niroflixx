import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-secondary-900 text-secondary-100 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <img src="/flogo.png" alt="Future Scholars" className="h-8 w-auto" />
              <span className="font-bold text-white text-lg">Future Scholars</span>
            </Link>
            <p className="text-secondary-400 text-sm mb-6 max-w-sm">
              Learn, discover opportunities, and grow your career through one unified digital ecosystem.
            </p>
            <div className="space-y-2 text-sm text-secondary-400">
              <a href="mailto:info@fscholars.online" className="flex items-center gap-2 hover:text-white transition-colors">
                <Mail className="w-4 h-4" /> info@fscholars.online
              </a>
              <a href="tel:+250795064502" className="flex items-center gap-2 hover:text-white transition-colors">
                <Phone className="w-4 h-4" /> +250 795 064 502
              </a>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Kigali, Rwanda
              </div>
            </div>
          </div>

          <div>
            <h5 className="text-white font-semibold mb-4">Company</h5>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="text-secondary-400 hover:text-white transition-colors">About</Link></li>
              <li><Link to="/contact" className="text-secondary-400 hover:text-white transition-colors">Contact</Link></li>
              <li><Link to="/privacy" className="text-secondary-400 hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-secondary-400 hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="text-white font-semibold mb-4">Opportunities</h5>
            <ul className="space-y-2 text-sm">
              <li><Link to="/opportunities" className="text-secondary-400 hover:text-white transition-colors">Scholarships</Link></li>
              <li><Link to="/opportunities" className="text-secondary-400 hover:text-white transition-colors">Jobs</Link></li>
              <li><Link to="/opportunities" className="text-secondary-400 hover:text-white transition-colors">Internships</Link></li>
              <li><Link to="/opportunities" className="text-secondary-400 hover:text-white transition-colors">Admissions</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-secondary-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-secondary-500 text-sm">&copy; {new Date().getFullYear()} Future Scholars. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="https://github.com/Robniyo/" target="_blank" rel="noopener noreferrer" className="text-secondary-400 hover:text-white transition-colors">GitHub</a>
            <a href="https://www.youtube.com/@FUTURESCHOLAR_S" target="_blank" rel="noopener noreferrer" className="text-secondary-400 hover:text-white transition-colors">YouTube</a>
            <a href="https://instagram.com/futurescholars" target="_blank" rel="noopener noreferrer" className="text-secondary-400 hover:text-white transition-colors">Instagram</a>
            <a href="https://linkedin.com/in/robertniyonkuru" target="_blank" rel="noopener noreferrer" className="text-secondary-400 hover:text-white transition-colors">LinkedIn</a>
          </div>
        </div>
      </div>
    </footer>
  );
}