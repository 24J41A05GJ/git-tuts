import React, { useState, useEffect } from 'react';
import { LayoutDashboard, ShoppingBag, FolderOpen, PackageOpen, Users, Lock, LogOut, Loader, Settings } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import ManageProducts from './pages/ManageProducts';
import ManageCategories from './pages/ManageCategories';
import ManageOrders from './pages/ManageOrders';
import ManageUsers from './pages/ManageUsers';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('adminToken') || '');
  const [user, setUser] = useState(null);
  
  // Auth Form State
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('admin123');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState('dashboard');

  // Verify token/fetch admin on load
  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data.role === 'admin') {
          setUser(data.data);
        } else {
          // If not admin or invalid token, discard
          handleLogout();
        }
      })
      .catch(() => handleLogout());
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (data.success) {
        if (data.user.role !== 'admin') {
          setAuthError('Access denied: You must be an administrator to log in here.');
          setAuthLoading(false);
          return;
        }
        localStorage.setItem('adminToken', data.token);
        setToken(data.token);
        setUser(data.user);
      } else {
        setAuthError(data.message);
      }
    } catch {
      setAuthError('Connection issues with backend API.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setToken('');
    setUser(null);
  };

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4">
        <div className="w-full max-w-md bg-slate-950 p-8 rounded-3xl border border-slate-800 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500 mx-auto">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">Admin Portal Access</h1>
            <p className="text-xs text-slate-400">Please authenticate with an administrator profile.</p>
          </div>

          {authError && <div className="p-3 bg-rose-500/10 text-rose-500 rounded-xl text-xs font-bold text-center">{authError}</div>}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-4 text-xs font-semibold text-white outline-none focus:ring-1 focus:ring-rose-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-4 text-xs font-semibold text-white outline-none focus:ring-1 focus:ring-rose-500"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-rose-500 hover:bg-rose-600 disabled:bg-slate-800 text-white rounded-xl py-2.5 text-xs font-bold transition flex justify-center items-center cursor-pointer"
            >
              {authLoading ? <Loader className="h-4.5 w-4.5 animate-spin" /> : 'Enter Portal'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard token={token} />;
      case 'products':
        return <ManageProducts token={token} />;
      case 'categories':
        return <ManageCategories token={token} />;
      case 'orders':
        return <ManageOrders token={token} />;
      case 'users':
        return <ManageUsers token={token} />;
      default:
        return <Dashboard token={token} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 border-r border-slate-850 p-6 flex flex-col justify-between">
        <div className="space-y-8">
          {/* Header Logo */}
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500 text-white shadow-md shadow-rose-500/20">
              <Settings className="h-5 w-5" />
            </div>
            <span className="text-base font-bold tracking-wider text-white">ANTIGRAVITY ADMIN</span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'products', label: 'Products Manager', icon: ShoppingBag },
              { id: 'categories', label: 'Categories Manager', icon: FolderOpen },
              { id: 'orders', label: 'Orders Manager', icon: PackageOpen },
              { id: 'users', label: 'Users Audit', icon: Users },
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                    isActive 
                      ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/10' 
                      : 'text-slate-400 hover:bg-slate-850 hover:text-white'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Admin info */}
        <div className="pt-6 border-t border-slate-850 space-y-4">
          <div className="text-xs font-semibold text-slate-400">
            <span className="block text-white font-bold">{user.name}</span>
            <span>Administrator</span>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-1.5 bg-slate-850 hover:bg-slate-800 text-red-400 rounded-xl py-2 text-xs font-bold transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Log Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8 max-w-7xl">
        {renderActiveTab()}
      </main>
    </div>
  );
}
