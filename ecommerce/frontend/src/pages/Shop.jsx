import React, { useState, useEffect } from 'react';
import { Search, Filter, SlidersHorizontal, ChevronLeft, ChevronRight, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import VoiceSearch from '../components/VoiceSearch';
import { useTranslation } from '../context/TranslationContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductSkeleton from '../components/ProductSkeleton';

export default function Shop({ onNavigate, initialCategory = '' }) {
  const { t } = useTranslation();
  const { recentlyViewed } = useCart();
  const { token } = useAuth();
  
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(300);
  const [sort, setSort] = useState('newest');
  
  // Pagination State
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const subscriptionPlans = [
    {
      name: 'Tech Curation Box',
      price: 39.99,
      desc: 'Top-tier tech accessories, gadgets, cables, and premium geek gear handpicked by experts and delivered directly to your door monthly.',
      icon: '🎮',
      color: 'from-blue-600 to-indigo-600',
      badge: 'Gamer & Tech Choice'
    },
    {
      name: 'Beauty Curation Box',
      price: 24.99,
      desc: 'A premium, curated selection of skincare, makeup, masks, and cosmetic self-care essentials tailored to your lifestyle every month.',
      icon: '💅',
      color: 'from-pink-600 to-rose-600',
      badge: 'Self-Care Favorite'
    },
    {
      name: 'Lifestyle Curation Box',
      price: 29.99,
      desc: 'Elegant home decor, aromatherapy, books, and lifestyle items curated to spark joy and refresh your personal space.',
      icon: '🏡',
      color: 'from-amber-500 to-orange-600',
      badge: 'Best Value'
    }
  ];

  const handleSubscribe = async (planName, price) => {
    if (!token) {
      alert('Authentication required. Please log in to subscribe.');
      onNavigate('login');
      return;
    }
    
    try {
      const res = await fetch('/api/subscriptions/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ planName, price })
      });
      const data = await res.json();
      if (data.success) {
        alert(`Successfully subscribed to the ${planName}!`);
        onNavigate('profile');
      } else {
        alert(data.message || 'Subscription failed');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred during subscription process.');
    }
  };

  // Sync initialCategory query param if provided
  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  // Fetch categories on load
  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => {
        if (data.success) setCategories(data.data);
      });
  }, []);

  // Fetch filtered products with pagination appending
  useEffect(() => {
    let active = true;
    const fetchFiltered = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page,
          limit: 8,
          sort
        });

        if (search) params.append('search', search);
        if (selectedCategory) params.append('category', selectedCategory);
        if (minPrice > 0) params.append('minPrice', minPrice);
        if (maxPrice < 300) params.append('maxPrice', maxPrice);

        const res = await fetch(`/api/products?${params.toString()}`);
        const data = await res.json();
        
        if (data.success && active) {
          if (page === 1) {
            setProducts(data.data);
          } else {
            setProducts(prev => [...prev, ...data.data]);
          }
          setTotalPages(data.pagination.totalPages);
        }
      } catch (err) {
        console.error('Error fetching filtered catalog:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchFiltered();
    return () => {
      active = false;
    };
  }, [search, selectedCategory, minPrice, maxPrice, sort, page]);

  // Infinite Scroll Observer
  useEffect(() => {
    if (loading || page >= totalPages) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setPage(p => p + 1);
      }
    }, {
      rootMargin: '100px'
    });

    const trigger = document.getElementById('infinite-scroll-trigger');
    if (trigger) {
      observer.observe(trigger);
    }

    return () => {
      if (trigger) {
        observer.unobserve(trigger);
      }
    };
  }, [loading, page, totalPages]);

  const handleVoiceInput = (voiceText) => {
    setSearch(voiceText);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setMinPrice(0);
    setMaxPrice(300);
    setSort('newest');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Search Header Bar */}
      <div className="flex gap-2 w-full max-w-2xl mx-auto items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder={t('searchPlaceholder')}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-10 text-sm outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
          />
          {search && (
            <button 
              onClick={() => setSearch('')}
              className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => setPage(1)}
          className="bg-violet-600 hover:bg-violet-750 text-white rounded-xl px-5 py-2.5 text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-violet-500/10 cursor-pointer"
        >
          <Search className="h-4 w-4" /> Search
        </button>
        <VoiceSearch onSearchResult={handleVoiceInput} />
      </div>

      {/* Switcher Pill */}
      <div className="flex justify-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <button
          onClick={() => setActiveTab('products')}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'products'
              ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/10'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          🛍️ Browse Products
        </button>
        <button
          onClick={() => setActiveTab('subscriptions')}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'subscriptions'
              ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/10'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          📦 Subscription Boxes
        </button>
      </div>

      {activeTab === 'products' ? (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filter Sidebar */}
          <aside className="w-full lg:w-64 space-y-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl h-fit">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold flex items-center gap-1 text-sm dark:text-white">
                <Filter className="h-4 w-4" /> Filters
              </h3>
              <button 
                onClick={clearFilters}
                className="text-xs text-slate-400 hover:text-violet-600 cursor-pointer font-semibold"
              >
                Reset
              </button>
            </div>

            {/* Categories */}
            <div className="space-y-2.5">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Categories</h4>
              <div className="space-y-1">
                <button
                  onClick={() => { setSelectedCategory(''); setPage(1); }}
                  className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    !selectedCategory 
                      ? 'bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400' 
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  All Products
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => { setSelectedCategory(cat.slug); setPage(1); }}
                    className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      selectedCategory === cat.slug 
                        ? 'bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400' 
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range Slider */}
            <div className="space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Price Range</h4>
              <div className="space-y-1">
                <input
                  type="range"
                  min="0"
                  max="300"
                  value={maxPrice}
                  onChange={(e) => { setMaxPrice(Number(e.target.value)); setPage(1); }}
                  className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-600"
                />
                <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mt-1.5">
                  <span>$0</span>
                  <span>Max: ${maxPrice}</span>
                </div>
              </div>
            </div>

            {/* Sorting */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Sort By</h4>
              <select
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                className="w-full bg-slate-50 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg p-2 outline-none dark:text-white cursor-pointer"
              >
                <option value="newest">Newest Arrival</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>

            {/* Recently Viewed Sidebar Section */}
            {recentlyViewed && recentlyViewed.length > 0 && (
              <div className="space-y-3.5 pt-4.5 border-t border-slate-100 dark:border-slate-800">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Recently Viewed</h4>
                <div className="space-y-3.5">
                  {recentlyViewed.map((prod) => (
                    <div
                      key={prod._id}
                      onClick={() => onNavigate(`product/${prod._id}`)}
                      className="flex gap-2.5 items-center cursor-pointer group hover:bg-slate-50 dark:hover:bg-slate-800/40 p-1.5 rounded-xl transition"
                    >
                      <div className="h-10 w-10 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200/50 dark:border-slate-800">
                        <img src={prod.images[0] || 'https://images.unsplash.com/photo-153275335684-37898b6baf30?w=100'} alt={prod.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-slate-700 dark:text-slate-250 truncate group-hover:text-violet-600 dark:group-hover:text-violet-400">
                          {prod.name}
                        </p>
                        <p className="text-[10px] text-slate-400 font-extrabold">${prod.price.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Product Catalog view */}
          <div className="flex-1 space-y-8">
            {loading && page === 1 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <ProductSkeleton key={idx} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-4">
                <SlidersHorizontal className="h-10 w-10 mx-auto text-slate-400 stroke-1" />
                <h3 className="font-bold text-slate-700 dark:text-slate-300">No matching products found</h3>
                <p className="text-sm text-slate-400 max-w-xs mx-auto">Try loosening your search filters or price restrictions.</p>
                <button 
                  onClick={clearFilters}
                  className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold px-4 py-2 cursor-pointer shadow-sm"
                >
                  Clear All filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {products.map((prod) => (
                    <ProductCard key={prod._id} product={prod} onNavigate={onNavigate} />
                  ))}
                </div>

                {/* Infinite Scroll Trigger */}
                {page < totalPages && (
                  <div id="infinite-scroll-trigger" className="h-20 w-full flex items-center justify-center pt-4">
                    {loading && (
                      <div className="flex gap-2">
                        <span className="h-2.5 w-2.5 bg-violet-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="h-2.5 w-2.5 bg-violet-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="h-2.5 w-2.5 bg-violet-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="max-w-5xl mx-auto py-6 space-y-8">
          <div className="text-center space-y-2 max-w-lg mx-auto">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Curated Monthly Subscription Boxes 📦</h2>
            <p className="text-xs text-slate-400">Unlock hand-picked exclusive products delivered straight to your door every single month. Free shipping, auto-delivery, cancel or pause anytime.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {subscriptionPlans.map((plan) => (
              <div 
                key={plan.name}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition relative overflow-hidden group"
              >
                {/* Visual Accent */}
                <div className={`absolute top-0 inset-x-0 h-2 bg-gradient-to-r ${plan.color}`}></div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[2rem]">{plan.icon}</span>
                    <span className="bg-violet-600/10 text-violet-600 dark:text-violet-400 text-[9px] font-bold px-2.5 py-0.5 rounded-full border border-violet-500/10 uppercase tracking-wider">
                      {plan.badge}
                    </span>
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-lg text-slate-800 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition">
                      {plan.name}
                    </h3>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black text-slate-900 dark:text-white">${plan.price}</span>
                      <span className="text-xs text-slate-400 font-semibold">/ month</span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {plan.desc}
                  </p>
                </div>
                
                <button
                  onClick={() => handleSubscribe(plan.name, plan.price)}
                  className={`w-full text-white bg-gradient-to-r ${plan.color} hover:opacity-90 rounded-xl py-2.5 text-xs font-bold transition cursor-pointer shadow-md shadow-violet-500/10`}
                >
                  Subscribe Now
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
