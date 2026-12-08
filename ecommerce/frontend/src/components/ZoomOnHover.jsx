import React, { useState } from 'react';

export default function ZoomOnHover({ src, alt }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [showMagnifier, setShowMagnifier] = useState(false);

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setPosition({ x, y });
  };

  return (
    <div 
      className="relative overflow-hidden w-full h-full cursor-zoom-in group select-none"
      onMouseEnter={() => setShowMagnifier(true)}
      onMouseLeave={() => setShowMagnifier(false)}
      onMouseMove={handleMouseMove}
    >
      {/* Base Image */}
      <img 
        src={src} 
        alt={alt}
        className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-40"
      />

      {/* Magnified Image Overlay */}
      {showMagnifier && (
        <div 
          className="absolute inset-0 pointer-events-none transition-transform duration-75 border-2 border-violet-500/20"
          style={{
            backgroundImage: `url(${src})`,
            backgroundPosition: `${position.x}% ${position.y}%`,
            backgroundSize: '250%',
            backgroundRepeat: 'no-repeat'
          }}
        />
      )}
    </div>
  );
}
