import React, { useState } from 'react';
import { Eye, Type, Volume2, VolumeX, RotateCcw, X } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';

export default function AccessibilityWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const {
    highContrast,
    toggleHighContrast,
    fontScale,
    increaseFontScale,
    decreaseFontScale,
    resetFontScale,
    speechEnabled,
    toggleSpeech,
    speak
  } = useAccessibility();

  const handleOpen = () => {
    const nextState = !isOpen;
    setIsOpen(nextState);
    if (nextState) {
      speak("Accessibility preferences menu opened.");
    } else {
      speak("Accessibility preferences menu closed.");
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[999]">
      {/* Floating Action Button */}
      <button
        onClick={handleOpen}
        aria-label="Accessibility settings"
        aria-expanded={isOpen}
        className="h-12 w-12 rounded-full bg-violet-600 hover:bg-violet-700 text-white shadow-xl hover:shadow-violet-600/30 flex items-center justify-center transition border border-violet-500/10 cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-offset-2"
      >
        <span className="text-xl" aria-hidden="true">♿</span>
      </button>

      {/* Drawer Overlay Modal */}
      {isOpen && (
        <div 
          className="absolute bottom-16 right-0 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4 animate-in fade-in slide-in-from-bottom-5 duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="accessibility-title"
        >
          {/* Header */}
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 id="accessibility-title" className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
              <span>♿ Accessibility Controls</span>
            </h3>
            <button 
              onClick={() => setIsOpen(false)}
              aria-label="Close accessibility menu"
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4">
            {/* 1. Text Size Adjuster */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Type className="h-3.5 w-3.5" /> Text Zoom Scale
                </span>
                <span className="text-[10px] font-black text-violet-600 dark:text-violet-400 bg-violet-600/5 px-2 py-0.5 rounded border border-violet-500/10">
                  {Math.round(fontScale * 100)}%
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={decreaseFontScale}
                  aria-label="Decrease text size"
                  className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 py-1.5 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-750 transition cursor-pointer"
                >
                  A-
                </button>
                <button
                  onClick={resetFontScale}
                  aria-label="Reset text size to default"
                  className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 py-1.5 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-750 transition cursor-pointer flex items-center justify-center gap-1"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
                <button
                  onClick={increaseFontScale}
                  aria-label="Increase text size"
                  className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 py-1.5 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-750 transition cursor-pointer"
                >
                  A+
                </button>
              </div>
            </div>

            {/* 2. Color Contrast Modes */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" /> Contrast Mode
              </span>
              <button
                onClick={toggleHighContrast}
                aria-label={highContrast ? "Disable High Contrast Mode" : "Enable High Contrast Mode"}
                className={`w-full py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-between ${
                  highContrast
                    ? 'bg-rose-500/10 border-rose-500/20 text-rose-500 hover:bg-rose-500/15'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-750'
                }`}
              >
                <span>High Contrast Overlay</span>
                <span className="text-[10px] font-black uppercase">{highContrast ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            {/* 3. Speech Reader Voice Guidance */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                {speechEnabled ? <Volume2 className="h-3.5 w-3.5 text-violet-650" /> : <VolumeX className="h-3.5 w-3.5" />} Voice Reader Guide
              </span>
              <button
                onClick={toggleSpeech}
                aria-label={speechEnabled ? "Disable Voice Reader Guide" : "Enable Voice Reader Guide"}
                className={`w-full py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-between ${
                  speechEnabled
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 hover:bg-emerald-500/15'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-750'
                }`}
              >
                <span>Read-Aloud on Hover / Tab</span>
                <span className="text-[10px] font-black uppercase">{speechEnabled ? 'ON' : 'OFF'}</span>
              </button>
            </div>
            
            <p className="text-[9px] text-slate-400 italic">Built in accordance with WCAG AA/AAA guidelines, supporting screen readers, keyboard-only tab inputs, and high-visibility modes.</p>
          </div>
        </div>
      )}
    </div>
  );
}
