import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Import Contexts
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { AccessibilityProvider } from './context/AccessibilityContext'
import { TranslationProvider } from './context/TranslationContext'
import { CartProvider } from './context/CartContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <AccessibilityProvider>
          <TranslationProvider>
            <CartProvider>
              <App />
            </CartProvider>
          </TranslationProvider>
        </AccessibilityProvider>
      </ThemeProvider>
    </AuthProvider>
  </React.StrictMode>,
)
