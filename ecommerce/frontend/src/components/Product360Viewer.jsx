import React, { useState, useRef } from 'react';
import { RotateCw, X } from 'lucide-react';

export default function Product360Viewer({ src, alt, onClose }) {
  const [angle, setAngle] = useState(0);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const startAngle = useRef(0);

  const handleMouseDown = (e) => {
    isDragging.current = true;
    startX.current = e.clientX;
    startAngle.current = angle;
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current) return;
    const deltaX = e.clientX - startX.current;
    // Calculate rotation degree from horizontal delta movement (e.g. 1px = 1deg)
    const newAngle = startAngle.current + deltaX;
    setAngle(newAngle);
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  return (
    <div 
      className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-300"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div 
        className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl max-w-xl w-full flex flex-col items-center gap-6 shadow-2xl relative overflow-hidden select-none"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="w-full flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
            <RotateCw className="h-4 w-4 text-violet-600 animate-spin" style={{ animationDuration: '3s' }} /> 
            <span>360° Interactive Product View</span>
          </h3>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-650 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3D Scene Wrapper */}
        <div 
          className="relative h-64 w-64 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl flex items-center justify-center overflow-hidden cursor-ew-resize group"
          onMouseDown={handleMouseDown}
        >
          {/* Grid background to show perspective */}
          <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1.5px,transparent_1.5px)] dark:bg-[radial-gradient(#334155_1.5px,transparent_1.5px)] [background-size:16px_16px] opacity-40"></div>

          {/* Rotated Product Frame */}
          <div 
            style={{
              perspective: '1000px',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <img 
              src={src} 
              alt={alt}
              className="h-48 w-48 object-cover drop-shadow-xl select-none"
              style={{
                transform: `rotateY(${angle}deg)`,
                transition: isDragging.current ? 'none' : 'transform 0.2s ease-out'
              }}
            />
          </div>

          <div className="absolute bottom-3 text-[10px] font-bold text-slate-400 opacity-60 group-hover:opacity-100 transition">
            🖱️ Drag to rotate product in 3D
          </div>
        </div>

        {/* Controls Slider */}
        <div className="w-full space-y-2">
          <div className="flex justify-between text-xs text-slate-450 font-bold">
            <span>0°</span>
            <span>Angle: {((angle % 360 + 360) % 360)}°</span>
            <span>360°</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="360"
            value={((angle % 360 + 360) % 360)}
            onChange={(e) => setAngle(Number(e.target.value))}
            className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-600 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
