import React, { useEffect, useRef, useState } from 'react';
import { Camera, X, RefreshCw, ZoomIn, RotateCw } from 'lucide-react';

export default function ARTryOnModal({ category = 'Tech', onClose }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Try-on Accessory State
  const [scale, setScale] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 120, y: 100 });
  const isDragging = useRef(false);
  const startDrag = useRef({ x: 0, y: 0 });

  // List of try-on items
  const tryOnItems = [
    { id: 'glasses-1', name: '🕶️ Neon Cyber shades', type: 'Face' },
    { id: 'glasses-2', name: '👓 Vintage Gold Aviators', type: 'Face' },
    { id: 'watch-1', name: '⌚ Titanium Smartwatch', type: 'Wrist' },
    { id: 'hat-1', name: '🧢 Cyberpunk Tech Cap', type: 'Head' }
  ];

  const [selectedItem, setSelectedItem] = useState(
    category?.toLowerCase().includes('fashion') || category?.toLowerCase().includes('clothing')
      ? tryOnItems[3] // Cap
      : tryOnItems[0] // Cyber shades
  );

  useEffect(() => {
    const startCamera = async () => {
      setLoading(true);
      setError('');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 640, height: 480, facingMode: 'user' } 
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error('Camera access error:', err);
        setError('Camera access denied or device not found. Please verify permissions in your browser settings.');
      } finally {
        setLoading(false);
      }
    };

    startCamera();

    return () => {
      // Stop webcam stream when component unmounts
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleMouseDown = (e) => {
    isDragging.current = true;
    startDrag.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    };
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current) return;
    const nextX = e.clientX - startDrag.current.x;
    const nextY = e.clientY - startDrag.current.y;
    setPosition({ x: nextX, y: nextY });
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  // Render SVG vector representation of items
  const renderAccessory = () => {
    const style = {
      transform: `translate(${position.x}px, ${position.y}px) scale(${scale / 100}) rotate(${rotation}deg)`,
      cursor: 'move',
      position: 'absolute',
      userSelect: 'none',
      zIndex: 10
    };

    switch (selectedItem.id) {
      case 'glasses-1': // Cyber Shades
        return (
          <div style={style} onMouseDown={handleMouseDown}>
            <svg width="150" height="40" viewBox="0 0 150 40">
              <path d="M 10 10 L 70 12 L 80 12 L 140 10 L 135 30 L 15 30 Z" fill="rgba(6, 182, 212, 0.7)" stroke="#06b6d4" strokeWidth="3" />
              <line x1="10" y1="10" x2="3" y2="25" stroke="#06b6d4" strokeWidth="4" />
              <line x1="140" y1="10" x2="147" y2="25" stroke="#06b6d4" strokeWidth="4" />
              <rect x="68" y="10" width="14" height="6" fill="#000000" />
            </svg>
          </div>
        );
      case 'glasses-2': // Aviators
        return (
          <div style={style} onMouseDown={handleMouseDown}>
            <svg width="150" height="50" viewBox="0 0 150 50">
              <ellipse cx="40" cy="25" rx="30" ry="20" fill="rgba(245, 158, 11, 0.4)" stroke="#f59e0b" strokeWidth="3" />
              <ellipse cx="110" cy="25" rx="30" ry="20" fill="rgba(245, 158, 11, 0.4)" stroke="#f59e0b" strokeWidth="3" />
              <line x1="70" y1="15" x2="80" y2="15" stroke="#f59e0b" strokeWidth="4" />
              <path d="M 10 20 L 5 15" stroke="#f59e0b" strokeWidth="3" />
              <path d="M 140 20 L 145 15" stroke="#f59e0b" strokeWidth="3" />
            </svg>
          </div>
        );
      case 'watch-1': // Smartwatch
        return (
          <div style={style} onMouseDown={handleMouseDown}>
            <svg width="60" height="120" viewBox="0 0 60 120">
              <rect x="20" y="10" width="20" height="100" fill="#334155" rx="5" />
              <rect x="10" y="35" width="40" height="50" fill="#0f172a" stroke="#6366f1" strokeWidth="3" rx="10" />
              <circle cx="30" cy="60" r="12" fill="none" stroke="#06b6d4" strokeWidth="2" />
              <text x="30" y="63" textAnchor="middle" fill="#06b6d4" fontSize="8" fontWeight="bold">10:42</text>
            </svg>
          </div>
        );
      case 'hat-1': // Cyberpunk Cap
        return (
          <div style={style} onMouseDown={handleMouseDown}>
            <svg width="180" height="80" viewBox="0 0 180 80">
              <path d="M 20 60 C 20 20, 120 20, 120 60" fill="#0f172a" stroke="#8b5cf6" strokeWidth="3" />
              <path d="M 100 50 L 175 60 C 150 75, 100 75, 100 50" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="2" />
              <text x="70" y="45" fill="#a78bfa" fontSize="9" fontWeight="extrabold">NEO-FIT</text>
            </svg>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div 
        className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-3xl max-w-xl w-full flex flex-col gap-5 shadow-2xl relative overflow-hidden"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
            <Camera className="h-4 w-4 text-violet-600" />
            <span>AR Try-On Virtual Mirror</span>
          </h3>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-650 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Video feed viewport */}
        <div className="relative h-80 bg-slate-955 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center">
          {loading && (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <RefreshCw className="h-6 w-6 animate-spin text-violet-600" />
              <span className="text-[10px] font-bold">Accessing camera interface...</span>
            </div>
          )}

          {error && (
            <div className="text-center text-xs text-rose-500 font-semibold p-4 max-w-xs">
              {error}
            </div>
          )}

          <video 
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover transform -scale-x-100"
            style={{ display: loading || error ? 'none' : 'block' }}
          />

          {/* Transparent Try-on Overlay */}
          {!loading && !error && renderAccessory()}
        </div>

        {/* Try-on Controls drawer */}
        {!loading && !error && (
          <div className="space-y-4">
            {/* Pick accessories */}
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-400">Choose Accessory:</span>
              <div className="flex flex-wrap gap-2">
                {tryOnItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedItem(item);
                      // Reset coordinates to center of viewport
                      setPosition({ x: 120, y: 100 });
                    }}
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-xl border transition cursor-pointer ${
                      selectedItem.id === item.id
                        ? 'bg-violet-600 text-white border-violet-600 shadow-md shadow-violet-500/10'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-350 border-slate-100 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Adjustment Sliders */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-400">
                  <span className="flex items-center gap-0.5"><ZoomIn className="h-3 w-3" /> Scale size</span>
                  <span>{scale}%</span>
                </div>
                <input 
                  type="range" 
                  min="40" 
                  max="180"
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-600"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-400">
                  <span className="flex items-center gap-0.5"><RotateCw className="h-3 w-3" /> Rotation angle</span>
                  <span>{rotation}°</span>
                </div>
                <input 
                  type="range" 
                  min="-90" 
                  max="90"
                  value={rotation}
                  onChange={(e) => setRotation(Number(e.target.value))}
                  className="w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-600"
                />
              </div>
            </div>
            
            <p className="text-[9px] text-slate-400 italic text-center">🖱️ Click and drag the overlay item inside the camera view to adjust its position on your image.</p>
          </div>
        )}
      </div>
    </div>
  );
}
