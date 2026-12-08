import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Package, ArrowRight, Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PaymentSuccess({ onNavigate }) {
  const { token } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // Parse order ID from URL params
  const query = new URLSearchParams(window.location.search);
  const orderId = query.get('orderId');
  const method = query.get('method') || 'Card';

  useEffect(() => {
    if (!orderId || !token) {
      setLoading(false);
      return;
    }

    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setOrder(data.data);
        }
      } catch (err) {
        console.error('Error loading order on confirmation:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, token]);

  const handleDownloadInvoice = () => {
    if (!orderId || !token) return;
    // Simple window open to trigger pdf kit stream attachment download
    window.open(`/api/orders/${orderId}/invoice?auth_token=${token}`, '_blank');
  };

  if (loading) {
    return <div className="text-center py-20 animate-pulse text-slate-400 font-semibold">Updating order records...</div>;
  }

  return (
    <div className="max-w-xl mx-auto text-center space-y-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-3xl shadow-xl">
      {/* Checkmark Animation header */}
      <div className="space-y-3">
        <CheckCircle2 className="h-16 w-16 mx-auto text-emerald-500 animate-bounce" />
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">Order Confirmed!</h1>
        <p className="text-xs text-slate-400">Thank you for your purchase. Your payment via **{method}** has been processed successfully.</p>
      </div>

      {order && (
        <div className="bg-slate-50 dark:bg-slate-850 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/50 text-left text-xs font-semibold text-slate-500 dark:text-slate-405 space-y-3">
          <div className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <span>Order Reference</span>
            <span className="text-slate-800 dark:text-white font-bold">#{order._id.toString().toUpperCase().slice(-6)}</span>
          </div>
          <div className="flex justify-between">
            <span>Items Subtotal</span>
            <span className="text-slate-800 dark:text-white">${order.itemsPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax (10%)</span>
            <span className="text-slate-800 dark:text-white">${order.taxPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span className="text-slate-800 dark:text-white">${order.shippingPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm font-extrabold text-slate-800 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800">
            <span>Total Paid</span>
            <span className="text-violet-600 dark:text-violet-400">${order.totalPrice.toFixed(2)}</span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
        {order && (
          <button
            onClick={handleDownloadInvoice}
            className="flex items-center justify-center gap-1.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl px-5 py-3 text-xs font-bold transition cursor-pointer"
          >
            <Download className="h-4 w-4" /> Download PDF Invoice
          </button>
        )}
        <button
          onClick={() => onNavigate('profile')}
          className="flex items-center justify-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-5 py-3 text-xs font-bold transition cursor-pointer shadow-md shadow-violet-500/10"
        >
          <Package className="h-4 w-4" /> Track My Orders
        </button>
      </div>

      <button
        onClick={() => onNavigate('shop')}
        className="text-xs text-slate-400 hover:text-violet-600 cursor-pointer font-bold inline-flex items-center gap-1 hover:underline"
      >
        Continue shopping <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
