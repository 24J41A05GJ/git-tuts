import React, { useEffect, useState } from 'react';
import { Package, Truck, Calendar, DollarSign, ChevronDown, ChevronUp, Download, Check, RefreshCw } from 'lucide-react';

export default function ManageOrders({ token }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  
  // Update fields
  const [statusVal, setStatusVal] = useState('');
  const [trackingNumberVal, setTrackingNumberVal] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setOrders(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const toggleOrderExpand = (order) => {
    if (expandedOrder === order._id) {
      setExpandedOrder(null);
    } else {
      setExpandedOrder(order._id);
      setStatusVal(order.orderStatus);
      setTrackingNumberVal(order.trackingNumber || '');
    }
  };

  const handleUpdateStatus = async (orderId) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: statusVal, trackingNumber: trackingNumberVal })
      });
      const data = await res.json();
      
      if (data.success) {
        alert('Order status milestones updated successfully!');
        fetchOrders(); // reload
        setExpandedOrder(null);
      }
    } catch {
      alert('Failed to update status');
    }
  };

  const handleDownloadInvoice = (orderId) => {
    window.open(`/api/orders/${orderId}/invoice?auth_token=${token}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Orders Manager</h1>
          <p className="text-xs text-slate-450 mt-1">Audit transactions, change milestones, and supply courier tracking codes.</p>
        </div>
        <button 
          onClick={fetchOrders}
          className="rounded-xl p-2 bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-400 cursor-pointer"
        >
          <RefreshCw className="h-4.5 w-4.5" />
        </button>
      </div>

      {loading ? (
        <div className="animate-pulse bg-slate-900 h-60 rounded-2xl"></div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-slate-900 border border-slate-850 rounded-2xl text-slate-450 text-xs">No orders placed yet.</div>
      ) : (
        <div className="space-y-3 text-xs font-semibold text-slate-400">
          {orders.map((order) => {
            const isExpanded = expandedOrder === order._id;
            return (
              <div 
                key={order._id}
                className="bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow-sm hover:shadow transition"
              >
                {/* Brief details bar */}
                <div 
                  onClick={() => toggleOrderExpand(order)}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4.5 gap-4 cursor-pointer hover:bg-slate-850/30"
                >
                  <div className="flex gap-4">
                    <div className="bg-slate-800 p-2.5 rounded-xl text-slate-400 flex items-center justify-center">
                      <Package className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm">Order #{order._id.toString().toUpperCase().slice(-6)}</h4>
                      <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> {new Date(order.createdAt).toLocaleDateString()} &bull; Buyer: {order.user ? order.user.name : 'Unknown User'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-6">
                    <div className="md:text-right">
                      <span className="text-[10px] text-slate-500 block">Total Due</span>
                      <span className="text-sm font-extrabold text-rose-500">${order.totalPrice.toFixed(2)}</span>
                    </div>

                    {order.isSuspicious && (
                      <span className="text-[9px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1 animate-pulse">
                        ⚠️ FRAUD SUSPECT
                      </span>
                    )}

                    <span className={`text-[10px] font-bold tracking-wide uppercase px-2.5 py-1 rounded-lg border ${
                      order.orderStatus === 'Delivered'
                        ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                        : order.orderStatus === 'Cancelled'
                          ? 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                          : 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
                    }`}>
                      {order.orderStatus}
                    </span>

                    {isExpanded ? <ChevronUp className="h-4.5 w-4.5 text-slate-400" /> : <ChevronDown className="h-4.5 w-4.5 text-slate-400" />}
                  </div>
                </div>

                {/* Expanded state modifiers */}
                {isExpanded && (
                  <div className="border-t border-slate-850 p-5 bg-slate-950/40 space-y-6">
                    {order.isSuspicious && (
                      <div className="bg-rose-500/5 border border-rose-500/15 p-4 rounded-xl space-y-1 text-rose-350">
                        <h6 className="font-extrabold text-[10px] tracking-wider uppercase flex items-center gap-1 text-rose-400">
                          ⚠️ Fraud Detection Suspicious Flag
                        </h6>
                        <p className="text-[11px] leading-relaxed font-semibold">
                          Reason: <span className="text-white italic font-bold">{order.suspiciousReason}</span>
                        </p>
                      </div>
                    )}
                    
                    {/* Management details row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-slate-850">
                      
                      {/* Products items details */}
                      <div className="space-y-3.5">
                        <h5 className="font-bold text-[10px] uppercase tracking-wider text-slate-500">Purchased Items</h5>
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                          {order.orderItems.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-xs font-semibold text-slate-400">
                              <span>{item.name} (x{item.quantity})</span>
                              <span className="text-white font-bold">${(item.quantity * item.price).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Status Modifiers Form */}
                      <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-2xl space-y-4">
                        <h5 className="font-bold text-xs text-white">Modify Delivery Status</h5>
                        
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-500">Order Milestones</label>
                            <select
                              value={statusVal}
                              onChange={(e) => setStatusVal(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white outline-none focus:ring-1 focus:ring-rose-500"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-500">Courier Tracking Reference</label>
                            <input
                              type="text"
                              value={trackingNumberVal}
                              onChange={(e) => setTrackingNumberVal(e.target.value)}
                              placeholder="e.g. UPS-1234567"
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white outline-none focus:ring-1 focus:ring-rose-500"
                            />
                          </div>

                          <div className="flex gap-3 pt-1">
                            <button
                              onClick={() => handleUpdateStatus(order._id)}
                              className="flex-1 bg-rose-500 hover:bg-rose-600 text-white rounded-xl py-2 font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Check className="h-4 w-4" /> Save Modifications
                            </button>
                            <button
                              onClick={() => handleDownloadInvoice(order._id)}
                              className="bg-slate-800 hover:bg-slate-700 text-white rounded-xl p-2 cursor-pointer transition"
                              title="Download PDF Invoice file"
                            >
                              <Download className="h-4.5 w-4.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Shipping info row footer */}
                    <div className="flex flex-col sm:flex-row justify-between gap-4 text-xs font-semibold text-slate-500">
                      <div>
                        <span className="block text-slate-400">Shipping Destination Details</span>
                        <p className="mt-1 leading-relaxed">
                          {order.shippingAddress.address}, {order.shippingAddress.city} <br />
                          {order.shippingAddress.postalCode}, {order.shippingAddress.country}
                        </p>
                      </div>
                      <div className="sm:text-right">
                        <span className="block text-slate-400">Billing details</span>
                        <p className="mt-1 leading-relaxed text-slate-300">
                          Payment Gateway: <span className="font-bold text-white">{order.paymentMethod}</span> <br />
                          Status: <span className={`font-bold ${order.isPaid ? 'text-emerald-500' : 'text-amber-500'}`}>{order.isPaid ? 'Paid' : 'Unpaid'}</span>
                        </p>
                      </div>
                    </div>

                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
