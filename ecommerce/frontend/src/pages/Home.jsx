import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight, ShieldCheck, Truck, Zap } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useTranslation } from '../context/TranslationContext';
import { useCart } from '../context/CartContext';

export default function Home({ onNavigate }) {
  const { t } = useTranslation();
  const { recentlyViewed } = useCart();
  const [featured, setFeatured] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Personalized Recommendation State
  const [historyRecommendations, setHistoryRecommendations] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        // Fetch Categories
        const catRes = await fetch('/api/categories');
        const catData = await catRes.json();
        if (catData.success) setCategories(catData.data);

        // Fetch Featured Products
        const prodRes = await fetch('/api/products?sort=newest&limit=4');
        const prodData = await prodRes.json();
        if (prodData.success) setFeatured(prodData.data);

        // Fetch AI Recommendations
        const recRes = await fetch('/api/ai/recommendations?limit=4');
        const recData = await recRes.json();
        if (recData.success) setRecommended(recData.data);
      } catch (err) {
        console.error('Error fetching home page feeds:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  useEffect(() => {
    if (recentlyViewed && recentlyViewed.length > 0) {
      const lastProduct = recentlyViewed[0];
      const categoryId = lastProduct.category?._id || lastProduct.category;
      if (categoryId) {
        setHistoryLoading(true);
        fetch(`/api/products?category=${categoryId}&limit=5`)
          .then(res => res.json())
          .then(data => {
            if (data.success) {
              setHistoryRecommendations(data.data.filter(p => p._id !== lastProduct._id).slice(0, 4));
            }
          })
          .catch(err => console.error(err))
          .finally(() => setHistoryLoading(false));
      }
    }
  }, [recentlyViewed]);

  const hasHistory = recentlyViewed && recentlyViewed.length > 0;
  const lastProduct = hasHistory ? recentlyViewed[0] : null;
  const interestCategoryName = lastProduct?.category?.name || (lastProduct?.category && typeof lastProduct.category === 'object' ? lastProduct.category.name : 'your browsing');

  return (
    <div className="space-y-12">
      {/* Flipkart/Amazon Style Circular Category Quick Links */}
      <div className="flex gap-6 overflow-x-auto pb-4 pt-2 no-scrollbar justify-start md:justify-center items-center w-full scroll-smooth">
        {categories.map((cat) => (
          <div
            key={cat._id}
            onClick={() => onNavigate(`shop?category=${cat.slug}`)}
            className="flex flex-col items-center gap-1.5 cursor-pointer min-w-[72px] max-w-[80px] group transition-transform hover:scale-105"
          >
            <div className="h-14 w-14 rounded-full overflow-hidden border-2 border-slate-100 dark:border-slate-800 shadow-sm group-hover:border-violet-500 dark:group-hover:border-violet-400 group-hover:shadow-md transition-all duration-300">
              <img
                src={cat.image || 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=200'}
                alt={cat.name}
                className="h-full w-full object-cover"
              />
            </div>
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-350 text-center leading-tight tracking-tight group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
              {cat.name}
            </span>
          </div>
        ))}
      </div>
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 to-indigo-800 py-20 px-8 md:py-28 md:px-16 text-white shadow-xl shadow-indigo-500/10">
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 -mt-24 -mr-24 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-24 -ml-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl"></div>

        <div className="relative z-10 max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wider uppercase">
            <Sparkles className="h-3.5 w-3.5 text-yellow-300 fill-yellow-300 animate-pulse" />
            AI-Personalized Shopping Experience
          </div>
          <h1 className="text-4xl font-extrabold md:text-6xl tracking-tight leading-tight">
            {hasHistory ? (
              <>Welcome Back! <br />Inspired by your taste.</>
            ) : (
              <>Elevate Your Style, <br />Powered by AI.</>
            )}
          </h1>
          <p className="text-slate-200 text-sm md:text-base leading-relaxed max-w-lg">
            {hasHistory ? (
              `We've customized your shopping experience based on your interest in ${interestCategoryName}. Check out similar products picked just for you.`
            ) : (
              "Discover a curated collection of state-of-the-art products. Explore voice searching, side-by-side spec comparison, and automated sentiment-driven reviews."
            )}
          </p>
          <div className="flex gap-4 pt-2">
            <button
              onClick={() => onNavigate('shop')}
              className="flex items-center gap-1 bg-white text-indigo-950 font-bold px-6 py-3 rounded-2xl shadow-lg hover:bg-slate-100 hover:scale-105 transition duration-200 cursor-pointer"
            >
              Shop Catalog <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Personalized Recommendations Section */}
      {hasHistory && historyRecommendations.length > 0 && (
        <section className="space-y-6 animate-fadeIn bg-violet-600/5 dark:bg-violet-955/10 border border-violet-500/10 dark:border-violet-500/5 p-6 rounded-3xl">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-violet-600 dark:text-violet-400 animate-spin" />
            <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
              Inspired by your interest in {interestCategoryName}
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {historyRecommendations.map((prod) => (
              <ProductCard key={prod._id} product={prod} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      )}

      {/* Categories Horizontal */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            {t('categories')}
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <div
              key={cat._id}
              onClick={() => onNavigate(`shop?category=${cat.slug}`)}
              className="group relative h-40 overflow-hidden rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 cursor-pointer"
            >
              <img
                src={cat.image || 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=400'}
                alt={cat.name}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent flex flex-col justify-end p-4">
                <h3 className="text-white font-bold text-base leading-tight">{cat.name}</h3>
                <p className="text-[10px] text-slate-300 line-clamp-1">{cat.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-y border-slate-100 dark:border-slate-800">
        <div className="flex items-start gap-4">
          <div className="bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 p-3.5 rounded-2xl">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-slate-800 dark:text-white">Same-Day Delivery</h4>
            <p className="text-xs text-slate-400 mt-1">Get your products delivered inside 24 hours with express courier dispatch.</p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <div className="bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 p-3.5 rounded-2xl">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-slate-800 dark:text-white">Secure Encrypted Payments</h4>
            <p className="text-xs text-slate-400 mt-1">Integrated Stripe and Razorpay checkouts with advanced 3D secure layers.</p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <div className="bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 p-3.5 rounded-2xl">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-slate-800 dark:text-white">Free Returns Worldwide</h4>
            <p className="text-xs text-slate-400 mt-1">Don't like the product? Return it within 30 days for a complete refund.</p>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
          Featured Products
        </h2>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="animate-pulse bg-slate-200 dark:bg-slate-800 h-72 rounded-2xl"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featured.map((prod) => (
              <ProductCard key={prod._id} product={prod} onNavigate={onNavigate} />
            ))}
          </div>
        )}
      </section>

      {/* AI Recommendations */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-violet-600 animate-spin" />
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            {t('recommended')}
          </h2>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="animate-pulse bg-slate-200 dark:bg-slate-800 h-72 rounded-2xl"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {recommended.map((prod) => (
              <ProductCard key={prod._id} product={prod} onNavigate={onNavigate} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section className="space-y-6 bg-slate-50 dark:bg-slate-900/40 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            {t('recentlyViewed')}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {recentlyViewed.map((prod) => (
              <div 
                key={prod._id} 
                onClick={() => onNavigate(`product/${prod._id}`)}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-2.5 hover:shadow transition cursor-pointer"
              >
                <img 
                  src={prod.images[0] || 'https://images.unsplash.com/photo-153275335684-37898b6baf30?w=200'} 
                  alt={prod.name}
                  className="h-24 w-full object-cover rounded-lg"
                />
                <h4 className="font-semibold text-xs mt-2 line-clamp-1 dark:text-white">{prod.name}</h4>
                <span className="text-violet-600 dark:text-violet-400 text-xs font-bold">${prod.price.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
