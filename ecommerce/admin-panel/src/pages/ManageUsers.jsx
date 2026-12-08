import React, { useEffect, useState } from 'react';
import { ShieldCheck, UserMinus, UserCheck, Trash2, AlertCircle } from 'lucide-react';

export default function ManageUsers({ token }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setUsers(data.data);
      }
    } catch {
      setError('Error loading user listing');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [token]);

  const handleToggleRole = async (userId, currentRole) => {
    const nextRole = currentRole === 'admin' ? 'customer' : 'admin';
    if (!window.confirm(`Are you sure you want to change this user's role to ${nextRole}?`)) return;

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: nextRole })
      });
      const data = await res.json();

      if (data.success) {
        fetchUsers();
      } else {
        alert(data.message);
      }
    } catch {
      alert('Role transition request failed.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to permanently delete this user account?')) return;

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();

      if (data.success) {
        fetchUsers();
      } else {
        alert(data.message);
      }
    } catch {
      alert('User deletion failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Users Audit</h1>
        <p className="text-xs text-slate-450 mt-1">Audit customer credentials, upgrade access levels, or suspend accounts.</p>
      </div>

      {error && <div className="p-3 bg-rose-500/10 text-rose-500 rounded-xl text-xs font-bold flex gap-1"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}

      {loading ? (
        <div className="animate-pulse bg-slate-900 h-60 rounded-2xl"></div>
      ) : users.length === 0 ? (
        <div className="text-center py-20 bg-slate-900 border border-slate-850 rounded-2xl text-slate-450 text-xs font-bold">No users registered in records.</div>
      ) : (
        <div className="bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden">
          <table className="w-full text-left text-xs font-semibold text-slate-450">
            <thead className="bg-slate-850 text-[10px] uppercase text-slate-455 tracking-wider">
              <tr>
                <th className="p-4">User Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Access Level</th>
                <th className="p-4">Account Created</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-400">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-850/30 transition">
                  <td className="p-4 text-white font-bold">{u.name}</td>
                  <td className="p-4">{u.email}</td>
                  <td className="p-4">
                    <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-lg border ${
                      u.role === 'admin'
                        ? 'bg-rose-500/15 text-rose-500 border-rose-500/20'
                        : 'bg-slate-800 text-slate-450 border-slate-750'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => handleToggleRole(u._id, u.role)}
                      className={`p-2 rounded-xl transition cursor-pointer ${
                        u.role === 'admin' 
                          ? 'text-amber-500 hover:bg-amber-500/10' 
                          : 'text-emerald-500 hover:bg-emerald-500/10'
                      }`}
                      title={u.role === 'admin' ? "Demote to Customer" : "Promote to Admin"}
                    >
                      {u.role === 'admin' ? <UserMinus className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                    </button>
                    
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => handleDeleteUser(u._id)}
                        className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl transition cursor-pointer"
                        title="Delete User Account"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
