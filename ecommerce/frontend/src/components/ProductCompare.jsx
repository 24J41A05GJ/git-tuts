import React from 'react';
import { X, GitCompare, Star, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function ProductCompare() {
  const { compareItems, toggleCompare, clearCompare, addToCart } = useCart();

  if (compareItems.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl border-t border-slate-200 dark:border-slate-800 transition-all duration-300">
      <div className="mx-auto max-w-7xl px-4 py-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-violet-600" />
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">
              Product Comparison ({compareItems.length} of 3)
            </h3>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={clearCompare}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
            >
              Clear All
            </button>
            <button 
              onClick={clearCompare}
              className="rounded-full p-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Comparison grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Attributes Labels Column */}
          <div className="hidden md:flex flex-col justify-between py-2 text-xs font-semibold text-slate-400 space-y-6">
            <div className="h-28">Product</div>
            <div className="py-2 border-b border-slate-100 dark:border-slate-800">Price</div>
            <div className="py-2 border-b border-slate-100 dark:border-slate-800">Rating</div>
            <div className="py-2 border-b border-slate-100 dark:border-slate-800">Category</div>
            <div className="py-2 border-b border-slate-100 dark:border-slate-800">Availability</div>
            <div>Action</div>
          </div>

          {/* Product Data Columns */}
          {compareItems.map(prod => (
            <div key={prod._id} className="relative bg-slate-50/50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
              {/* Remove button */}
              <button
                onClick={() => toggleCompare(prod)}
                className="absolute top-2 right-2 text-slate-400 hover:text-red-500 rounded-full p-1 bg-white dark:bg-slate-800 shadow-sm cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>

              <div className="flex gap-3 md:flex-col md:gap-2">
                <img 
                  src={prod.images[0] || 'https://images.unsplash.com/photo-153275335684-37898b6baf30?w=200'} 
                  alt={prod.name}
                  className="h-16 w-16 md:h-28 md:w-full object-cover rounded-lg"
                />
                <div className="flex-1 md:h-12">
                  <h4 className="font-semibold text-sm line-clamp-2 dark:text-white mt-1">{prod.name}</h4>
                </div>
              </div>

              {/* Specs rows */}
              <div className="mt-4 space-y-4 text-sm">
                <div className="py-1 border-b border-slate-100 dark:border-slate-800 flex justify-between md:block">
                  <span className="md:hidden text-xs text-slate-400 font-medium">Price: </span>
                  <span className="font-bold text-violet-600 dark:text-violet-400">${prod.price.toFixed(2)}</span>
                </div>

                <div className="py-1 border-b border-slate-100 dark:border-slate-800 flex justify-between md:block">
                  <span className="md:hidden text-xs text-slate-400 font-medium">Rating: </span>
                  <span className="flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs font-semibold dark:text-white">{prod.rating || 'N/A'}</span>
                  </span>
                </div>

                <div className="py-1 border-b border-slate-100 dark:border-slate-800 flex justify-between md:block truncate">
                  <span className="md:hidden text-xs text-slate-400 font-medium">Category: </span>
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    {prod.category && prod.category.name ? prod.category.name : 'General'}
                  </span>
                </div>

                <div className="py-1 border-b border-slate-100 dark:border-slate-800 flex justify-between md:block">
                  <span className="md:hidden text-xs text-slate-400 font-medium">Stock: </span>
                  <span className={`text-xs font-semibold ${prod.stock > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {prod.stock > 0 ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>
              </div>

              <button
                disabled={prod.stock <= 0}
                onClick={() => addToCart(prod, 1)}
                className="mt-3 w-full bg-violet-600 hover:bg-violet-700 disabled:bg-slate-300 text-white rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1"
              >
                <Check className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          ))}

          {/* Empty columns slots placeholder if < 3 */}
          {Array.from({ length: 3 - compareItems.length }).map((_, idx) => (
            <div key={idx} className="hidden md:flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-4 text-slate-400 text-xs">
              <GitCompare className="h-6 w-6 stroke-1 mb-2 opacity-50" />
              <span>Add another product</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
