import React from 'react';
import { ShoppingBag, Heart, Sun, Moon, User, LogOut, Menu, X, Globe, Settings, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { useTranslation } from '../context/TranslationContext';

export default function Navbar({ onNavigate, currentPage }) {
  const { user, token, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { cartItems, wishlistItems } = useCart();
  const { lang, setLang, t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const [deferredPrompt, setDeferredPrompt] = React.useState(null);
  const [showInstallBtn, setShowInstallBtn] = React.useState(false);

  React.useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBtn(true);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response to install: ${outcome}`);
      setDeferredPrompt(null);
      setShowInstallBtn(false);
    } else {
      alert('📱 BOLD Z App installation simulated! You can add this site to your mobile Home Screen or desktop applications.');
    }
  };

  const [notifications, setNotifications] = React.useState([]);
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);

  const fetchNotifications = React.useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.data);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  }, [token]);

  React.useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // Poll every 15s for instant demo response
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const handleMarkAsRead = async (id) => {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

  const navigateTo = (page) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-30 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80 transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div 
            onClick={() => navigateTo('home')} 
            className="flex items-center gap-2 cursor-pointer hover:opacity-90"
          >
            <img 
              src="/logo.svg" 
              alt="BOLD Z Logo" 
              className="h-9 w-9 rounded-xl object-contain shadow-md shadow-cyan-500/10" 
            />
            <span className="text-xl font-extrabold tracking-wider bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500 bg-clip-text text-transparent">
              BOLD Z
            </span>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <button 
              onClick={() => navigateTo('home')} 
              className={`text-sm font-semibold transition cursor-pointer ${currentPage === 'home' ? 'text-violet-600 dark:text-violet-400' : 'text-slate-600 hover:text-violet-600 dark:text-slate-300'}`}
            >
              {t('navHome')}
            </button>
            <button 
              onClick={() => navigateTo('shop')} 
              className={`text-sm font-semibold transition cursor-pointer ${currentPage === 'shop' ? 'text-violet-600 dark:text-violet-400' : 'text-slate-600 hover:text-violet-600 dark:text-slate-300'}`}
            >
              {t('navShop')}
            </button>
            <button 
              onClick={() => navigateTo('gamification')} 
              className={`text-sm font-semibold transition cursor-pointer ${currentPage === 'gamification' ? 'text-violet-600 dark:text-violet-400' : 'text-slate-600 hover:text-violet-600 dark:text-slate-300'}`}
            >
              Rewards 🎮
            </button>
            {user && user.role === 'admin' && (
              <a 
                href="http://localhost:3001" 
                target="_blank" 
                rel="noreferrer"
                className="text-sm font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
              >
                <Settings className="h-3.5 w-3.5" />
                {t('navAdmin')}
              </a>
            )}
          </div>

          {/* Action Tools */}
          <div className="hidden md:flex items-center gap-4">
            {/* Language Selector */}
            <div className="relative flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-violet-600 cursor-pointer">
              <Globe className="h-4 w-4" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-transparent text-xs font-semibold border-none outline-none cursor-pointer text-slate-600 dark:text-slate-300 focus:ring-0"
              >
                <option value="en" className="dark:bg-slate-900">EN</option>
                <option value="es" className="dark:bg-slate-900">ES</option>
                <option value="fr" className="dark:bg-slate-900">FR</option>
              </select>
            </div>
            {/* Install PWA Button */}
            <button
              onClick={handleInstallClick}
              className="flex items-center gap-1 bg-violet-600/10 hover:bg-violet-600/15 border border-violet-500/20 text-violet-600 dark:text-violet-400 text-xs font-bold px-3 py-1.5 rounded-xl transition cursor-pointer"
              title="Install Store App on your Device"
              aria-label="Install Store App on your Device"
            >
              <span>📱 Install App</span>
            </button>

            {/* Dark/Light Toggle */}
            <button
              onClick={toggleDarkMode}
              className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer text-slate-500 dark:text-slate-400"
              aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"}
            >
              {darkMode ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-slate-600" />}
            </button>

            {/* Notifications */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="relative rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer text-slate-500 dark:text-slate-400"
                  aria-label={`Toggle notifications panel, ${unreadCount} unread`}
                  aria-expanded={notificationsOpen}
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Dropdown panel */}
                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-150 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-slate-900 z-50 space-y-3">
                    <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Notifications</h4>
                      {unreadCount > 0 && (
                        <span className="text-[10px] text-rose-550 font-bold">{unreadCount} unread</span>
                      )}
                    </div>

                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {notifications.length === 0 ? (
                        <p className="text-[11px] text-slate-400 py-6 text-center">No alerts or notifications yet.</p>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif._id}
                            onClick={() => {
                              if (!notif.isRead) handleMarkAsRead(notif._id);
                              if (notif.product) {
                                setNotificationsOpen(false);
                                navigateTo(`product/${notif.product}`);
                              }
                            }}
                            className={`p-2.5 rounded-xl border text-left cursor-pointer transition flex flex-col gap-1 ${
                              notif.isRead 
                                ? 'bg-slate-50/50 dark:bg-slate-800/30 border-slate-100/50 dark:border-slate-800/50 text-slate-400' 
                                : 'bg-violet-500/5 dark:bg-violet-500/5 border-violet-500/10 hover:bg-violet-500/10 text-slate-750 dark:text-slate-200'
                            }`}
                          >
                            <div className="flex justify-between items-start gap-1">
                              <span className="text-xs font-bold leading-tight">
                                {notif.title}
                              </span>
                              {!notif.isRead && (
                                <span className="h-2 w-2 rounded-full bg-violet-600 shrink-0 mt-1"></span>
                              )}
                            </div>
                            <p className="text-[10px] leading-relaxed font-semibold text-slate-500 dark:text-slate-450">
                              {notif.message}
                            </p>
                            <span className="text-[8px] text-slate-450 self-end font-semibold">
                              {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Wishlist */}
            <button
              onClick={() => navigateTo('wishlist')}
              className="relative rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer text-slate-500 dark:text-slate-400"
              aria-label={`View wishlist, contains ${wishlistCount} items`}
            >
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-violet-600 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={() => navigateTo('cart')}
              className="relative rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer text-slate-500 dark:text-slate-400"
              aria-label={`View shopping cart, contains ${cartCount} items`}
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-violet-600 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Profile / Auth */}
            {user ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigateTo('profile')}
                  className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-violet-600 cursor-pointer"
                >
                  <User className="h-4 w-4" />
                  <span>{user.name}</span>
                </button>
                <button
                  onClick={logout}
                  className="rounded-xl p-2 hover:bg-red-500/10 text-red-500 transition cursor-pointer"
                  title="Logout"
                >
                  <LogOut className="h-4.5 w-4.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigateTo('login')}
                className="rounded-xl bg-violet-600 px-4.5 py-1.5 text-sm font-semibold text-white hover:bg-violet-700 transition cursor-pointer shadow-sm"
              >
                Log In
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleDarkMode}
              className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
            >
              {darkMode ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3">
          <button 
            onClick={() => navigateTo('home')} 
            className="block w-full text-left py-2 font-semibold text-slate-700 dark:text-slate-200"
          >
            {t('navHome')}
          </button>
          <button 
            onClick={() => navigateTo('shop')} 
            className="block w-full text-left py-2 font-semibold text-slate-700 dark:text-slate-200"
          >
            {t('navShop')}
          </button>
          <button 
            onClick={() => navigateTo('gamification')} 
            className="block w-full text-left py-2 font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1"
          >
            Rewards 🎮
          </button>
          <button 
            onClick={() => navigateTo('wishlist')} 
            className="block w-full text-left py-2 font-semibold text-slate-700 dark:text-slate-200 flex justify-between"
          >
            <span>{t('navWishlist')}</span>
            {wishlistCount > 0 && <span className="bg-violet-600 text-white rounded-full px-2 py-0.5 text-xs">{wishlistCount}</span>}
          </button>
          <button 
            onClick={() => navigateTo('cart')} 
            className="block w-full text-left py-2 font-semibold text-slate-700 dark:text-slate-200 flex justify-between"
          >
            <span>{t('navCart')}</span>
            {cartCount > 0 && <span className="bg-violet-600 text-white rounded-full px-2 py-0.5 text-xs">{cartCount}</span>}
          </button>
          {user && (
            <button 
              onClick={() => { navigateTo('profile'); setMobileMenuOpen(false); }} 
              className="block w-full text-left py-2 font-semibold text-slate-700 dark:text-slate-200 flex justify-between"
            >
              <span>Notifications</span>
              {unreadCount > 0 && <span className="bg-rose-550 text-white rounded-full px-2 py-0.5 text-xs font-bold">{unreadCount}</span>}
            </button>
          )}
          {user && user.role === 'admin' && (
            <a 
              href="http://localhost:3001" 
              target="_blank" 
              rel="noreferrer"
              className="block w-full text-left py-2 font-semibold text-rose-500"
            >
              {t('navAdmin')}
            </a>
          )}
          <hr className="border-slate-100 dark:border-slate-800" />
          {user ? (
            <div className="space-y-2">
              <button 
                onClick={() => navigateTo('profile')} 
                className="block w-full text-left py-2 font-semibold text-slate-700 dark:text-slate-300"
              >
                Profile ({user.name})
              </button>
              <button 
                onClick={logout} 
                className="block w-full text-left py-2 font-semibold text-red-500"
              >
                {t('navLogout')}
              </button>
            </div>
          ) : (
            <button 
              onClick={() => navigateTo('login')} 
              className="block w-full text-center bg-violet-600 text-white py-2 rounded-xl font-semibold"
            >
              Log In
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
