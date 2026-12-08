import React, { useEffect, useState } from 'react';
import { Heart, Globe, Lock, Share2, Copy, ShoppingCart, RefreshCw } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/TranslationContext';
import ProductCard from '../components/ProductCard';

export default function Wishlist({ onNavigate, publicUserId }) {
  const { t } = useTranslation();
  const { token, user } = useAuth();
  const { wishlistItems, addToCart } = useCart();

  // Public wishlist view state
  const [publicWishlist, setPublicWishlist] = useState(null);
  const [publicOwner, setPublicOwner] = useState('');
  const [loadingPublic, setLoadingPublic] = useState(false);
  const [publicError, setPublicError] = useState('');

  // Private wishlist visibility state
  const [visibility, setVisibility] = useState('private');
  const [copied, setCopied] = useState(false);

  // Fetch private wishlist visibility on mount
  useEffect(() => {
    if (publicUserId) {
      setLoadingPublic(true);
      fetch(`/api/wishlist/public/${publicUserId}`)
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setPublicWishlist(data.data.products);
            // Public wishlist owner (can mock from user ID or retrieve)
            setPublicOwner('Shared Wishlist');
          } else {
            setPublicError(data.message || 'Wishlist is set to private or does not exist');
          }
        })
        .catch(() => setPublicError('Failed to retrieve shared wishlist.'))
        .finally(() => setLoadingPublic(false));
    } else if (token) {
      // Get current visibility of private wishlist
      fetch('/api/wishlist', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setVisibility(data.data.visibility || 'private');
          }
        });
    }
  }, [publicUserId, token]);

  const handleToggleVisibility = async (newVisibility) => {
    setVisibility(newVisibility);
    if (!token) return;
    try {
      await fetch('/api/wishlist/visibility', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ visibility: newVisibility })
      });
    } catch (err) {
      console.error('Failed to update wishlist visibility:', err);
    }
  };

  const handleCopyLink = () => {
    if (!user) return;
    const shareUrl = `${window.location.origin}/#wishlist/public/${user.id}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Add all public wishlist items to cart
  const handleAddAllToCart = async (items) => {
    if (!items || items.length === 0) return;
    for (const item of items) {
      await addToCart(item, 1);
    }
    alert('All wishlist items successfully added to your cart!');
  };

  // Render Public Wishlist View
  if (publicUserId) {
    if (loadingPublic) {
      return (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="h-8 w-8 text-violet-600 animate-spin" />
        </div>
      );
    }

    if (publicError) {
      return (
        <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl space-y-4 max-w-md mx-auto">
          <AlertCircle className="h-10 w-10 mx-auto text-rose-500" />
          <h2 className="text-lg font-bold tracking-tight text-slate-800 dark:text-white">Wishlist Private</h2>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">{publicError}</p>
          <button onClick={() => onNavigate('shop')} className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold px-6 py-2.5">Explore Products</button>
        </div>
      );
    }

    const items = publicWishlist || [];

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              🎁 {publicOwner}
            </h1>
            <p className="text-xs text-slate-450 mt-1">Add items from this wishlist to your own cart.</p>
          </div>
          {items.length > 0 && (
            <button
              onClick={() => handleAddAllToCart(items)}
              className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold px-5 py-2.5 cursor-pointer shadow-md shadow-violet-500/10 flex items-center gap-1.5"
            >
              <ShoppingCart className="h-4 w-4" /> Add All to Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-sm">
            This shared wishlist is currently empty.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {items.map((prod) => (
              <ProductCard key={prod._id} product={prod} onNavigate={onNavigate} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Render Private Wishlist View (User's own wishlist)
  if (wishlistItems.length === 0) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl space-y-6 max-w-lg mx-auto">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-400 mx-auto">
          <Heart className="h-8 w-8 stroke-1" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-slate-700 dark:text-slate-200">
          {t('emptyWishlist')}
        </h2>
        <p className="text-sm text-slate-400 max-w-xs mx-auto">Save your favorite items here to purchase them later.</p>
        <button
          onClick={() => onNavigate('shop')}
          className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold px-6 py-3 cursor-pointer shadow-md shadow-violet-500/10"
        >
          Explore Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">My Wishlist</h1>
          <p className="text-xs text-slate-450 mt-1">Manage and share your personal wedding, gift, or birthday wishlist.</p>
        </div>

        {/* Share wishlist options */}
        {user && (
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-slate-50 dark:bg-slate-850 p-1.5 rounded-xl border border-slate-100 dark:border-slate-800">
              <button
                onClick={() => handleToggleVisibility('private')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  visibility === 'private'
                    ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Lock className="h-3.5 w-3.5" /> Private
              </button>
              <button
                onClick={() => handleToggleVisibility('public')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  visibility === 'public'
                    ? 'bg-white dark:bg-slate-900 text-slate-850 dark:text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Globe className="h-3.5 w-3.5" /> Public
              </button>
            </div>

            {visibility === 'public' && (
              <button
                onClick={handleCopyLink}
                className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold px-4.5 py-2.5 cursor-pointer shadow-md shadow-violet-500/10 flex items-center gap-1.5 transition"
              >
                {copied ? <CheckCircle2 className="h-4 w-4 text-emerald-300" /> : <Share2 className="h-4 w-4" />}
                {copied ? 'Link Copied' : 'Share Wishlist'}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {wishlistItems.map((prod) => (
          <ProductCard key={prod._id} product={prod} onNavigate={onNavigate} />
        ))}
      </div>
    </div>
  );
}
