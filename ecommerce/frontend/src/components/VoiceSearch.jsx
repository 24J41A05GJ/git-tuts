import React, { useState, useEffect } from 'react';
import { Mic, MicOff, AlertCircle } from 'lucide-react';

export default function VoiceSearch({ onSearchResult }) {
  const [isListening, setIsListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-US';

    rec.onstart = () => {
      setIsListening(true);
    };

    rec.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    rec.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      if (onSearchResult) {
        onSearchResult(transcript);
      }
    };

    setRecognition(rec);
  }, [onSearchResult]);

  const toggleListening = () => {
    if (!supported) {
      alert('Speech Recognition is not supported in this browser. Please use Google Chrome or Safari.');
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleListening}
        className={`flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 transition cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 ${
          isListening 
            ? 'bg-red-500/10 text-red-500 border-red-500 hover:bg-red-500/20' 
            : 'text-slate-500 dark:text-slate-400'
        }`}
        title="Voice Search"
      >
        {isListening ? (
          <MicOff className="h-4 w-4 animate-bounce" />
        ) : (
          <Mic className="h-4 w-4" />
        )}
      </button>

      {isListening && (
        <div className="absolute right-0 top-12 z-40 w-48 rounded-xl bg-white p-3 shadow-xl border border-slate-100 text-center text-xs dark:bg-slate-900 dark:border-slate-800">
          <div className="flex justify-center mb-1">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
          </div>
          <span className="font-semibold text-slate-800 dark:text-slate-200">Listening to you...</span>
          <p className="text-[10px] text-slate-400 mt-1">Try saying: "headphones" or "shoes"</p>
        </div>
      )}
    </div>
  );
}
