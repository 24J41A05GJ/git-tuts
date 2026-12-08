import React from 'react';
import { Star, Heart, GitCompare, Eye, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useTranslation } from '../context/TranslationContext';

export default function ProductCard({ product, onNavigate }) {
  const { wishlistItems, toggleWishlist, addToCart, toggleCompare, compareItems } = useCart();
  const { t } = useTranslation();

  const isWishlisted = wishlistItems.some(item => item._id === product._id);
  const isCompared = compareItems.some(item => item._id === product._id);

  // Calculate discount percentage
  const discountPercent = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product, 1);
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleCompare = (e) => {
    e.stopPropagation();
    toggleCompare(product);
  };

  return (
    <div 
      onClick={() => onNavigate(`product/${product._id}`)}
      className="group relative bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between cursor-pointer"
    >
      {/* Badges / Hover Tools */}
      <div className="relative overflow-hidden aspect-square bg-slate-100 dark:bg-slate-800">
        <img
          src={product.images[0] || 'https://images.unsplash.com/photo-153275335684-37898b6baf30?w=600'}
          alt={product.name}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md shadow-sm transition-all duration-200 cursor-pointer ${
            isWishlisted 
              ? 'bg-rose-500 text-white' 
              : 'bg-white/80 text-slate-600 dark:bg-slate-800/80 dark:text-slate-300 hover:bg-rose-500 hover:text-white'
          }`}
        >
          <Heart className="h-4 w-4 fill-current" />
        </button>

        {/* Compare & Quick View Tools */}
        <div className="absolute bottom-3 left-3 flex gap-2">
          {/* Compare Button */}
          <button
            onClick={handleCompare}
            className={`p-2 rounded-xl backdrop-blur-md shadow-sm transition-all duration-200 cursor-pointer ${
              isCompared 
                ? 'bg-violet-600 text-white' 
                : 'bg-white/80 text-slate-600 dark:bg-slate-800/80 dark:text-slate-300 hover:bg-violet-600 hover:text-white'
            }`}
            title="Compare Product"
          >
            <GitCompare className="h-4 w-4" />
          </button>
        </div>

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg">
            -{discountPercent}% OFF
          </span>
        )}
      </div>

      {/* Info Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category */}
          <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
            {product.category && product.category.name ? product.category.name : 'General'}
          </span>

          {/* Name */}
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mt-1 line-clamp-2 leading-snug group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
            {product.name}
          </h3>

          {/* Ratings */}
          <div className="flex items-center gap-1 mt-2">
            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{product.rating}</span>
            <span className="text-[10px] text-slate-400">({product.numReviews})</span>
          </div>
        </div>

        {/* Price & Cart Actions */}
        <div className="flex items-center justify-between mt-4">
          <div className="flex flex-col">
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-[10px] text-slate-400 line-through">${product.compareAtPrice.toFixed(2)}</span>
            )}
            <span className="text-base font-bold text-violet-600 dark:text-violet-400">${product.price.toFixed(2)}</span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 hover:bg-violet-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 hover:scale-105 transition-all text-white cursor-pointer shadow-sm shadow-violet-500/10"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
