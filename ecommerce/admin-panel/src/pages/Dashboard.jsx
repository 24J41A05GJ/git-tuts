import React, { useEffect, useState } from 'react';
import { DollarSign, ShoppingCart, Users, FolderCheck, AlertTriangle, TrendingUp, Compass, Layout, Percent, Eye, ArrowRight, Check } from 'lucide-react';

export default function Dashboard({ token }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [heatmapOverlay, setHeatmapOverlay] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setStats(data.data);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return <div className="text-center py-20 text-slate-400 font-semibold animate-pulse">Loading Analytics Data...</div>;
  }

  if (!stats) {
    return <div className="text-center py-20 text-rose-500 font-semibold">Failed to load analytics dashboard.</div>;
  }

  const { metrics, lowStockProducts, categoryDistribution, monthlySales } = stats;

  // Funnel calculations
  const funnel = stats.funnelAnalysis || { homepageViews: 1000, productViews: 600, cartAdditions: 300, checkouts: 50 };
  const hViews = funnel.homepageViews;
  const pViews = funnel.productViews;
  const cAdditions = funnel.cartAdditions;
  const checkouts = funnel.checkouts;

  const pRate = ((pViews / hViews) * 100).toFixed(1);
  const cRate = ((cAdditions / pViews) * 100).toFixed(1);
  const checkRate = ((checkouts / cAdditions) * 100).toFixed(1);
  const overallRate = ((checkouts / hViews) * 100).toFixed(1);

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Dashboard Analytics</h1>
        <p className="text-xs text-slate-450 mt-1">Real-time indicators, financial charts, and intelligence forecasting modules.</p>
      </div>

      {/* Tabs list */}
      <div className="flex flex-wrap border-b border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 text-xs uppercase tracking-wider font-bold transition-all cursor-pointer ${
            activeTab === 'overview' ? 'text-violet-500 border-b-2 border-violet-500' : 'text-slate-400 hover:text-slate-350'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('clv')}
          className={`pb-3 text-xs uppercase tracking-wider font-bold transition-all cursor-pointer ${
            activeTab === 'clv' ? 'text-violet-500 border-b-2 border-violet-500' : 'text-slate-400 hover:text-slate-350'
          }`}
        >
          Top CLV Customers
        </button>
        <button
          onClick={() => setActiveTab('funnel')}
          className={`pb-3 text-xs uppercase tracking-wider font-bold transition-all cursor-pointer ${
            activeTab === 'funnel' ? 'text-violet-500 border-b-2 border-violet-500' : 'text-slate-400 hover:text-slate-350'
          }`}
        >
          Funnel Analysis
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`pb-3 text-xs uppercase tracking-wider font-bold transition-all cursor-pointer ${
            activeTab === 'inventory' ? 'text-violet-500 border-b-2 border-violet-500' : 'text-slate-400 hover:text-slate-350'
          }`}
        >
          Inventory Forecasting
        </button>
        <button
          onClick={() => setActiveTab('heatmap')}
          className={`pb-3 text-xs uppercase tracking-wider font-bold transition-all cursor-pointer ${
            activeTab === 'heatmap' ? 'text-violet-500 border-b-2 border-violet-500' : 'text-slate-400 hover:text-slate-350'
          }`}
        >
          Click Heatmap
        </button>
      </div>

      {/* TAB OVERVIEW CONTENT */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-fadeIn">
          {/* Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {/* Sales */}
            <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Total Sales Revenue</span>
                <h3 className="text-2xl font-extrabold text-white">${metrics.totalSales.toFixed(2)}</h3>
              </div>
              <div className="bg-emerald-500/10 text-emerald-500 p-3 rounded-xl">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>

            {/* Orders */}
            <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Total Orders Placed</span>
                <h3 className="text-2xl font-extrabold text-white">{metrics.totalOrders}</h3>
              </div>
              <div className="bg-rose-500/10 text-rose-500 p-3 rounded-xl">
                <ShoppingCart className="h-5 w-5" />
              </div>
            </div>

            {/* Users */}
            <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Registered Customers</span>
                <h3 className="text-2xl font-extrabold text-white">{metrics.totalUsers}</h3>
              </div>
              <div className="bg-sky-500/10 text-sky-500 p-3 rounded-xl">
                <Users className="h-5 w-5" />
              </div>
            </div>

            {/* Products */}
            <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Catalog Products</span>
                <h3 className="text-2xl font-extrabold text-white">{metrics.totalProducts}</h3>
              </div>
              <div className="bg-amber-500/10 text-amber-500 p-3 rounded-xl">
                <FolderCheck className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Sales Curve Line Chart */}
            <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-4">
              <h3 className="font-bold text-sm text-white">Monthly Sales Curve</h3>
              <div className="h-48 w-full flex items-end justify-center py-2 pr-4 relative">
                <svg viewBox="0 0 400 120" className="w-full h-full text-rose-500 overflow-visible">
                  <path
                    d="M 10 100 Q 80 80, 150 90 T 290 40 T 390 10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 10 100 Q 80 80, 150 90 T 290 40 T 390 10 L 390 110 L 10 110 Z"
                    fill="url(#gradient)"
                    className="opacity-15"
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="currentColor" />
                      <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute bottom-0 left-0 right-0 flex justify-between px-3 text-[10px] font-semibold text-slate-500 mt-2">
                  {monthlySales.map(s => <span key={s.month}>{s.month}</span>)}
                </div>
              </div>
            </div>

            {/* Categories Breakdown custom bars */}
            <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-4">
              <h3 className="font-bold text-sm text-white">Catalog Category Distribution</h3>
              <div className="space-y-3 pt-2">
                {categoryDistribution.map((cat, i) => {
                  const maxVal = Math.max(...categoryDistribution.map(c => c.productCount)) || 1;
                  const barPercent = Math.max(15, (cat.productCount / maxVal) * 100);
                  return (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold text-slate-400">
                        <span>{cat.categoryName}</span>
                        <span>{cat.productCount} products</span>
                      </div>
                      <div className="h-2 w-full bg-slate-850 rounded-full overflow-hidden">
                        <div 
                          className="bg-rose-500 h-full rounded-full transition-all"
                          style={{ width: `${barPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Warnings / Low Stock section */}
          <section className="bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center gap-1.5 text-amber-500">
              <AlertTriangle className="h-4.5 w-4.5" /> Inventory Health Alerts
            </h3>
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-slate-450 py-4">All products have healthy inventory levels (&gt; 10 units).</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-semibold text-slate-400">
                  <thead className="border-b border-slate-800 text-[10px] text-slate-500 uppercase">
                    <tr>
                      <th className="py-2.5">Product Name</th>
                      <th className="py-2.5">Category</th>
                      <th className="py-2.5 text-center">Remaining Stock</th>
                      <th className="py-2.5 text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {lowStockProducts.map((p) => (
                      <tr key={p._id}>
                        <td className="py-3 text-white truncate max-w-[200px]">{p.name}</td>
                        <td className="py-3">{p.category && p.category.name ? p.category.name : 'General'}</td>
                        <td className="py-3 text-center text-rose-500 font-extrabold">{p.stock} left</td>
                        <td className="py-3 text-right text-slate-200">${p.price.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB CUSTOMER LIFETIME VALUE CONTENT */}
      {activeTab === 'clv' && (
        <section className="bg-slate-900 border border-slate-850 p-6 rounded-3xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-lg text-white flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-violet-500" /> Customer Lifetime Value (CLV)
              </h3>
              <p className="text-xs text-slate-450 mt-0.5">Top customer aggregations ranked by total amount paid.</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-semibold text-slate-400">
              <thead className="border-b border-slate-800 text-[10px] text-slate-550 uppercase">
                <tr>
                  <th className="py-3">Customer Name</th>
                  <th className="py-3">Email Address</th>
                  <th className="py-3 text-center">Paid Orders Count</th>
                  <th className="py-3 text-right">Total Lifetime Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {!stats.customerLifetimeValue || stats.customerLifetimeValue.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-10 text-center text-slate-500 font-medium">
                      No purchase details available to build aggregated customer metrics.
                    </td>
                  </tr>
                ) : (
                  stats.customerLifetimeValue.map((cust, i) => (
                    <tr key={i} className="hover:bg-slate-850/40 transition">
                      <td className="py-4 text-white font-bold">{cust.name}</td>
                      <td className="py-4 text-slate-400">{cust.email}</td>
                      <td className="py-4 text-center text-slate-200">{cust.orderCount}</td>
                      <td className="py-4 text-right text-emerald-500 font-extrabold text-sm">${cust.totalSpend.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB FUNNEL ANALYSIS CONTENT */}
      {activeTab === 'funnel' && (
        <section className="bg-slate-900 border border-slate-850 p-6 rounded-3xl space-y-6 animate-fadeIn">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-4">
            <Compass className="h-5 w-5 text-violet-500" />
            <div>
              <h3 className="font-bold text-lg text-white">Funnel Conversion Analysis</h3>
              <p className="text-xs text-slate-450 mt-0.5">Visualize Dropout and Conversion rates across standard buying steps.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            {/* SVG Funnel Visualizer */}
            <div className="lg:col-span-2 py-4">
              <svg viewBox="0 0 400 300" className="w-full max-w-md mx-auto text-indigo-500 overflow-visible font-semibold">
                <defs>
                  <linearGradient id="f1" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0.8" />
                  </linearGradient>
                  <linearGradient id="f2" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.8" />
                  </linearGradient>
                  <linearGradient id="f3" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#a855f7" stopOpacity="0.8" />
                  </linearGradient>
                  <linearGradient id="f4" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#34d399" stopOpacity="0.8" />
                  </linearGradient>
                </defs>

                {/* Homepage polygon */}
                <polygon points="50,10 350,10 320,60 80,60" fill="url(#f1)" className="transition duration-300 hover:opacity-90" />
                <text x="200" y="36" fill="white" textAnchor="middle" fontSize="11" fontWeight="bold">Homepage Views: {hViews} (100%)</text>

                {/* Product polygon */}
                <polygon points="85,70 315,70 285,120 115,120" fill="url(#f2)" className="transition duration-300 hover:opacity-90" />
                <text x="200" y="96" fill="white" textAnchor="middle" fontSize="11" fontWeight="bold">Product Details: {pViews} ({pRate}%)</text>

                {/* Cart Additions */}
                <polygon points="120,130 280,130 250,180 150,180" fill="url(#f3)" className="transition duration-300 hover:opacity-90" />
                <text x="200" y="156" fill="white" textAnchor="middle" fontSize="11" fontWeight="bold">Cart Additions: {cAdditions} ({((cAdditions/hViews)*100).toFixed(1)}%)</text>

                {/* Checkout Completed */}
                <polygon points="155,190 245,190 220,240 180,240" fill="url(#f4)" className="transition duration-300 hover:opacity-90" />
                <text x="200" y="216" fill="white" textAnchor="middle" fontSize="11" fontWeight="bold">Purchase Checked Out: {checkouts} ({((checkouts/hViews)*100).toFixed(1)}%)</text>
              </svg>
            </div>

            {/* Numerical indicators */}
            <div className="space-y-4">
              <div className="bg-slate-850 p-4.5 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Homepage ➔ Product Detail</span>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-extrabold text-white">Conversion: {pRate}%</span>
                  <span className="text-xs text-rose-500 font-bold">Dropout: {(100 - pRate).toFixed(1)}%</span>
                </div>
              </div>
              <div className="bg-slate-850 p-4.5 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Product Detail ➔ Cart Addition</span>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-extrabold text-white">Conversion: {cRate}%</span>
                  <span className="text-xs text-rose-500 font-bold">Dropout: {(100 - cRate).toFixed(1)}%</span>
                </div>
              </div>
              <div className="bg-slate-850 p-4.5 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Cart Addition ➔ Checkout Done</span>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-extrabold text-white">Conversion: {checkRate}%</span>
                  <span className="text-xs text-rose-500 font-bold">Dropout: {(100 - checkRate).toFixed(1)}%</span>
                </div>
              </div>
              <div className="bg-emerald-500/5 p-4.5 rounded-2xl border border-emerald-500/10 text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-500 tracking-wider">Total Funnel Efficiency</span>
                <h4 className="text-2xl font-black text-emerald-500">{overallRate}%</h4>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB INVENTORY FORECAST CONTENT */}
      {activeTab === 'inventory' && (
        <section className="bg-slate-900 border border-slate-850 p-6 rounded-3xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-lg text-white flex items-center gap-2">
                <Percent className="h-5 w-5 text-violet-500" /> Inventory Stock Forecasting & Restocks
              </h3>
              <p className="text-xs text-slate-450 mt-0.5">Demands projection models and suggested stock reinforcements.</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-semibold text-slate-400">
              <thead className="border-b border-slate-800 text-[10px] text-slate-550 uppercase">
                <tr>
                  <th className="py-3">Product Name</th>
                  <th className="py-3">Category</th>
                  <th className="py-3 text-center">Current Quantity</th>
                  <th className="py-3 text-center">Projected Monthly Sales</th>
                  <th className="py-3 text-center">Suggested Restock</th>
                  <th className="py-3 text-right">Stock Safety</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {!stats.inventoryForecasting || stats.inventoryForecasting.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-slate-500 font-medium">
                      No stock details populated to execute demand forecasting.
                    </td>
                  </tr>
                ) : (
                  stats.inventoryForecasting.map((forecast, i) => (
                    <tr key={i} className="hover:bg-slate-850/40 transition">
                      <td className="py-4 text-white font-bold">{forecast.name}</td>
                      <td className="py-4 text-slate-450">{forecast.category}</td>
                      <td className="py-4 text-center text-slate-200">{forecast.currentStock} units</td>
                      <td className="py-4 text-center text-indigo-400 font-bold">{forecast.projectedDemand} units</td>
                      <td className="py-4 text-center font-extrabold">
                        {forecast.recommendedRestock > 0 ? (
                          <span className="text-rose-500">+{forecast.recommendedRestock} units</span>
                        ) : (
                          <span className="text-emerald-500">0</span>
                        )}
                      </td>
                      <td className="py-4 text-right">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-lg border ${
                          forecast.recommendedRestock > 0
                            ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                            : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                        }`}>
                          {forecast.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB HEATMAP CONTENT */}
      {activeTab === 'heatmap' && (
        <section className="bg-slate-900 border border-slate-850 p-6 rounded-3xl space-y-6 animate-fadeIn">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-lg text-white flex items-center gap-2">
                <Layout className="h-5 w-5 text-rose-500" /> Click Heatmap Overlay Simulator
              </h3>
              <p className="text-xs text-slate-450 mt-0.5">Visualize customer click density aggregates over simulated homepage grids.</p>
            </div>
            <button
              onClick={() => setHeatmapOverlay(!heatmapOverlay)}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer shadow-md ${
                heatmapOverlay 
                  ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-500/10' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-350'
              }`}
            >
              {heatmapOverlay ? 'Hide Heatmap Overlay' : 'Show Heatmap Overlay'}
            </button>
          </div>

          {/* Device Mock frame */}
          <div className="relative w-full max-w-4xl mx-auto bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden aspect-[16/10] flex flex-col shadow-2xl">
            {/* Browser Header Bar */}
            <div className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex justify-between items-center text-xs font-bold text-slate-450 select-none">
              <div className="flex items-center gap-1.5 text-white">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-600"></span>
                <span>UltraShop</span>
              </div>
              <div className="flex gap-4 text-[10px]">
                <span>Home</span>
                <span>Shop</span>
                <span>Deals</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-6 w-32 rounded-lg bg-slate-850 border border-slate-800"></div>
                <div className="h-6 w-6 rounded bg-slate-850"></div>
              </div>
            </div>

            {/* Simulating Content Viewport */}
            <div className="flex-1 p-6 space-y-6 overflow-y-auto select-none relative">
              {/* Hero Banner Grid */}
              <div className="bg-gradient-to-r from-violet-950 to-indigo-950 border border-violet-500/10 p-8 rounded-xl space-y-3 relative overflow-hidden">
                <span className="text-[9px] uppercase font-bold text-violet-400">Promo Offers</span>
                <h4 className="text-xl font-extrabold text-white">Summer Sale: 50% Discount</h4>
                <p className="text-[10px] text-slate-400 max-w-xs">Upgrade your lifestyle with state-of-the-art catalog devices and accessories.</p>
                <div className="inline-block bg-violet-600 text-white text-[10px] font-bold px-4 py-1.5 rounded-lg">
                  Shop Now
                </div>
              </div>

              {/* Mock Categories grid */}
              <div className="space-y-2">
                <h5 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Top Categories</h5>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl text-center">
                    <div className="h-8 w-8 rounded-full bg-slate-850 mx-auto mb-2"></div>
                    <span className="text-[10px] text-white font-bold">Electronics</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl text-center">
                    <div className="h-8 w-8 rounded-full bg-slate-850 mx-auto mb-2"></div>
                    <span className="text-[10px] text-white font-bold">Fashion Wear</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl text-center">
                    <div className="h-8 w-8 rounded-full bg-slate-850 mx-auto mb-2"></div>
                    <span className="text-[10px] text-white font-bold">Books & Study</span>
                  </div>
                </div>
              </div>

              {/* Heatmap density dots overlays */}
              {heatmapOverlay && (
                <div className="absolute inset-0 pointer-events-none z-10">
                  {/* Overlay 1: Navigation Search bar */}
                  <div className="absolute top-[3%] right-[7%] h-12 w-12 rounded-full bg-red-500/30 shadow-[0_0_20px_15px_rgba(239,68,68,0.4)] flex items-center justify-center animate-pulse pointer-events-auto cursor-help group">
                    <span className="hidden group-hover:block absolute top-14 bg-slate-900 text-white text-[10px] px-2.5 py-1.5 rounded border border-slate-700 font-bold whitespace-nowrap shadow-xl">
                      Search Bar: 3,450 clicks (Hot spot)
                    </span>
                  </div>

                  {/* Overlay 2: Hero CTA button */}
                  <div className="absolute top-[34%] left-[13%] h-12 w-12 rounded-full bg-amber-500/30 shadow-[0_0_20px_15px_rgba(245,158,11,0.4)] flex items-center justify-center animate-pulse pointer-events-auto cursor-help group">
                    <span className="hidden group-hover:block absolute top-14 bg-slate-900 text-white text-[10px] px-2.5 py-1.5 rounded border border-slate-700 font-bold whitespace-nowrap shadow-xl">
                      CTA button: 2,120 clicks (Warm spot)
                    </span>
                  </div>

                  {/* Overlay 3: Categories grid left card */}
                  <div className="absolute top-[67%] left-[14%] h-14 w-14 rounded-full bg-red-500/30 shadow-[0_0_22px_18px_rgba(239,68,68,0.4)] flex items-center justify-center animate-pulse pointer-events-auto cursor-help group">
                    <span className="hidden group-hover:block absolute top-16 bg-slate-900 text-white text-[10px] px-2.5 py-1.5 rounded border border-slate-700 font-bold whitespace-nowrap shadow-xl">
                      Electronics: 3,890 clicks (Hot spot)
                    </span>
                  </div>

                  {/* Overlay 4: Logo Link (top-left) */}
                  <div className="absolute top-[3%] left-[7%] h-8 w-8 rounded-full bg-blue-500/30 shadow-[0_0_15px_10px_rgba(59,130,246,0.3)] flex items-center justify-center animate-pulse pointer-events-auto cursor-help group">
                    <span className="hidden group-hover:block absolute top-10 bg-slate-900 text-white text-[10px] px-2.5 py-1.5 rounded border border-slate-700 font-bold whitespace-nowrap shadow-xl">
                      Logo Link: 450 clicks (Cool spot)
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
