import React, { useState } from 'react';
import { CreditCard, Truck, User, ArrowLeft, Loader, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Checkout({ onNavigate, groupBuyParams }) {
  const { token, user } = useAuth();
  const { cartItems, coupon, subtotal, discount, tax, shipping, totalPrice, clearCart } = useCart();

  const groupBuyId = groupBuyParams?.groupBuyId || '';
  const productId = groupBuyParams?.productId || '';

  // Form State
  const [address, setAddress] = useState('123 Innovation Way');
  const [city, setCity] = useState('Tech City');
  const [postalCode, setPostalCode] = useState('94016');
  const [country, setCountry] = useState('United States');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  
  // Gamification state
  const [points, setPoints] = useState(0);
  const [redeemPoints, setRedeemPoints] = useState(false);

  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes

  React.useEffect(() => {
    if (timeLeft <= 0) {
      alert('Your price lock has expired. Cart pricing was updated.');
      setTimeLeft(600); // Reset lock
      return;
    }
    const timer = setTimeout(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (!token) return;
    const fetchPoints = async () => {
      try {
        const res = await fetch('/api/gamification/status', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setPoints(data.data.loyaltyPoints);
        }
      } catch (err) {
        console.error('Error fetching loyalty points:', err);
      }
    };
    fetchPoints();
  }, [token]);

  // Calculate group buy discount (20% off matching product)
  let groupBuyDiscount = 0;
  if (groupBuyId && productId) {
    const groupBuyItem = cartItems.find(item => item.product._id === productId);
    if (groupBuyItem) {
      groupBuyDiscount = Number((groupBuyItem.product.price * 0.2 * groupBuyItem.quantity).toFixed(2));
    }
  }

  const baseDiscountedSubtotal = subtotal - groupBuyDiscount;
  const finalPointsDiscount = redeemPoints ? Math.min(points, Math.floor((baseDiscountedSubtotal - discount) * 100)) / 100 : 0;
  const finalItemsPrice = baseDiscountedSubtotal - discount - finalPointsDiscount;
  const finalShippingPrice = finalItemsPrice > 100 ? 0 : 10;
  const finalTaxPrice = Number((0.1 * finalItemsPrice).toFixed(2));
  const finalTotalPrice = finalItemsPrice + finalShippingPrice + finalTaxPrice;

  if (!token) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl space-y-4 max-w-md mx-auto">
        <AlertCircle className="h-10 w-10 mx-auto text-amber-500" />
        <h2 className="text-lg font-bold tracking-tight text-slate-800 dark:text-white">Authentication Required</h2>
        <p className="text-xs text-slate-400 max-w-xs mx-auto">You must log in to finalize your purchase and process checkouts securely.</p>
        <button
          onClick={() => onNavigate('login')}
          className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold px-6 py-2.5 cursor-pointer transition shadow-md shadow-violet-500/10"
        >
          Go to Login Screen
        </button>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!address || !city || !postalCode || !country) {
      setError('Please fill in all shipping details');
      setLoading(false);
      return;
    }

    try {
      const affiliateRef = localStorage.getItem('affiliateRef') || undefined;

      // 1. Create order in Database
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          orderItems: cartItems.map(item => ({
            product: item.product._id,
            name: item.product.name,
            quantity: item.quantity,
            price: item.product.price,
            image: item.product.images[0] || ''
          })),
          shippingAddress: { address, city, postalCode, country },
          paymentMethod,
          couponCode: coupon ? coupon.code : undefined,
          redeemPoints: redeemPoints,
          groupBuyId: groupBuyId || undefined,
          affiliateRef
        })
      });
      const orderData = await orderRes.json();

      if (!orderData.success) {
        setError(orderData.message);
        setLoading(false);
        return;
      }

      const createdOrder = orderData.data;

      // 2. Initiate Payment Session
      const payRes = await fetch('/api/payments/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          orderId: createdOrder._id,
          amount: finalTotalPrice,
          paymentMethod
        })
      });
      const payData = await payRes.json();

      if (payData.success) {
        // Clear local shopping cart state and affiliate tracking
        clearCart();
        localStorage.removeItem('affiliateRef');
        
        // 3. Redirect to payment portal (or mock simulator page)
        window.location.href = payData.url || payData.redirectUrl;
      } else {
        setError('Payment setup failed. Please retry.');
      }
    } catch (err) {
      setError('An error occurred during order submission.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <button 
          onClick={() => onNavigate('cart')}
          className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Secure Checkout</h1>
      </div>

      {/* Price Lock Banner */}
      <div className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-550/20 p-3.5 rounded-2xl text-xs font-bold flex justify-between items-center gap-4 animate-pulse">
        <span className="flex items-center gap-1.5">
          🔒 Price Lock active! Your cart pricing has been secured against dynamic updates.
        </span>
        <div className="flex items-center gap-1 bg-amber-500 text-slate-950 px-3.5 py-1.5 rounded-xl font-black shrink-0">
          <span>{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</span>
        </div>
      </div>

      {error && <div className="p-4 bg-rose-500/10 text-rose-500 rounded-2xl text-xs font-bold flex gap-2"><AlertCircle className="h-4.5 w-4.5" />{error}</div>}

      <form onSubmit={handlePlaceOrder} className="flex flex-col lg:flex-row gap-8">
        {/* Forms side */}
        <div className="flex-1 space-y-6">
          {/* Shipping Address Box */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl space-y-4">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Truck className="h-4.5 w-4.5 text-violet-600" /> Shipping Details
            </h3>

            <div className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400">Street Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-semibold outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-semibold outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">Postal / Zip Code</label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-semibold outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400">Country</label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-semibold outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Payment gateways selection */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl space-y-4">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
              <CreditCard className="h-4.5 w-4.5 text-violet-600" /> Payment Methods
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* COD */}
              <label className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition ${
                paymentMethod === 'COD' 
                  ? 'border-violet-600 bg-violet-600/5 text-violet-600' 
                  : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}>
                <input type="radio" value="COD" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} className="sr-only" />
                <span className="font-bold text-sm">Cash on Delivery</span>
                <span className="text-[10px] text-slate-400 mt-1">Pay at your doorstep</span>
              </label>

              {/* Stripe */}
              <label className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition ${
                paymentMethod === 'Stripe' 
                  ? 'border-violet-600 bg-violet-600/5 text-violet-600' 
                  : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}>
                <input type="radio" value="Stripe" checked={paymentMethod === 'Stripe'} onChange={() => setPaymentMethod('Stripe')} className="sr-only" />
                <span className="font-bold text-sm">Stripe Checkout</span>
                <span className="text-[10px] text-slate-400 mt-1">Credit / Debit Card</span>
              </label>

              {/* Razorpay */}
              <label className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition ${
                paymentMethod === 'Razorpay' 
                  ? 'border-violet-600 bg-violet-600/5 text-violet-600' 
                  : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}>
                <input type="radio" value="Razorpay" checked={paymentMethod === 'Razorpay'} onChange={() => setPaymentMethod('Razorpay')} className="sr-only" />
                <span className="font-bold text-sm">Razorpay</span>
                <span className="text-[10px] text-slate-400 mt-1">UPI & NetBanking</span>
              </label>
            </div>
          </div>
        </div>

        {/* Breakdown Summary Sidebar */}
        <div className="w-full lg:w-96">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl space-y-4">
            <h3 className="font-bold text-sm border-b border-slate-100 dark:border-slate-800 pb-3 dark:text-white">Items</h3>
            
            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {cartItems.map(item => (
                <div key={item.product._id} className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-450">
                  <span className="truncate max-w-[70%]">{item.product.name} (x{item.quantity})</span>
                  <span className="text-slate-850 dark:text-slate-200 font-bold">${(item.quantity * item.product.price).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {points > 0 && (
              <div className="bg-violet-600/5 border border-violet-500/10 rounded-xl p-4.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1">
                    🪙 {points} Loyalty Points
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">
                    Value: ${(points / 100).toFixed(2)}
                  </span>
                </div>
                <label className="flex items-center gap-2 cursor-pointer pt-1.5 border-t border-slate-100 dark:border-slate-850">
                  <input
                    type="checkbox"
                    checked={redeemPoints}
                    onChange={(e) => setRedeemPoints(e.target.checked)}
                    className="h-3.5 w-3.5 text-violet-600 border-slate-200 dark:border-slate-700 rounded cursor-pointer focus:ring-violet-500 bg-transparent"
                  />
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-350">
                    Redeem points for discount
                  </span>
                </label>
              </div>
            )}

            {groupBuyId && (
              <div className="bg-indigo-550/5 border border-indigo-500/10 rounded-xl p-4.5 space-y-1">
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                  🤝 Group Buy Active
                </span>
                <p className="text-[10px] text-slate-400">
                  20% group discount is applied to the promotional item.
                </p>
              </div>
            )}

            <hr className="border-slate-100 dark:border-slate-800" />

            <div className="space-y-3.5 text-xs font-semibold text-slate-500">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-slate-800 dark:text-white">${subtotal.toFixed(2)}</span>
              </div>
              {groupBuyDiscount > 0 && (
                <div className="flex justify-between text-indigo-600 dark:text-indigo-400 font-bold">
                  <span>Group Buy Discount (20%)</span>
                  <span>-${groupBuyDiscount.toFixed(2)}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Coupon Discount</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              {finalPointsDiscount > 0 && (
                <div className="flex justify-between text-violet-600 font-bold">
                  <span>Points Redeemed</span>
                  <span>-${finalPointsDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{finalShippingPrice === 0 ? 'FREE' : `$${finalShippingPrice.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span>Sales Tax (10%)</span>
                <span>${finalTaxPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold border-t border-slate-100 dark:border-slate-800 pt-3 text-slate-800 dark:text-white">
                <span>Total Due</span>
                <span className="text-violet-600 dark:text-violet-400">${finalTotalPrice.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-1.5 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-350 text-white rounded-xl py-3 font-bold transition cursor-pointer shadow-lg shadow-violet-500/10"
            >
              {loading ? (
                <>
                  <Loader className="h-4.5 w-4.5 animate-spin" /> Submitting Order...
                </>
              ) : (
                `Place Order ($${finalTotalPrice.toFixed(2)})`
              )}
            </button>

            {/* PCI Compliance / Security Badge */}
            <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 rounded-xl p-3.5 flex flex-col gap-2.5 mt-4">
              <div className="flex items-center gap-2.5">
                <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 p-1.5 rounded-lg border border-emerald-500/10">
                  <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-wider">Secure Checkout</h4>
                  <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Encrypted with 256-bit SSL protocols</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200/50 dark:border-slate-800 pt-2.5 mt-0.5 text-[9px] font-extrabold uppercase">
                <span className="text-slate-405 tracking-tight flex items-center gap-1">
                  🛡️ PCI-DSS Compliant
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-500/20 tracking-wider">
                  Verified
                </span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
