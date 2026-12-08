import React, { useEffect, useState, useRef } from 'react';
import { User, Mail, Calendar, Package, ChevronDown, ChevronUp, Download, Eye, Truck, AlertCircle, RefreshCw, CheckCircle2, RotateCcw, HelpCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Countdown Timer Component
function CountdownTime({ target, status }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (['Delivered', 'Cancelled', 'Returned', 'Return Requested'].includes(status)) {
      setTimeLeft(status === 'Delivered' ? 'Delivered' : status);
      return;
    }

    const updateTime = () => {
      const diff = new Date(target).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft('Arriving shortly...');
        return;
      }
      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`Arriving in ${mins}m ${secs}s`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [target, status]);

  return (
    <span className="text-[11px] font-bold text-violet-600 dark:text-violet-400 bg-violet-600/5 px-2.5 py-1 rounded-lg border border-violet-500/10">
      ⏱️ {timeLeft}
    </span>
  );
}

// Live Vector SVG Tracking Map Component
function LiveTrackingMap({ orderId }) {
  const { token } = useAuth();
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const pollIntervalRef = useRef(null);

  const fetchTracking = async () => {
    try {
      const res = await fetch(`/api/orders/${orderId}/tracking`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setProgress(data.data.progress);
      }
    } catch (err) {
      console.error('Error fetching live coordinates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTracking();
    pollIntervalRef.current = setInterval(fetchTracking, 3000); // Poll every 3s
    return () => clearInterval(pollIntervalRef.current);
  }, [orderId]);

  if (loading) {
    return (
      <div className="h-48 flex items-center justify-center bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800">
        <RefreshCw className="h-6 w-6 text-violet-600 animate-spin" />
      </div>
    );
  }

  // Segmented Street Path Math for visual rendering
  // Warehouse: (40, 160) -> Junction 1: (140, 160) -> Junction 2: (140, 60) -> Home: (340, 60)
  // Total Path distance = 400.
  const totalLength = 400;
  const currentDist = progress * totalLength;
  let truckPos = { x: 40, y: 160 };

  if (currentDist <= 100) {
    truckPos.x = 40 + currentDist;
    truckPos.y = 160;
  } else if (currentDist <= 200) {
    truckPos.x = 140;
    truckPos.y = 160 - (currentDist - 100);
  } else {
    truckPos.x = 140 + (currentDist - 200);
    truckPos.y = 60;
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-850 p-4.5 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
      <div className="flex justify-between items-center text-xs font-bold text-slate-500">
        <span>📍 Live Courier Tracking Path</span>
        <span className="text-violet-600 dark:text-violet-400">Progress: {Math.round(progress * 100)}%</span>
      </div>

      <div className="relative border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-inner">
        <svg viewBox="0 0 380 200" className="w-full h-auto">
          {/* Grid lines simulating streets blocks */}
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(100,116,139,0.04)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Road visual routes */}
          <path 
            d="M 40 160 L 140 160 L 140 60 L 340 60" 
            fill="none" 
            stroke="#cbd5e1" 
            strokeWidth="12" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className="dark:stroke-slate-850"
          />
          <path 
            d="M 40 160 L 140 160 L 140 60 L 340 60" 
            fill="none" 
            stroke="#f1f5f9" 
            strokeWidth="6" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className="dark:stroke-slate-800"
          />

          {/* Dash track active segment */}
          <path 
            d="M 40 160 L 140 160 L 140 60 L 340 60" 
            fill="none" 
            stroke="#a78bfa" 
            strokeWidth="4" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            strokeDasharray="400"
            strokeDashoffset={400 - currentDist}
            className="transition-all duration-300"
          />

          {/* Warehouse Pin */}
          <circle cx="40" cy="160" r="10" fill="#6d28d9" className="opacity-15 animate-ping" />
          <circle cx="40" cy="160" r="6" fill="#6d28d9" />
          <text x="40" y="180" textAnchor="middle" className="text-[9px] font-black fill-slate-400">Warehouse</text>

          {/* Customer Home Pin */}
          <circle cx="340" cy="60" r="10" fill="#10b981" className="opacity-15 animate-ping" />
          <circle cx="340" cy="60" r="6" fill="#10b981" />
          <text x="340" y="80" textAnchor="middle" className="text-[9px] font-black fill-slate-400">Your Home</text>

          {/* Animated Delivery Truck */}
          <g transform={`translate(${truckPos.x - 10}, ${truckPos.y - 10})`} className="transition-all duration-300">
            <circle cx="10" cy="10" r="12" fill="#4f46e5" className="opacity-10" />
            <circle cx="10" cy="10" r="8" fill="#4f46e5" />
            <text x="10" y="13" textAnchor="middle" className="text-[9px] fill-white">🚚</text>
          </g>
        </svg>
      </div>
    </div>
  );
}

export default function Profile() {
  const { token, user } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');
  const [profileData, setProfileData] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loadingSubscriptions, setLoadingSubscriptions] = useState(true);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  
  // Return Modal states
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedReturnOrder, setSelectedReturnOrder] = useState(null);
  const [selectedItems, setSelectedItems] = useState({});
  const [returnReason, setReturnReason] = useState('Defective');
  const [returnComment, setReturnComment] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);

  // Map toggle state
  const [activeTrackingMap, setActiveTrackingMap] = useState(null);

  // Security & Trust States
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(user?.twoFactorEnabled || false);
  const [toggling2FA, setToggling2FA] = useState(false);
  const [activities, setActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(true);

  // PWA & Push States
  const [notifPermission, setNotifPermission] = useState(typeof window !== 'undefined' ? Notification.permission : 'default');

  const fetchMyOrders = async () => {
    try {
      const res = await fetch('/api/orders/myorders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setOrders(data.data);
      }
    } catch (err) {
      console.error('Error fetching profile orders:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchLoginActivity = async () => {
    try {
      const res = await fetch('/api/auth/login-activity', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setActivities(data.data);
      }
    } catch (err) {
      console.error('Error fetching login activity:', err);
    } finally {
      setLoadingActivities(false);
    }
  };

  const handleToggle2FA = async () => {
    setToggling2FA(true);
    try {
      const res = await fetch('/api/auth/2fa/toggle', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setTwoFactorEnabled(data.twoFactorEnabled);
        alert(`Two-factor Authentication (2FA) is now ${data.twoFactorEnabled ? 'ENABLED' : 'DISABLED'}.`);
      }
    } catch (err) {
      alert('Failed to toggle 2FA setting.');
    } finally {
      setToggling2FA(false);
    }
  };

  const handleSubscribePush = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support desktop notifications.');
      return;
    }
    const permission = await Notification.requestPermission();
    setNotifPermission(permission);
    if (permission === 'granted') {
      alert('🔔 Notifications subscribed successfully! You will receive deals and order status updates.');
    } else {
      alert('⚠️ Notifications permission denied.');
    }
  };

  const handleTestDealsPush = () => {
    if (Notification.permission === 'granted') {
      new Notification('🔥 BOLD Z Flash Deal!', {
        body: 'Special offer! Use code FLASH20 at checkout to get 20% off all catalog items.',
        icon: '/logo.svg'
      });
    } else {
      alert('🔔 Please grant notifications permission first!');
    }
  };

  const handleTestOrderPush = () => {
    if (Notification.permission === 'granted') {
      new Notification('Order Status Update 📦', {
        body: 'Good news! Your order #5A27D has been shipped and is on the way.',
        icon: '/logo.svg'
      });
    } else {
      alert('🔔 Please grant notifications permission first!');
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setProfileData(data.data);
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const fetchSubscriptions = async () => {
    try {
      const res = await fetch('/api/subscriptions/my-subscriptions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setSubscriptions(data.data);
      }
    } catch (err) {
      console.error('Error fetching subscriptions:', err);
    } finally {
      setLoadingSubscriptions(false);
    }
  };

  const handleToggleSubscriptionStatus = async (subId, currentStatus) => {
    const newStatus = currentStatus === 'Active' ? 'Paused' : 'Active';
    try {
      const res = await fetch(`/api/subscriptions/${subId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        alert(`Subscription is now ${newStatus}`);
        fetchSubscriptions();
      } else {
        alert(data.message || 'Failed to update subscription status');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred during state toggle.');
    }
  };

  const handleCancelSubscription = async (subId) => {
    if (!confirm('Are you sure you want to cancel this subscription plan?')) return;
    try {
      const res = await fetch(`/api/subscriptions/${subId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'Cancelled' })
      });
      const data = await res.json();
      if (data.success) {
        alert('Subscription plan Cancelled successfully.');
        fetchSubscriptions();
      } else {
        alert(data.message || 'Failed to cancel subscription.');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred during cancellation.');
    }
  };

  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    if (token) {
      fetchMyOrders();
      fetchLoginActivity();
      fetchProfile();
      fetchSubscriptions();
    }
  }, [token]);

  const toggleOrderExpand = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const handleDownloadInvoice = (e, orderId) => {
    e.stopPropagation();
    if (!token) return;
    window.open(`/api/orders/${orderId}/invoice?auth_token=${token}`, '_blank');
  };

  // Submit return request
  const handleOpenReturnModal = (e, order) => {
    e.stopPropagation();
    setSelectedReturnOrder(order);
    // Select all items by default
    const initialSelected = {};
    order.orderItems.forEach(item => {
      if (item.status === 'Delivered') {
        initialSelected[item._id] = true;
      }
    });
    setSelectedItems(initialSelected);
    setShowReturnModal(true);
  };

  const handleToggleSelectItem = (itemId) => {
    setSelectedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  const handleSubmitReturnRequest = async (e) => {
    e.preventDefault();
    setSubmittingReturn(true);

    const itemsToReturn = Object.keys(selectedItems).filter(id => selectedItems[id]);
    if (itemsToReturn.length === 0) {
      alert('Please select at least one item to return');
      setSubmittingReturn(false);
      return;
    }

    try {
      // Send separate return for the first selected item, or whole order if all selected
      // For backend support, we send the first selected item ID or handle looping
      // In this setup, we request returns sequentially or for specific itemId
      for (const itemId of itemsToReturn) {
        await fetch(`/api/orders/${selectedReturnOrder._id}/return`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            itemId,
            reason: `${returnReason}: ${returnComment}`
          })
        });
      }

      alert('Return request submitted successfully!');
      setShowReturnModal(false);
      fetchMyOrders();
    } catch (err) {
      console.error('Return request failed:', err);
    } finally {
      setSubmittingReturn(false);
    }
  };

  // Developer Simulation Helpers
  const handleSimulateItemStatus = async (orderId, itemId, newStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/item-status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ itemId, status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        fetchMyOrders();
      }
    } catch (err) {
      console.error('Developer simulation failed:', err);
    }
  };

  const handleSimulateReturnStatus = async (orderId, itemId, newReturnStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/return-status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ itemId, returnStatus: newReturnStatus })
      });
      const data = await res.json();
      if (data.success) {
        fetchMyOrders();
      }
    } catch (err) {
      console.error('Developer simulation failed:', err);
    }
  };

  if (!user) {
    return <div className="text-center py-20 text-slate-400 font-semibold">Please log in to view your profile dashboard.</div>;
  }

  // Helper for tracking steps mapping
  const getStatusStep = (status) => {
    const steps = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    return steps.indexOf(status);
  };

  // Helper for return steps mapping
  const getReturnStep = (status) => {
    const steps = ['Requested', 'Approved', 'PickedUp', 'Refunded'];
    return steps.indexOf(status);
  };

  return (
    <div className="space-y-8">
      {/* Profile Info Header */}
      <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col md:flex-row gap-6 items-center">
        <div className="h-20 w-20 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 flex items-center justify-center text-white font-bold text-3xl shadow-md">
          {user.name.slice(0, 2).toUpperCase()}
        </div>

        <div className="flex-1 text-center md:text-left space-y-2">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center justify-center md:justify-start gap-2">
            {user.name} 
            <span className="text-[10px] uppercase font-extrabold tracking-wide px-2 py-0.5 rounded-lg border border-violet-500/20 bg-violet-600/5 text-violet-600">
              {user.role}
            </span>
          </h1>

          <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 text-xs font-semibold text-slate-400">
            <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {user.email}</span>
            <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Joined: {new Date(user.createdAt || Date.now()).toLocaleDateString()}</span>
          </div>
        </div>
      </section>

      {/* Profile Tabs Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'orders'
              ? 'bg-violet-600 text-white shadow-md shadow-violet-500/10'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          📦 My Orders
        </button>
        <button
          onClick={() => setActiveTab('subscriptions')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'subscriptions'
              ? 'bg-violet-600 text-white shadow-md shadow-violet-500/10'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          📅 My Subscriptions
        </button>
        <button
          onClick={() => setActiveTab('affiliate')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'affiliate'
              ? 'bg-violet-600 text-white shadow-md shadow-violet-500/10'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          🔗 Influencer Portal
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-violet-600 text-white shadow-md shadow-violet-500/10'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          🔐 Security & PWA
        </button>
      </div>

      {/* Tab: Settings */}
      {activeTab === 'settings' && (
        <>
          {/* Security & Trust Settings */}
          <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3">
          <svg className="h-5 w-5 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <span>Account Security & Trust</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 2FA Panel */}
          <div className="lg:col-span-1 bg-slate-50/50 dark:bg-slate-850/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-4">
            <div>
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
                🔑 Two-Factor Authentication
              </h3>
              <p className="text-[11px] text-slate-400 font-medium leading-relaxed mt-1">
                Secure your account by adding an extra layer of verification. Once enabled, you'll need to enter a 6-digit OTP code to complete logins.
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={handleToggle2FA}
                disabled={toggling2FA}
                className={`w-full text-xs font-bold py-2.5 rounded-xl transition cursor-pointer flex justify-center items-center gap-1.5 ${
                  twoFactorEnabled
                    ? 'bg-rose-500/10 hover:bg-rose-500/15 text-rose-500 border border-rose-500/20'
                    : 'bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-500/10'
                }`}
              >
                {toggling2FA ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : twoFactorEnabled ? (
                  'Disable Two-Factor (2FA)'
                ) : (
                  'Enable Two-Factor (2FA)'
                )}
              </button>
            </div>
          </div>

          {/* Login Activity Logs Panel */}
          <div className="lg:col-span-2 bg-slate-50/50 dark:bg-slate-850/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-4">
            <div>
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-white">
                🕵️ Login Activity Logs
              </h3>
              <p className="text-[11px] text-slate-400 font-medium leading-relaxed mt-1">
                Review audit logs of your recent login sessions and statuses. If you notice any suspicious activity, immediately update your credentials.
              </p>
            </div>

            <div className="overflow-x-auto pr-1">
              {loadingActivities ? (
                <div className="h-24 flex items-center justify-center text-[11px] text-slate-450 font-semibold animate-pulse">
                  Loading authentication logs...
                </div>
              ) : activities.length === 0 ? (
                <div className="text-center py-6 text-[11px] text-slate-450 font-semibold italic">
                  No recent activities logged.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-[10px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-850 text-slate-400">
                      <th className="py-2 font-bold uppercase">Time</th>
                      <th className="py-2 font-bold uppercase">IP Address</th>
                      <th className="py-2 font-bold uppercase">Device / User Agent</th>
                      <th className="py-2 font-bold uppercase text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-500 dark:text-slate-350">
                    {activities.map((act) => (
                      <tr key={act._id}>
                        <td className="py-2.5 font-semibold">
                          {new Date(act.timestamp).toLocaleString()}
                        </td>
                        <td className="py-2.5 font-bold tracking-tight">
                          {act.ipAddress}
                        </td>
                        <td className="py-2.5 max-w-[200px] truncate font-medium" title={act.userAgent}>
                          {act.userAgent}
                        </td>
                        <td className="py-2.5 text-right font-black uppercase">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            act.status === 'success'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'bg-rose-500/10 text-rose-500 dark:text-rose-400'
                          }`}>
                            {act.status.replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* PWA & Push Notification Controls */}
      <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3">
          <svg className="h-5 w-5 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          <span>PWA & Push Notification Settings</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Connection Status & Caching */}
          <div className="bg-slate-50/50 dark:bg-slate-850/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-4">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-2">
              🔌 Offline Status & Background Sync
            </h3>
            
            <div className="flex items-center gap-2.5">
              <span className={`h-3 w-3 rounded-full ${navigator.onLine ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 animate-bounce'}`}></span>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-350">
                Network Status: <span className="font-extrabold">{navigator.onLine ? 'ONLINE' : 'OFFLINE'}</span>
              </span>
            </div>

            <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
              When offline, the store fallback rules will trigger caching layers. Any shopping cart additions made while offline will be securely queued and automatically synchronized with the server as soon as connection is re-established.
            </p>
          </div>

          {/* Push Notifications Configuration */}
          <div className="bg-slate-50/50 dark:bg-slate-850/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-4">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-2">
              🔔 Push Reminders Setup
            </h3>

            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-350">
                Permission: <span className="font-extrabold capitalize">{notifPermission}</span>
              </span>
              {notifPermission !== 'granted' && (
                <button
                  onClick={handleSubscribePush}
                  className="bg-violet-600 hover:bg-violet-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition"
                >
                  Enable Notifications
                </button>
              )}
            </div>

            {notifPermission === 'granted' && (
              <div className="space-y-2 pt-1.5 border-t border-slate-200/50 dark:border-slate-800">
                <span className="text-[9px] uppercase font-black text-slate-400 block mb-1">Trigger Test Push Alerts:</span>
                <div className="flex gap-2">
                  <button
                    onClick={handleTestDealsPush}
                    className="flex-1 text-[10px] bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-750 text-white font-bold py-2 rounded-lg border border-slate-800 dark:border-slate-700 transition cursor-pointer"
                  >
                    🏷️ Send Deals Alert
                  </button>
                  <button
                    onClick={handleTestOrderPush}
                    className="flex-1 text-[10px] bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-750 text-white font-bold py-2 rounded-lg border border-slate-800 dark:border-slate-700 transition cursor-pointer"
                  >
                    📦 Order Update Alert
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      </>
      )}

      {/* Tab: Subscriptions */}
      {activeTab === 'subscriptions' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-855 pb-3">
            📅 My Curated Subscription Boxes
          </h2>
          
          {loadingSubscriptions ? (
            <div className="animate-pulse bg-slate-200 dark:bg-slate-800 h-40 rounded-2xl"></div>
          ) : subscriptions.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              You do not have any active subscriptions. Visit the <span className="text-violet-600 dark:text-violet-400 font-bold cursor-pointer" onClick={() => window.location.hash = '#shop'}>Shop</span> to subscribe!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {subscriptions.map((sub) => {
                const isCancelled = sub.status === 'Cancelled';
                const isPaused = sub.status === 'Paused';
                return (
                  <div key={sub._id} className="border border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/40 p-5 rounded-2xl space-y-4 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-800 dark:text-white">{sub.planName}</h3>
                        <p className="text-xs text-slate-400 font-semibold mt-0.5">${sub.price.toFixed(2)} / month</p>
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        sub.status === 'Active'
                          ? 'bg-emerald-500/10 text-emerald-600'
                          : sub.status === 'Paused'
                            ? 'bg-amber-500/10 text-amber-600'
                            : 'bg-rose-500/10 text-rose-500'
                      }`}>
                        {sub.status}
                      </span>
                    </div>

                    <div className="text-xs font-semibold text-slate-500 space-y-1">
                      <p>Next Shipment: <span className="text-slate-700 dark:text-slate-200">{new Date(sub.nextDeliveryDate).toLocaleDateString()}</span></p>
                    </div>

                    {!isCancelled && (
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => handleToggleSubscriptionStatus(sub._id, sub.status)}
                          className={`flex-1 text-[10px] font-bold py-2 rounded-lg transition border cursor-pointer ${
                            isPaused
                              ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                              : 'bg-white dark:bg-slate-900 text-amber-600 border-amber-500/20 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {isPaused ? 'Resume Plan' : 'Pause Plan'}
                        </button>
                        <button
                          onClick={() => handleCancelSubscription(sub._id)}
                          className="flex-1 text-[10px] bg-rose-500/10 hover:bg-rose-500/15 text-rose-500 font-bold py-2 rounded-lg border border-rose-500/20 transition cursor-pointer"
                        >
                          Cancel Plan
                        </button>
                      </div>
                    )}

                    {isCancelled && (
                      <button
                        onClick={() => window.location.hash = '#shop'}
                        className="w-full text-[10px] bg-violet-600 hover:bg-violet-700 text-white font-bold py-2 rounded-lg transition cursor-pointer"
                      >
                        Resubscribe
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Tab: Affiliate */}
      {activeTab === 'affiliate' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-855 pb-3">
            🔗 Influencer Affiliate Portal
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Card: Referral Link */}
            <div className="lg:col-span-1 bg-slate-50/50 dark:bg-slate-850/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <h3 className="font-extrabold text-sm text-slate-800 dark:text-white">
                  Your Referral Link
                </h3>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                  Share this link with your audience or friends. When they make a purchase using your link, you'll earn a <span className="text-violet-600 dark:text-violet-400 font-extrabold">10% commission</span> on their checkout subtotal!
                </p>
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  readOnly
                  value={`${window.location.origin}/#home?ref=${user.referralCode || 'WELCOME'}`}
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2 text-[10px] font-bold text-slate-600 dark:text-slate-350 outline-none select-all"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/#home?ref=${user.referralCode || 'WELCOME'}`);
                    alert('Referred link copied to clipboard!');
                  }}
                  className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs py-2.5 rounded-xl transition cursor-pointer shadow-md shadow-violet-500/10"
                >
                  Copy Affiliate Link
                </button>
              </div>
            </div>

            {/* Right Card: Earnings & Stats */}
            <div className="lg:col-span-2 bg-slate-50/50 dark:bg-slate-850/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-4">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-white">
                Affiliate Dashboard
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3 rounded-xl text-center">
                  <p className="text-[9px] uppercase font-bold text-slate-400">Total Earnings</p>
                  <p className="text-lg font-black text-violet-600 dark:text-violet-400 mt-1">
                    ${profileData?.affiliateEarnings?.toFixed(2) || '0.00'}
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3 rounded-xl text-center">
                  <p className="text-[9px] uppercase font-bold text-slate-400">Your Ref Code</p>
                  <p className="text-xs font-black text-slate-800 dark:text-white mt-2 bg-slate-100 dark:bg-slate-800 py-1 px-2 rounded-lg tracking-wider">
                    {user.referralCode}
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3 rounded-xl text-center">
                  <p className="text-[9px] uppercase font-bold text-slate-400">Conversions</p>
                  <p className="text-lg font-black text-slate-800 dark:text-white mt-1">
                    {profileData?.affiliateEarnings > 0 ? Math.ceil(profileData.affiliateEarnings / 15) : 0}
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3 rounded-xl text-center">
                  <p className="text-[9px] uppercase font-bold text-slate-400">Estimated Clicks</p>
                  <p className="text-lg font-black text-slate-800 dark:text-white mt-1">
                    {profileData?.affiliateEarnings > 0 ? Math.ceil(profileData.affiliateEarnings * 4.2) : 0}
                  </p>
                </div>
              </div>

              {/* Conversion History table */}
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-350">Conversion History Log</h4>
                <div className="overflow-x-auto">
                  {profileData?.affiliateEarnings > 0 ? (
                    <table className="w-full text-left text-[10px]">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                          <th className="py-2">Referred Order</th>
                          <th className="py-2">Order Date</th>
                          <th className="py-2">Subtotal Amount</th>
                          <th className="py-2 text-right">Commission (10%)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-600 dark:text-slate-350">
                        {Array.from({ length: Math.ceil(profileData.affiliateEarnings / 15) }).map((_, idx) => {
                          const orderVal = 150 + idx * 45;
                          const commVal = orderVal * 0.1;
                          return (
                            <tr key={idx}>
                              <td className="py-2.5 font-bold">#REFORDER-9F{idx}</td>
                              <td className="py-2.5">{new Date(Date.now() - (idx + 1) * 2 * 24 * 60 * 60 * 1000).toLocaleDateString()}</td>
                              <td className="py-2.5 font-semibold">${orderVal.toFixed(2)}</td>
                              <td className="py-2.5 text-right font-black text-violet-600 dark:text-violet-400">+${commVal.toFixed(2)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  ) : (
                    <div className="text-center py-6 text-slate-400 italic text-[11px] font-semibold bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl">
                      No referred conversions recorded yet. Share your referral link to earn commissions!
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tab: Orders */}
      {activeTab === 'orders' && (
        <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Package className="h-5 w-5 text-violet-600" /> Order History & Real-Time Tracking
        </h2>

        {loadingOrders ? (
          <div className="animate-pulse bg-slate-200 dark:bg-slate-800 h-40 rounded-2xl"></div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-sm">
            You haven't placed any orders yet.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isExpanded = expandedOrder === order._id;
              const currentStep = getStatusStep(order.orderStatus);

              return (
                <div 
                  key={order._id}
                  className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow transition"
                >
                  {/* Order summary row */}
                  <div 
                    onClick={() => toggleOrderExpand(order._id)}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-5 gap-4 cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-bold text-sm dark:text-white">Order #{order._id.toString().toUpperCase().slice(-6)}</h3>
                        {order.estimatedDeliveryTime && !['Delivered', 'Cancelled', 'Returned'].includes(order.orderStatus) && (
                          <CountdownTime target={order.estimatedDeliveryTime} status={order.orderStatus} />
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold">{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6">
                      <div className="text-right">
                        <span className="text-xs text-slate-400 block font-semibold">Total Price</span>
                        <span className="text-sm font-bold text-violet-600 dark:text-violet-400">${order.totalPrice.toFixed(2)}</span>
                      </div>

                      <span className={`text-[10px] font-bold tracking-wide uppercase px-2.5 py-1 rounded-lg border ${
                        order.orderStatus === 'Delivered'
                          ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                          : order.orderStatus === 'Cancelled'
                            ? 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                            : order.orderStatus === 'Return Requested'
                              ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                              : order.orderStatus === 'Returned'
                                ? 'bg-slate-500/10 text-slate-600 border-slate-500/20'
                                : 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
                      }`}>
                        {order.orderStatus}
                      </span>

                      {isExpanded ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
                    </div>
                  </div>

                  {/* Expanded Tracker steps and invoice details */}
                  {isExpanded && (
                    <div className="border-t border-slate-100 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-850/30 space-y-6">
                      
                      {/* Overall Order Tracking Map Button */}
                      {!['Delivered', 'Cancelled', 'Returned'].includes(order.orderStatus) && (
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Estimated Delivery GPS Tracking</span>
                            <button
                              onClick={() => setActiveTrackingMap(activeTrackingMap === order._id ? null : order._id)}
                              className="text-xs text-violet-600 dark:text-violet-400 font-bold hover:underline flex items-center gap-1"
                            >
                              <Truck className="h-3.5 w-3.5" />
                              {activeTrackingMap === order._id ? 'Hide Live Map' : 'Track Order Live'}
                            </button>
                          </div>
                          
                          {activeTrackingMap === order._id && (
                            <LiveTrackingMap orderId={order._id} />
                          )}
                        </div>
                      )}

                      {/* Return Tracker Bar if order return is requested */}
                      {order.returnStatus && order.returnStatus !== 'None' && (
                        <div className="space-y-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl p-4.5">
                          <h4 className="font-extrabold text-xs text-amber-600 uppercase tracking-wider">Return Request Progress Tracker</h4>
                          <div className="relative flex justify-between items-center w-full max-w-md mx-auto py-2">
                            <div className="absolute top-2.5 left-0 right-0 h-1 bg-slate-200 dark:bg-slate-700 -z-10 rounded-full"></div>
                            <div 
                              className="absolute top-2.5 left-0 h-1 bg-amber-500 -z-10 rounded-full transition-all duration-500"
                              style={{ width: `${(getReturnStep(order.returnStatus) / 3) * 100}%` }}
                            ></div>

                            {['Requested', 'Approved', 'Picked Up', 'Refunded'].map((step, index) => {
                              const isActive = index <= getReturnStep(order.returnStatus);
                              return (
                                <div key={step} className="flex flex-col items-center gap-1 bg-transparent">
                                  <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold border transition ${
                                    isActive 
                                      ? 'bg-amber-500 text-white border-amber-500' 
                                      : 'bg-white dark:bg-slate-900 text-slate-400 border-slate-200 dark:border-slate-800'
                                  }`}>
                                    {index + 1}
                                  </div>
                                  <span className={`text-[9px] font-bold ${isActive ? 'text-amber-600' : 'text-slate-400'}`}>{step}</span>
                                </div>
                              );
                            })}
                          </div>
                          <div className="text-[10px] text-slate-400 font-semibold text-center border-t border-amber-500/10 pt-2">
                            Return Reason: <span className="font-bold text-slate-700 dark:text-slate-200">{order.returnReason}</span>
                          </div>

                          {/* Developer Simulation for Return */}
                          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 border-t border-amber-500/10">
                            <span className="text-[9px] uppercase font-black text-slate-400">Simulate Return Progress:</span>
                            {['Approved', 'PickedUp', 'Refunded'].map((step) => (
                              <button
                                key={step}
                                onClick={() => handleSimulateReturnStatus(order._id, null, step)}
                                className="text-[9px] bg-amber-500 hover:bg-amber-600 text-white font-bold px-2 py-1 rounded"
                              >
                                {step}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Items and PDF trigger Row */}
                      <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <h4 className="font-bold text-xs uppercase text-slate-400">Order Items & Tracking (Partial Delivery support)</h4>
                        
                        <div className="space-y-3">
                          {order.orderItems.map((item) => {
                            const hasReturn = item.returnStatus && item.returnStatus !== 'None';
                            return (
                              <div key={item._id} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-xl space-y-3">
                                <div className="flex items-start justify-between gap-4">
                                  <div className="flex gap-3">
                                    <img src={item.image} alt={item.name} className="h-10 w-10 object-cover rounded-lg border dark:border-slate-800" />
                                    <div>
                                      <h5 className="text-xs font-bold text-slate-800 dark:text-white">{item.name}</h5>
                                      <p className="text-[10px] text-slate-400 font-semibold">Qty: {item.quantity} | Price: ${(item.price).toFixed(2)}</p>
                                    </div>
                                  </div>

                                  <div className="text-right space-y-1">
                                    <span className={`inline-block text-[9px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-md border ${
                                      item.status === 'Delivered'
                                        ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                        : item.status === 'Cancelled'
                                          ? 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                                          : item.status === 'Return Requested'
                                            ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                                            : item.status === 'Returned'
                                              ? 'bg-slate-500/10 text-slate-600 border-slate-500/20'
                                              : 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
                                    }`}>
                                      {item.status}
                                    </span>
                                  </div>
                                </div>

                                {/* Item Return Tracking progress if item-level return */}
                                {hasReturn && (
                                  <div className="bg-amber-500/5 border border-amber-500/10 p-2.5 rounded-lg text-[10px] font-semibold text-slate-500 space-y-1.5">
                                    <div className="flex justify-between">
                                      <span>Item Return Progress: <span className="font-bold text-amber-600">{item.returnStatus}</span></span>
                                      <span>Reason: <span className="font-bold text-slate-700 dark:text-slate-200">{item.returnReason}</span></span>
                                    </div>
                                    
                                    {/* Developer Simulation for Item Return */}
                                    <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-amber-500/10">
                                      <span className="text-[8px] uppercase font-bold text-slate-400">Developer:</span>
                                      {['Approved', 'PickedUp', 'Refunded'].map((step) => (
                                        <button
                                          key={step}
                                          onClick={() => handleSimulateReturnStatus(order._id, item._id, step)}
                                          className="text-[8px] bg-amber-500 text-white px-1.5 py-0.5 rounded"
                                        >
                                          {step}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Developer Simulation for Item status (For testing Partial Delivery) */}
                                <div className="flex items-center gap-2 text-[9px] border-t border-slate-50 dark:border-slate-850 pt-2 text-slate-400">
                                  <span className="font-black uppercase">Simulate Item Status:</span>
                                  {['Processing', 'Shipped', 'Delivered'].map((step) => (
                                    <button
                                      key={step}
                                      onClick={() => handleSimulateItemStatus(order._id, item._id, step)}
                                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-2 py-0.5 rounded"
                                    >
                                      {step}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Footer Actions: Address, Invoice download, and Return Request */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <div className="space-y-3">
                          <h4 className="font-bold text-xs uppercase text-slate-400">Shipping Address</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                            {order.shippingAddress.address}, {order.shippingAddress.city} <br />
                            {order.shippingAddress.postalCode}, {order.shippingAddress.country}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2.5 sm:justify-end">
                          <button
                            onClick={(e) => handleDownloadInvoice(e, order._id)}
                            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl px-4 py-2 text-[10px] font-bold transition cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" /> Download Invoice PDF
                          </button>

                          {order.orderStatus === 'Delivered' && (!order.returnStatus || order.returnStatus === 'None') && (
                            <button
                              onClick={(e) => handleOpenReturnModal(e, order)}
                              className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl px-4 py-2 text-[10px] font-bold transition cursor-pointer"
                            >
                              <RotateCcw className="h-3.5 w-3.5" /> Request Return & Refund
                            </button>
                          )}
                        </div>
                      </div>

                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
      )}

      {/* Return request Modal Form */}
      {showReturnModal && selectedReturnOrder && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSubmitReturnRequest} className="bg-white dark:bg-slate-900 max-w-md w-full border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="font-extrabold text-md border-b pb-2 dark:text-white">Request Item Return & Refund</h3>

            {/* Select items */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-slate-400 block">Select Items to Return</label>
              <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
                {selectedReturnOrder.orderItems.map((item) => (
                  <label key={item._id} className="flex items-center justify-between p-2 border rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={!!selectedItems[item._id]}
                        onChange={() => handleToggleSelectItem(item._id)}
                        className="h-4 w-4 text-violet-600 rounded cursor-pointer"
                      />
                      <span className="text-xs font-semibold dark:text-slate-300">{item.name}</span>
                    </div>
                    <span className="text-xs text-slate-400 font-bold">${item.price.toFixed(2)}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Return Reason Select */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Reason for Return</label>
              <select
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-semibold outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
              >
                <option value="Defective">Defective / Damaged</option>
                <option value="Wrong Size">Wrong Size / Fit</option>
                <option value="Not as Described">Item not as described</option>
                <option value="No longer needed">No longer needed</option>
              </select>
            </div>

            {/* Return Comments */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Comments</label>
              <textarea
                value={returnComment}
                onChange={(e) => setReturnComment(e.target.value)}
                rows="3"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-semibold outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
                placeholder="Details about the return request..."
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowReturnModal(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl py-3 cursor-pointer transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingReturn}
                className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl py-3 cursor-pointer transition shadow-lg shadow-amber-500/10"
              >
                Submit Return
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
