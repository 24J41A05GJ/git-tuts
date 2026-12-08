import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ChatBot from './components/ChatBot';
import ProductCompare from './components/ProductCompare';
import AccessibilityWidget from './components/AccessibilityWidget';

// Import Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Profile from './pages/Profile';
import Checkout from './pages/Checkout';
import PaymentSuccess from './pages/PaymentSuccess';
import Login from './pages/Login';
import Register from './pages/Register';
import Gamification from './pages/Gamification';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [pageParam, setPageParam] = useState('');
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Hashing router listener
  const parseHashRoute = () => {
    const hash = window.location.hash || '#home';
    const path = hash.slice(1); // remove '#'

    if (path === 'home' || path === '') {
      setCurrentPage('home');
      setPageParam('');
    } else if (path.startsWith('shop')) {
      setCurrentPage('shop');
      // Parse category filter query if present (e.g., #shop?category=electronics)
      const queryIndex = path.indexOf('?');
      if (queryIndex > -1) {
        const query = new URLSearchParams(path.slice(queryIndex));
        setPageParam(query.get('category') || '');
      } else {
        setPageParam('');
      }
    } else if (path.startsWith('product/')) {
      setCurrentPage('product-details');
      setPageParam(path.split('/')[1]);
    } else if (path.startsWith('cart')) {
      setCurrentPage('cart');
      setPageParam('');
    } else if (path.startsWith('wishlist')) {
      setCurrentPage('wishlist');
      if (path.startsWith('wishlist/public/')) {
        setPageParam(path.split('/')[2]);
      } else {
        setPageParam('');
      }
    } else if (path === 'profile') {
      setCurrentPage('profile');
      setPageParam('');
    } else if (path.startsWith('checkout')) {
      setCurrentPage('checkout');
      const queryIndex = path.indexOf('?');
      if (queryIndex > -1) {
        const query = new URLSearchParams(path.slice(queryIndex));
        setPageParam({
          groupBuyId: query.get('groupBuyId') || '',
          productId: query.get('productId') || ''
        });
      } else {
        setPageParam(null);
      }
    } else if (path === 'gamification') {
      setCurrentPage('gamification');
      setPageParam('');
    } else if (path.startsWith('payment-success')) {
      setCurrentPage('payment-success');
      setPageParam('');
    } else if (path === 'login') {
      setCurrentPage('login');
      setPageParam('');
    } else if (path === 'register') {
      setCurrentPage('register');
      setPageParam('');
    } else {
      setCurrentPage('home');
      setPageParam('');
    }
  };

  useEffect(() => {
    // Run route parser on mount
    parseHashRoute();

    window.addEventListener('hashchange', parseHashRoute);

    // Intercept affiliate / referral code queries
    const params = new URLSearchParams(window.location.search);
    let refCode = params.get('ref');
    
    if (!refCode && window.location.hash.includes('?')) {
      const hashQuery = window.location.hash.split('?')[1];
      const hashParams = new URLSearchParams(hashQuery);
      refCode = hashParams.get('ref');
    }

    if (refCode) {
      console.log(`Affiliate Referral Code detected: ${refCode}`);
      localStorage.setItem('affiliateRef', refCode.trim().toUpperCase());
    }

    return () => window.removeEventListener('hashchange', parseHashRoute);
  }, []);

  const handleNavigate = (page) => {
    // Clean query parameters from payment results if navigating away
    if (page === 'home') window.location.hash = '#home';
    else if (page === 'shop') window.location.hash = '#shop';
    else if (page.startsWith('product/')) window.location.hash = `#${page}`;
    else window.location.hash = `#${page}`;
  };

  const renderActivePage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={handleNavigate} />;
      case 'shop':
        return <Shop onNavigate={handleNavigate} initialCategory={pageParam} />;
      case 'product-details':
        return <ProductDetails productId={pageParam} onNavigate={handleNavigate} />;
      case 'cart':
        return <Cart onNavigate={handleNavigate} />;
      case 'wishlist':
        return <Wishlist onNavigate={handleNavigate} publicUserId={pageParam} />;
      case 'profile':
        return <Profile />;
      case 'checkout':
        return <Checkout onNavigate={handleNavigate} groupBuyParams={pageParam} />;
      case 'payment-success':
        return <PaymentSuccess onNavigate={handleNavigate} />;
      case 'login':
        return <Login onNavigate={handleNavigate} />;
      case 'register':
        return <Register onNavigate={handleNavigate} />;
      case 'gamification':
        return <Gamification onNavigate={handleNavigate} />;
      default:
        return <Home onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Skip to Content Link for Keyboard and Screen Readers */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:bg-violet-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-xl focus:z-[9999] focus:font-bold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-violet-400"
      >
        Skip to Content
      </a>

      {isOffline && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2.5 text-center text-xs font-bold z-[9999] shadow-md border-b border-amber-600/30 flex items-center justify-center gap-1.5 animate-in slide-in-from-top duration-300">
          <span>🔌 Offline Mode Active. You are browsing a cached version of the store. Cart updates will sync when reconnecting.</span>
        </div>
      )}
      {/* Header Navigation */}
      <Navbar onNavigate={handleNavigate} currentPage={currentPage} />

      {/* Main Content Area */}
      <main id="main-content" tabIndex="-1" className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-8 outline-none">
        <div key={currentPage} className="animate-page-fade-in">
          {renderActivePage()}
        </div>
      </main>

      {/* Footer Branding */}
      <Footer />

      {/* Spec parameters compare widget */}
      <ProductCompare />

      {/* Corner Floating Chatbot widget */}
      <ChatBot />

      {/* Floating Accessibility settings widget */}
      <AccessibilityWidget />
    </div>
  );
}
