import React, { createContext, useContext, useState, useEffect } from 'react';

const AccessibilityContext = createContext();

export const AccessibilityProvider = ({ children }) => {
  const [highContrast, setHighContrast] = useState(() => {
    return localStorage.getItem('accessibility-contrast') === 'true';
  });

  const [fontScale, setFontScale] = useState(() => {
    return Number(localStorage.getItem('accessibility-scale') || '1.0');
  });

  const [speechEnabled, setSpeechEnabled] = useState(() => {
    return localStorage.getItem('accessibility-speech') === 'true';
  });

  // Handle contrast toggle class
  useEffect(() => {
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
      localStorage.setItem('accessibility-contrast', 'true');
    } else {
      document.documentElement.classList.remove('high-contrast');
      localStorage.setItem('accessibility-contrast', 'false');
    }
  }, [highContrast]);

  // Handle font scale
  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale * 100}%`;
    localStorage.setItem('accessibility-scale', fontScale.toString());
  }, [fontScale]);

  // Handle speech synthesis
  useEffect(() => {
    localStorage.setItem('accessibility-speech', speechEnabled.toString());
    if (!speechEnabled) {
      window.speechSynthesis?.cancel();
    }
  }, [speechEnabled]);

  const speak = (text) => {
    if (!speechEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const toggleHighContrast = () => setHighContrast(!highContrast);
  
  const increaseFontScale = () => {
    setFontScale((scale) => {
      const newScale = Math.min(1.4, scale + 0.1);
      speak(`Text size increased to ${Math.round(newScale * 100)} percent`);
      return newScale;
    });
  };
  
  const decreaseFontScale = () => {
    setFontScale((scale) => {
      const newScale = Math.max(0.8, scale - 0.1);
      speak(`Text size decreased to ${Math.round(newScale * 100)} percent`);
      return newScale;
    });
  };
  
  const resetFontScale = () => {
    setFontScale(1.0);
    speak("Text size reset to standard 100 percent");
  };

  const toggleSpeech = () => {
    const nextState = !speechEnabled;
    setSpeechEnabled(nextState);
    if (nextState) {
      // Small delay to let the state change persist, then greet the user
      setTimeout(() => {
        if (window.speechSynthesis) {
          window.speechSynthesis.cancel();
          const greeting = new SpeechSynthesisUtterance("Voice reader guide is now enabled. Hover or focus any text block to read aloud.");
          window.speechSynthesis.speak(greeting);
        }
      }, 100);
    } else {
      window.speechSynthesis?.cancel();
    }
  };

  // Screen Reader Speech Assistance Focus/Hover Handlers
  useEffect(() => {
    if (!speechEnabled) return;

    const handleFocus = (e) => {
      const target = e.target;
      let text = '';
      if (target.getAttribute('aria-label')) {
        text = target.getAttribute('aria-label');
      } else if (target.placeholder) {
        text = target.placeholder;
      } else if (target.innerText) {
        text = target.innerText;
      } else if (target.title) {
        text = target.title;
      } else if (target.alt) {
        text = target.alt;
      }
      
      if (text) speak(text);
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      // Skip very top level structural tags to avoid double reading
      if (['BODY', 'HTML', 'MAIN', 'ROOT', 'DIV', 'HEADER', 'FOOTER'].includes(target.tagName)) return;
      
      let text = '';
      if (target.getAttribute('aria-label')) {
        text = target.getAttribute('aria-label');
      } else if (target.placeholder) {
        text = target.placeholder;
      } else if (target.innerText && target.innerText.length < 150) {
        text = target.innerText;
      } else if (target.title) {
        text = target.title;
      } else if (target.alt) {
        text = target.alt;
      }
      
      if (text) {
        const timer = setTimeout(() => speak(text), 150);
        return () => clearTimeout(timer);
      }
    };

    document.addEventListener('focus', handleFocus, true);
    document.addEventListener('mouseover', handleMouseOver, true);
    return () => {
      document.removeEventListener('focus', handleFocus, true);
      document.removeEventListener('mouseover', handleMouseOver, true);
    };
  }, [speechEnabled]);

  return (
    <AccessibilityContext.Provider
      value={{
        highContrast,
        toggleHighContrast,
        fontScale,
        increaseFontScale,
        decreaseFontScale,
        resetFontScale,
        speechEnabled,
        toggleSpeech,
        speak
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => useContext(AccessibilityContext);
