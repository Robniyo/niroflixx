import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary-50 p-4">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-primary-600">404</h1>
        <h2 className="text-2xl font-bold text-secondary-900 mt-4">Page Not Found</h2>
        <p className="text-secondary-500 mt-2 mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/" className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors">
            <Home className="w-5 h-5" /> Go Home
          </Link>
          <Link to="/opportunities" className="flex items-center gap-2 px-6 py-3 border border-secondary-200 rounded-xl font-semibold hover:bg-secondary-50 transition-colors">
            <Search className="w-5 h-5" /> Search
          </Link>
        </div>
      </div>
    </div>
  );
}