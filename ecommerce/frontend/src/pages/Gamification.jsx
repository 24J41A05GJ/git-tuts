import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Coins, Gift, Share2, Copy, CheckCircle, Lock, AlertCircle, Gamepad2, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Gamification({ onNavigate }) {
  const { token } = useAuth();
  
  // Status states
  const [points, setPoints] = useState(0);
  const [badges, setBadges] = useState([]);
  const [referralCode, setReferralCode] = useState('');
  const [canSpin, setCanSpin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // Spin States
  const [spinning, setSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState(null);
  const [showWinModal, setShowWinModal] = useState(false);
  const [spinError, setSpinError] = useState('');

  // Canvas Reference for Wheel
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const currentAngleRef = useRef(0);

  // Wheel configuration
  const sectors = [
    { label: '50 Pts', color: '#6d28d9', textColor: '#ffffff' },      // Purple
    { label: '100 Pts', color: '#4f46e5', textColor: '#ffffff' },     // Indigo
    { label: '200 Pts', color: '#db2777', textColor: '#ffffff' },     // Pink
    { label: '10% Off', color: '#d97706', textColor: '#ffffff' },     // Amber
    { label: '15% Off', color: '#0d9488', textColor: '#ffffff' },     // Teal
    { label: '20% Off', color: '#059669', textColor: '#ffffff' },     // Emerald
    { label: '10 Pts', color: '#475569', textColor: '#ffffff' }       // Slate
  ];
  const numSectors = sectors.length;
  const arcSize = (2 * Math.PI) / numSectors;

  // Load user status
  const fetchStatus = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/gamification/status', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setPoints(data.data.loyaltyPoints);
        setBadges(data.data.badges);
        setReferralCode(data.data.referralCode);
        setCanSpin(data.data.canSpin);
      }
    } catch (err) {
      console.error('Error fetching gamification status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchStatus();
    } else {
      setLoading(false);
    }
  }, [token]);

  // Draw the wheel on canvas
  const drawWheel = (angleOffset = 0) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cw = canvas.width;
    const ch = canvas.height;
    const rad = cw / 2;

    ctx.clearRect(0, 0, cw, ch);

    // Draw slices
    for (let i = 0; i < numSectors; i++) {
      const angle = i * arcSize + angleOffset;
      ctx.beginPath();
      ctx.fillStyle = sectors[i].color;
      ctx.moveTo(rad, rad);
      ctx.arc(rad, rad, rad - 8, angle, angle + arcSize);
      ctx.lineTo(rad, rad);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Draw text
      ctx.save();
      ctx.translate(rad, rad);
      ctx.rotate(angle + arcSize / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = sectors[i].textColor;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(sectors[i].label, rad - 30, 0);
      ctx.restore();
    }

    // Outer border ring
    ctx.beginPath();
    ctx.arc(rad, rad, rad - 4, 0, 2 * Math.PI);
    ctx.strokeStyle = '#4f46e5';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Golden center pin
    ctx.beginPath();
    ctx.arc(rad, rad, 18, 0, 2 * Math.PI);
    ctx.fillStyle = '#f59e0b';
    ctx.shadowColor = 'rgba(0,0,0,0.2)';
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.shadowBlur = 0; // reset
  };

  // Re-draw wheel when canvas is ready
  useEffect(() => {
    if (canvasRef.current) {
      drawWheel(currentAngleRef.current);
    }
  }, [canSpin, loading]);

  // Copy referral code to clipboard
  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Handle spin event
  const handleSpin = async () => {
    if (spinning || !canSpin) return;
    setSpinning(true);
    setSpinError('');

    try {
      const res = await fetch('/api/gamification/spin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();

      if (!data.success) {
        setSpinError(data.message);
        setSpinning(false);
        return;
      }

      const { rewardIndex, reward, couponCode, loyaltyPoints } = data.data;

      // Animate the wheel
      // The sector matches rewardIndex, but the pointer is at the right/top of the canvas.
      // We calculate the target rotation angle offset.
      // Math details: Pointer points to right (0 rad in Canvas standard).
      // A sector i spans [i * arcSize, (i + 1) * arcSize].
      // To center sector `i` at the pointer (0 rad), the wheel offset must rotate by:
      // - (i * arcSize + arcSize / 2).
      // We add multiple full rotations (e.g. 5 full spins = 10 * Math.PI) to make the animation long and exciting.
      const targetSectorAngle = rewardIndex * arcSize + arcSize / 2;
      const targetWheelAngle = 2 * Math.PI - targetSectorAngle; // Inverse for rotation direction
      
      const fullSpins = 6; // 6 full rotations
      const startAngle = currentAngleRef.current % (2 * Math.PI);
      const destinationAngle = startAngle + (fullSpins * 2 * Math.PI) + targetWheelAngle;
      
      const duration = 4000; // 4 seconds animation
      const startTime = performance.now();

      const animateWheel = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease-out cubic formula for deceleration
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentAngle = startAngle + (destinationAngle - startAngle) * easeOut;
        currentAngleRef.current = currentAngle;

        drawWheel(currentAngle);

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animateWheel);
        } else {
          // Animation finished! Show results
          setSpinResult({ reward, couponCode });
          setPoints(loyaltyPoints);
          setCanSpin(false);
          setSpinning(false);
          setShowWinModal(true);
          // Refetch to align statuses
          fetchStatus();
        }
      };

      animationRef.current = requestAnimationFrame(animateWheel);

    } catch (err) {
      setSpinError('Spin failed due to server connection issues.');
      setSpinning(false);
    }
  };

  // Cleanup animation frame
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  if (!token) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl space-y-4 max-w-md mx-auto">
        <Gamepad2 className="h-12 w-12 mx-auto text-violet-600 animate-bounce" />
        <h2 className="text-lg font-bold tracking-tight text-slate-800 dark:text-white">Gamification Rewards</h2>
        <p className="text-xs text-slate-400 max-w-xs mx-auto">Log in now to unlock loyalty points, copy your referral links, earn badges, and spin the daily discount wheel!</p>
        <button
          onClick={() => onNavigate('login')}
          className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold px-6 py-2.5 cursor-pointer transition shadow-md shadow-violet-500/10"
        >
          Go to Login Screen
        </button>
      </div>
    );
  }

  // Pre-configured list of all possible achievements to display locks
  const achievementsList = [
    {
      id: 'First Purchase',
      title: 'First Purchase',
      desc: 'Placed your first order successfully',
      icon: '🛍️'
    },
    {
      id: 'Top Reviewer',
      title: 'Top Reviewer',
      desc: 'Wrote 3 or more product reviews',
      icon: '✍️'
    },
    {
      id: 'VIP Customer',
      title: 'VIP Customer',
      desc: 'Placed 5+ orders or spent over $500',
      icon: '💎'
    }
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Page Title Header */}
      <div className="text-center md:text-left space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-400 bg-clip-text text-transparent flex items-center justify-center md:justify-start gap-2">
          <Gamepad2 className="h-8 w-8 text-violet-600 dark:text-violet-400" /> Play & Earn Rewards
        </h1>
        <p className="text-xs text-slate-400 max-w-md">Complete checkouts, refer friends, write reviews, and win exclusive discounts with the daily lucky wheel spin.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="h-8 w-8 text-violet-600 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left / Center: Loyalty status and Spin mini-game */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Loyalty points dashboard & Referral Box */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Points Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col justify-between space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Total Balance</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold text-slate-800 dark:text-white">{points}</span>
                    <span className="text-xs font-semibold text-slate-400">Points</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-850 flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
                  <Coins className="h-4 w-4 text-amber-500" />
                  <span>Value: <span className="font-bold text-violet-600 dark:text-violet-400">${(points / 100).toFixed(2)}</span></span>
                </div>
              </div>

              {/* Referral Code Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col justify-between space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Your Referral Code</span>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xl font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl text-slate-700 dark:text-slate-200 uppercase tracking-widest font-mono">
                      {referralCode || 'GENERATING...'}
                    </span>
                    <button
                      onClick={handleCopyCode}
                      className="p-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 rounded-xl cursor-pointer transition"
                      title="Copy code"
                    >
                      {copied ? <CheckCircle className="h-4.5 w-4.5 text-emerald-500" /> : <Copy className="h-4.5 w-4.5" />}
                    </button>
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 leading-relaxed font-semibold">
                  Invite friends! Both get rewarded: <span className="font-bold text-violet-600 dark:text-violet-400">100 points</span> on referee registration, and <span className="font-bold text-violet-600 dark:text-violet-400">200 points</span> on referee first order.
                </div>
              </div>
            </div>

            {/* Spin Wheel section */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col items-center justify-center space-y-6 relative overflow-hidden">
              
              <div className="text-center space-y-1 max-w-sm">
                <h3 className="font-extrabold text-lg text-slate-800 dark:text-white">Daily Lucky Spin</h3>
                <p className="text-[11px] text-slate-400 leading-normal">Spin the wheel once every calendar day to win loyalty points or high-value checkout coupons!</p>
              </div>

              {spinError && (
                <div className="p-3 bg-rose-500/10 text-rose-500 rounded-xl text-xs font-bold flex gap-1.5 items-center"><AlertCircle className="h-4.5 w-4.5" /> {spinError}</div>
              )}

              {/* Wheel Container */}
              <div className="relative h-64 w-64 select-none">
                {/* Pointer indicator */}
                <div className="absolute top-0 right-[calc(50%-10px)] h-0 w-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[20px] border-t-amber-500 z-10 drop-shadow-md"></div>
                <canvas 
                  ref={canvasRef} 
                  width={256} 
                  height={256} 
                  className="h-full w-full rotate-[-90deg] transition-transform duration-75"
                />
              </div>

              {/* Spin trigger Button */}
              <button
                disabled={spinning || !canSpin}
                onClick={handleSpin}
                className="bg-violet-600 hover:bg-violet-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 font-bold text-sm text-white rounded-2xl px-8 py-3.5 cursor-pointer shadow-lg shadow-violet-500/20 disabled:shadow-none transition flex items-center gap-1.5"
              >
                {spinning ? 'Spinning...' : canSpin ? 'Spin the Wheel!' : 'Next Spin Available Tomorrow'}
              </button>

            </div>

          </div>

          {/* Right Column: Achievements & Badges List */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-5">
              <h3 className="font-extrabold text-md text-slate-850 dark:text-white flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Trophy className="h-5 w-5 text-amber-500" /> Badges & Achievements
              </h3>

              <div className="space-y-4">
                {achievementsList.map((ach) => {
                  const isUnlocked = badges.includes(ach.id);
                  return (
                    <div
                      key={ach.id}
                      className={`flex gap-4 p-4.5 rounded-2xl border transition ${
                        isUnlocked
                          ? 'border-violet-100 dark:border-violet-900/30 bg-violet-600/5 dark:bg-violet-600/5'
                          : 'border-slate-50 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-800/20 grayscale opacity-60'
                      }`}
                    >
                      {/* Badge Icon circle */}
                      <div className={`h-12 w-12 rounded-xl flex items-center justify-center text-2xl font-bold shrink-0 shadow-sm ${
                        isUnlocked 
                          ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white' 
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                      }`}>
                        {isUnlocked ? ach.icon : <Lock className="h-5 w-5 text-slate-400" />}
                      </div>

                      <div className="space-y-0.5 flex-1 min-w-0">
                        <h4 className="font-bold text-xs text-slate-855 dark:text-white flex items-center gap-1.5">
                          {ach.title}
                          {isUnlocked && (
                            <span className="text-[9px] uppercase font-extrabold bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded border border-emerald-500/15">
                              UNLOCKED
                            </span>
                          )}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-semibold leading-normal truncate">{ach.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Win Reward Success Modal overlay */}
      {showWinModal && spinResult && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-sm w-full border border-slate-100 dark:border-slate-800 p-8 rounded-3xl shadow-2xl text-center space-y-5 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="h-16 w-16 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto text-3xl font-extrabold animate-bounce">
              🎁
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-xl dark:text-white">Congratulations!</h3>
              <p className="text-xs text-slate-400 font-semibold">You spun the wheel and won:</p>
            </div>

            <div className="bg-violet-600/5 dark:bg-violet-600/10 border border-violet-500/10 rounded-2xl p-4.5 space-y-1 text-center">
              <span className="text-xl font-black text-violet-600 dark:text-violet-400 block tracking-tight">
                {spinResult.reward.label}
              </span>
              {spinResult.couponCode && (
                <div className="pt-2 mt-1.5 border-t border-slate-100 dark:border-slate-850">
                  <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 block">Copy Coupon Code:</span>
                  <div className="flex items-center justify-center gap-1.5 pt-1.5">
                    <span className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl font-mono text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                      {spinResult.couponCode}
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(spinResult.couponCode);
                      }}
                      className="p-2 border border-slate-200 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl cursor-pointer text-slate-500"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setShowWinModal(false)}
              className="w-full bg-violet-600 hover:bg-violet-700 font-bold text-xs text-white rounded-xl py-3 cursor-pointer shadow-lg shadow-violet-500/15"
            >
              Claim Reward
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
