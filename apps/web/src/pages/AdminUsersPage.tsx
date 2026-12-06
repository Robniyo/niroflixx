import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { User, Shield, Check } from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch users from your API (Assuming endpoint exists)
    api.get('/admin/users').then(r => {
      setUsers(r.data.data || []);
    }).catch(() => {
      // Fallback for demo
      setUsers([
        { id: '1', firstName: 'Robert', lastName: 'Niyonkuru', email: 'admin@fscholars.online', role: 'SUPER_ADMIN' },
        { id: '2', firstName: 'John', lastName: 'Doe', email: 'john@example.com', role: 'USER' },
      ]);
    }).finally(() => setLoading(false));
  }, []);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      toast.success('Role updated successfully');
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch {
      toast.error('Failed to update role');
    }
  };

  if (loading) return <div>Loading users...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Users & Roles</h1>
        <p className="text-secondary-500">Manage all registered users and assign administrative roles.</p>
      </div>

      <div className="bg-white rounded-2xl border border-secondary-100 overflow-hidden shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-secondary-50 border-b border-secondary-100 text-secondary-600">
            <tr>
              <th className="px-6 py-4 font-medium">User</th>
              <th className="px-6 py-4 font-medium">Email</th>
              <th className="px-6 py-4 font-medium">Role</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-secondary-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-secondary-50/50">
                <td className="px-6 py-4 flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold text-xs">
                    {u.firstName?.[0]}{u.lastName?.[0]}
                  </div>
                  <span className="font-medium text-secondary-900">{u.firstName} {u.lastName}</span>
                </td>
                <td className="px-6 py-4 text-secondary-500">{u.email}</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${u.role === 'SUPER_ADMIN' ? 'bg-danger-light text-danger' : u.role === 'ADMIN' ? 'bg-primary-100 text-primary-700' : 'bg-secondary-100 text-secondary-600'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <select 
                    value={u.role} 
                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    className="px-3 py-1.5 bg-secondary-50 border rounded-lg text-sm"
                  >
                    <option value="USER">User</option>
                    <option value="ADMIN">Admin</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                    <option value="CONTENT_MANAGER">Content Manager</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}