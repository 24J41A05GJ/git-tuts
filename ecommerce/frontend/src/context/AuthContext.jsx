import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Check if token exists and fetch user profile
  useEffect(() => {
    const fetchMe = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const data = await res.json();

        if (data.success) {
          setUser(data.data);
        } else {
          // Token expired or invalid
          logout();
        }
      } catch (err) {
        console.error('Error fetching user:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMe();
  }, [token]);

  // Login handler
  const login = async (email, password) => {
    setLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (data.success) {
        if (data.twoFactorRequired) {
          return { success: true, twoFactorRequired: true, email: data.email, tempUserId: data.tempUserId };
        }
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
        return { success: true };
      } else {
        setAuthError(data.message);
        return { success: false, error: data.message };
      }
    } catch (err) {
      setAuthError('Connection failed. Server might be offline.');
      return { success: false, error: 'Connection failed' };
    } finally {
      setLoading(false);
    }
  };

  // Verify 2FA handler
  const verify2FA = async (email, otp) => {
    setLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
        return { success: true };
      } else {
        setAuthError(data.message);
        return { success: false, error: data.message };
      }
    } catch (err) {
      setAuthError('2FA verification failed.');
      return { success: false, error: 'Connection failed' };
    } finally {
      setLoading(false);
    }
  };

  // Register handler
  const register = async (name, email, password, referredByCode = '') => {
    setLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, referredByCode })
      });
      const data = await res.json();

      if (data.success) {
        return { success: true, message: data.message, verificationUrl: data.verificationUrl };
      } else {
        setAuthError(data.message);
        return { success: false, error: data.message };
      }
    } catch (err) {
      setAuthError('Connection failed');
      return { success: false, error: 'Connection failed' };
    } finally {
      setLoading(false);
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
  };

  // Forgot password
  const forgotPassword = async (email) => {
    try {
      const res = await fetch('/api/auth/forgotpassword', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      return data;
    } catch (err) {
      return { success: false, message: 'Request failed' };
    }
  };

  // Reset password
  const resetPassword = async (resetToken, password) => {
    try {
      const res = await fetch(`/api/auth/resetpassword/${resetToken}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      return data;
    } catch (err) {
      return { success: false, message: 'Password reset failed' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        authError,
        login,
        register,
        verify2FA,
        logout,
        forgotPassword,
        resetPassword,
        setAuthError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
