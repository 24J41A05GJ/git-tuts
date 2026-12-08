import React, { useState } from 'react';
import { ShoppingCart, Trash2, ArrowRight, Sparkles, Tag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useTranslation } from '../context/TranslationContext';

export default function Cart({ onNavigate }) {
  const { t } = useTranslation();
  const {
    cartItems,
    updateCartQuantity,
    removeFromCart,
    addToCart,
    savedLaterItems,
    saveForLater,
    moveToCart,
    removeSavedLater,
    bundleDiscount,
    coupon,
    couponError,
    applyCoupon,
    clearCoupon,
    subtotal,
    discount,
    tax,
    shipping,
    totalPrice
  } = useCart();

  const [couponCode, setCouponCode] = useState('');
  const [sharing, setSharing] = useState(false);
  const [showAbandonModal, setShowAbandonModal] = useState(false);

  React.useEffect(() => {
    const parseSharedCart = async () => {
      const hash = window.location.hash || '';
      const shareIndex = hash.indexOf('?share=');
      if (shareIndex > -1) {
        const base64 = hash.slice(shareIndex + 7);
        try {
          const decoded = decodeURIComponent(escape(atob(base64)));
          const items = JSON.parse(decoded);
          
          setSharing(true);
          // Bulk load into cart
          for (const item of items) {
            const res = await fetch(`/api/products/${item.id}`);
            const data = await res.json();
            if (data.success) {
              await addToCart(data.data, item.q);
            }
          }
          alert('Cart successfully loaded from shared link!');
          window.location.hash = '#cart';
        } catch (err) {
          console.error('Failed to parse shared cart:', err);
        } finally {
          setSharing(false);
        }
      }
    };
    parseSharedCart();
  }, [window.location.hash]);

  const handleShareCart = () => {
    try {
      const itemsData = cartItems.map(item => ({
        id: item.product._id,
        q: item.quantity
      }));
      const serialized = JSON.stringify(itemsData);
      const base64 = btoa(unescape(encodeURIComponent(serialized)));
      const shareUrl = `${window.location.origin}/#cart?share=${base64}`;
      navigator.clipboard.writeText(shareUrl);
      alert('Cart share link copied to clipboard!');
    } catch (err) {
      console.error(err);
      alert('Failed to generate sharing link.');
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const success = await applyCoupon(couponCode);
    if (success) {
      setCouponCode('');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl space-y-6 max-w-lg mx-auto">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-400 mx-auto">
          <ShoppingCart className="h-8 w-8 stroke-1" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-slate-700 dark:text-slate-200">
          {t('emptyCart')}
        </h2>
        <p className="text-sm text-slate-400 max-w-xs mx-auto">Add products to your cart and experience our high-speed checkout flow.</p>
        <button
          onClick={() => onNavigate('shop')}
          className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold px-6 py-3 cursor-pointer shadow-md shadow-violet-500/10"
        >
          Explore Products
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Shopping Cart</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Cart items list */}
        <div className="flex-1 space-y-4">
          {cartItems.map((item) => {
            const product = item.product || {};
            const basePrice = product.price || 0;
            const quantity = item.quantity || 1;
            
            const getB2BUnitPrice = (bp, qty) => {
              if (qty >= 51) return Number((bp * 0.75).toFixed(2));
              if (qty >= 11) return Number((bp * 0.85).toFixed(2));
              return bp;
            };
            const itemPrice = getB2BUnitPrice(basePrice, quantity);
            const isBulk = quantity >= 11;
            return (
              <div 
                key={product._id} 
                className="flex items-center gap-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl"
              >
                <img
                  src={product.images && product.images[0] ? product.images[0] : 'https://images.unsplash.com/photo-153275335684-37898b6baf30?w=200'}
                  alt={product.name}
                  className="h-16 w-16 object-cover rounded-xl bg-slate-50 border border-slate-100 dark:border-slate-800"
                />

                <div className="flex-1 min-w-0">
                  <h3 
                    onClick={() => onNavigate(`product/${product._id}`)}
                    className="font-bold text-slate-800 dark:text-white text-sm line-clamp-1 cursor-pointer hover:text-violet-600"
                  >
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-violet-600 dark:text-violet-400 font-extrabold text-xs">${itemPrice.toFixed(2)}</span>
                    {isBulk && (
                      <span className="bg-violet-600/10 text-violet-600 dark:text-violet-400 text-[9px] font-bold px-1.5 py-0.5 rounded border border-violet-500/10 uppercase tracking-tight">
                        💼 B2B {quantity >= 51 ? '-25%' : '-15%'} Bulk
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions controller group */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Quantity controller */}
                  <div className="flex items-center rounded-lg bg-slate-100 dark:bg-slate-850 p-0.5">
                    <button
                      onClick={() => updateCartQuantity(product._id, item.quantity - 1)}
                      className="px-2 py-1 font-bold text-xs text-slate-500 hover:opacity-85 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-2 font-semibold text-xs dark:text-white">{item.quantity}</span>
                    <button
                      onClick={() => updateCartQuantity(product._id, item.quantity + 1)}
                      className="px-2 py-1 font-bold text-xs text-slate-500 hover:opacity-85 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => saveForLater(product._id)}
                    className="text-[10px] font-bold text-slate-550 dark:text-slate-400 bg-slate-50 dark:bg-slate-850 hover:bg-violet-500/10 px-2 py-1.5 rounded-lg border border-slate-200/40 dark:border-slate-800 transition cursor-pointer whitespace-nowrap"
                  >
                    Save for Later
                  </button>

                  {/* Delete button */}
                  <button
                    onClick={() => removeFromCart(product._id)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/5 rounded-xl transition cursor-pointer"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Saved for Later Shelf */}
        {savedLaterItems.length > 0 && (
          <div className="mt-8 space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
              ⏱️ Saved for Later ({savedLaterItems.length})
            </h2>
            <div className="space-y-3">
              {savedLaterItems.map((item) => {
                const product = item.product || {};
                return (
                  <div 
                    key={product._id} 
                    className="flex items-center gap-4 bg-slate-50/50 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800 p-4 rounded-2xl"
                  >
                    <img
                      src={product.images && product.images[0] ? product.images[0] : 'https://images.unsplash.com/photo-153275335684-37898b6baf30?w=200'}
                      alt={product.name}
                      className="h-14 w-14 object-cover rounded-xl bg-slate-50 border border-slate-150 dark:border-slate-800 grayscale"
                    />

                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-655 dark:text-slate-400 text-sm line-clamp-1">
                        {product.name}
                      </h3>
                      <p className="text-slate-400 text-xs font-semibold mt-0.5">${(product.price || 0).toFixed(2)}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => moveToCart(product._id)}
                        className="bg-violet-600 hover:bg-violet-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        Move to Cart
                      </button>
                      <button
                        onClick={() => removeSavedLater(product._id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Pricing breakdown summary */}
        <div className="w-full lg:w-96 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl space-y-5">
            <h3 className="font-bold text-sm border-b border-slate-100 dark:border-slate-800 pb-3 dark:text-white">Order Summary</h3>

            {/* Calculations rows */}
            <div className="space-y-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-slate-800 dark:text-white">${subtotal.toFixed(2)}</span>
              </div>

              {bundleDiscount > 0 && (
                <div className="flex justify-between text-violet-600 dark:text-violet-400 font-bold">
                  <span>🎁 Bundle Deals (Buy 3 Pay 2)</span>
                  <span>-${bundleDiscount.toFixed(2)}</span>
                </div>
              )}

              {discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span className="flex items-center gap-1"><Tag className="h-3 w-3" /> Discount ({coupon.code})</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-slate-800 dark:text-white">{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
              </div>

              <div className="flex justify-between">
                <span>Sales Tax (10%)</span>
                <span className="text-slate-800 dark:text-white">${tax.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-sm font-extrabold border-t border-slate-100 dark:border-slate-800 pt-3 text-slate-800 dark:text-white">
                <span>{t('totalPrice')}</span>
                <span className="text-violet-600 dark:text-violet-400">${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            {/* Coupons utility Form */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Enter Coupon (e.g. SAVE10)"
                className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
              />
              <button
                type="submit"
                className="bg-slate-900 dark:bg-slate-850 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-bold px-3 py-2 cursor-pointer transition"
              >
                Apply
              </button>
            </form>
            {couponError && <p className="text-[10px] text-red-500 font-semibold">{couponError}</p>}
            {coupon && (
              <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 rounded-xl px-3 py-1.5 text-xs font-bold">
                <span className="flex items-center gap-1"><Tag className="h-3 w-3" /> Active Coupon: {coupon.code}</span>
                <button type="button" onClick={clearCoupon} className="text-emerald-600 hover:text-emerald-700 cursor-pointer"><X className="h-3.5 w-3.5" /></button>
              </div>
            )}

            <button
              onClick={() => onNavigate('checkout')}
              className="w-full flex items-center justify-center gap-1 bg-violet-600 hover:bg-violet-700 text-white rounded-xl py-3 font-bold transition cursor-pointer shadow-lg shadow-violet-500/15"
            >
              Proceed to checkout <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleShareCart}
              className="w-full flex items-center justify-center gap-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 rounded-xl py-2.5 mt-2.5 text-xs font-bold transition cursor-pointer"
            >
              Share Cart 🤝
            </button>

            <button
              type="button"
              onClick={() => setShowAbandonModal(true)}
              className="w-full flex items-center justify-center gap-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl py-2 mt-2 text-xs font-bold transition cursor-pointer border border-slate-200/50 dark:border-slate-800"
            >
              Preview Abandonment Email ✉️
            </button>
          </div>
        </div>
      </div>

      {/* Abandonment Email Preview Modal */}
      {showAbandonModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl max-w-lg w-full flex flex-col gap-5 shadow-2xl relative overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
                <span>✉️ Cart Abandonment Email Simulation</span>
              </h3>
              <button 
                onClick={() => setShowAbandonModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-650 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Email Canvas Preview */}
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 p-6 rounded-2xl max-h-[60vh] overflow-y-auto space-y-6">
              {/* Email Header */}
              <div className="text-center space-y-2 border-b border-slate-200 dark:border-slate-800 pb-4">
                <span className="text-2xl">🛒</span>
                <h4 className="text-base font-extrabold text-slate-800 dark:text-white">Did you forget something?</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Complete your purchase now and enjoy an exclusive <b>10% OFF</b> discount with coupon code <b>COMEBACK10</b>!</p>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div key={item.product._id} className="flex gap-3 items-center border-b border-slate-100 dark:border-slate-900/60 pb-2">
                    <img 
                      src={item.product.images[0] || 'https://images.unsplash.com/photo-153275335684-37898b6baf30?w=100'} 
                      alt={item.product.name} 
                      className="h-10 w-10 object-cover rounded-lg border border-slate-200 dark:border-slate-800"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-850 dark:text-slate-250 truncate">{item.product.name}</p>
                      <p className="text-[10px] text-slate-400 font-semibold">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-xs font-extrabold text-violet-600 dark:text-violet-400">${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Email Footer / CTA */}
              <div className="text-center pt-2">
                <button
                  onClick={() => {
                    setShowAbandonModal(false);
                    applyCoupon('COMEBACK10');
                  }}
                  className="bg-violet-650 hover:bg-violet-750 text-white text-xs font-bold px-6 py-2.5 rounded-xl transition shadow-md shadow-violet-550/20 cursor-pointer"
                >
                  Apply 10% Coupon & Finish Checkout
                </button>
                <p className="text-[9px] text-slate-405 mt-3">This is a simulation of the automated trigger email that gets fired when a shopping session is abandoned.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
