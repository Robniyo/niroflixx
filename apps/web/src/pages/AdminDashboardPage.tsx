import { Users, Briefcase, Activity, ArrowUpRight } from 'lucide-react';

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Super Admin Dashboard</h1>
        <p className="text-secondary-500">Overview of the platform's activity and metrics.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-secondary-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-secondary-900">Manage</p>
              <p className="text-sm text-secondary-500">Opportunities</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-secondary-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-accent-50 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-accent-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-secondary-900">Manage</p>
              <p className="text-sm text-secondary-500">Users & Roles</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-secondary-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-success-light rounded-xl flex items-center justify-center">
              <Activity className="w-6 h-6 text-success-dark" />
            </div>
            <div>
              <p className="text-2xl font-bold text-secondary-900">System</p>
              <p className="text-sm text-secondary-500">Status: Online</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="bg-white rounded-2xl border border-secondary-100 p-6 shadow-sm">
        <h3 className="font-bold text-lg mb-4">Quick Actions</h3>
        <div className="space-y-3">
          <a href="/admin/opportunities" className="flex items-center justify-between p-4 bg-secondary-50 rounded-xl hover:bg-primary-50 transition-colors group">
            <span className="font-medium text-secondary-900">Add or Edit Opportunities</span>
            <ArrowUpRight className="w-4 h-4 text-secondary-400 group-hover:text-primary-600" />
          </a>
          <a href="/admin/users" className="flex items-center justify-between p-4 bg-secondary-50 rounded-xl hover:bg-primary-50 transition-colors group">
            <span className="font-medium text-secondary-900">Manage Users & Assign Roles</span>
            <ArrowUpRight className="w-4 h-4 text-secondary-400 group-hover:text-primary-600" />
          </a>
        </div>
      </div>
    </div>
  );
}