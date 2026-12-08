import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { token, user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  const [savedLaterItems, setSavedLaterItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('savedLaterItems')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('savedLaterItems', JSON.stringify(savedLaterItems));
  }, [savedLaterItems]);

  const saveForLater = (productId) => {
    const item = cartItems.find(i => i.product._id === productId);
    if (!item) return;

    setCartItems(prev => prev.filter(i => i.product._id !== productId));
    setSavedLaterItems(prev => {
      const exists = prev.find(i => i.product._id === productId);
      if (exists) return prev;
      return [...prev, item];
    });

    if (token) {
      fetch(`/api/cart/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      }).catch(err => console.error(err));
    }
  };

  const moveToCart = (productId) => {
    const item = savedLaterItems.find(i => i.product._id === productId);
    if (!item) return;

    setSavedLaterItems(prev => prev.filter(i => i.product._id !== productId));
    addToCart(item.product, item.quantity);
  };

  const removeSavedLater = (productId) => {
    setSavedLaterItems(prev => prev.filter(i => i.product._id !== productId));
  };
  
  // Manage Recently Viewed Products (limit to 5)
  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('recentlyViewed')) || [];
    } catch {
      return [];
    }
  });

  // Manage Compare Drawer Products (limit to 3)
  const [compareItems, setCompareItems] = useState([]);

  // Fetch cart & wishlist from backend or load from local storage
  useEffect(() => {
    const loadUserData = async () => {
      if (token && user) {
        try {
          // Fetch Cart
          const cartRes = await fetch('/api/cart', {
            headers: { Authorization: `Bearer ${token}` }
          });
          const cartData = await cartRes.json();
          if (cartData.success) {
            setCartItems(cartData.data.items);
          }

          // Fetch Wishlist
          const wlRes = await fetch('/api/wishlist', {
            headers: { Authorization: `Bearer ${token}` }
          });
          const wlData = await wlRes.json();
          if (wlData.success) {
            setWishlistItems(wlData.data.products);
          }
        } catch (err) {
          console.error('Error fetching cart/wishlist:', err);
        }
      } else {
        // Load from LocalStorage for guest users
        try {
          const localCart = JSON.parse(localStorage.getItem('guestCart')) || [];
          setCartItems(localCart);
          setWishlistItems([]);
        } catch {
          setCartItems([]);
        }
      }
    };

    loadUserData();
  }, [token, user]);

  // Sync guest cart to LocalStorage
  useEffect(() => {
    if (!token) {
      localStorage.setItem('guestCart', JSON.stringify(cartItems));
    }
  }, [cartItems, token]);

  // Sync recentlyViewed to LocalStorage
  useEffect(() => {
    localStorage.setItem('recentlyViewed', JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  // PWA Background Sync for Offline Cart updates
  useEffect(() => {
    const handleOnlineSync = async () => {
      const pendingStr = localStorage.getItem('pendingCartOps');
      if (!pendingStr) return;

      let ops = [];
      try {
        ops = JSON.parse(pendingStr) || [];
      } catch {
        ops = [];
      }

      if (ops.length === 0) return;

      console.log('🔌 Connection back online. Synchronizing offline cart transactions...', ops);

      if (token) {
        for (const op of ops) {
          try {
            if (op.type === 'ADD') {
              await fetch('/api/cart', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ productId: op.productId, quantity: op.quantity })
              });
            } else if (op.type === 'UPDATE') {
              await fetch(`/api/cart/${op.productId}`, {
                method: 'PUT',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ quantity: op.quantity })
              });
            } else if (op.type === 'REMOVE') {
              await fetch(`/api/cart/${op.productId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
              });
            }
          } catch (err) {
            console.error('Failed to sync offline operation:', op, err);
          }
        }

        // Fetch fresh cart from server
        try {
          const cartRes = await fetch('/api/cart', {
            headers: { Authorization: `Bearer ${token}` }
          });
          const cartData = await cartRes.json();
          if (cartData.success) {
            setCartItems(cartData.data.items);
          }
        } catch (err) {
          console.error(err);
        }
      }

      localStorage.removeItem('pendingCartOps');
      alert('🔄 Offline Sync Complete! Your shopping cart updates have been synchronized with the server.');
    };

    window.addEventListener('online', handleOnlineSync);
    return () => window.removeEventListener('online', handleOnlineSync);
  }, [token]);

  const addToCart = async (product, quantity = 1) => {
    const qty = parseInt(quantity, 10);
    const originalCartItems = [...cartItems];

    // Optimistically update local cart items
    setCartItems(prevItems => {
      const itemIndex = prevItems.findIndex(item => item.product._id === product._id);
      const updated = [...prevItems];
      if (itemIndex > -1) {
        updated[itemIndex] = { ...updated[itemIndex], quantity: updated[itemIndex].quantity + qty };
      } else {
        updated.push({ product, quantity: qty });
      }
      return updated;
    });

    if (!navigator.onLine && token) {
      // Offline mode handling with optimistic local state update
      const pendingStr = localStorage.getItem('pendingCartOps') || '[]';
      let ops = [];
      try {
        ops = JSON.parse(pendingStr);
      } catch {
        ops = [];
      }
      ops.push({ type: 'ADD', productId: product._id, quantity: qty });
      localStorage.setItem('pendingCartOps', JSON.stringify(ops));

      alert('🔌 Added to Cart Offline! Updates will synchronize automatically once you are back online.');
      return { success: true };
    }

    if (token) {
      try {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ productId: product._id, quantity: qty })
        });
        const data = await res.json();
        if (data.success) {
          setCartItems(data.data.items);
          return { success: true };
        } else {
          setCartItems(originalCartItems);
          return { success: false, error: data.message };
        }
      } catch (err) {
        setCartItems(originalCartItems);
        return { success: false, error: 'Failed to add item to cart' };
      }
    } else {
      return { success: true };
    }
  };

  const updateCartQuantity = async (productId, quantity) => {
    const qty = parseInt(quantity, 10);
    if (qty < 1) return;

    const originalCartItems = [...cartItems];

    // Optimistically update
    setCartItems(prev => prev.map(item => item.product._id === productId ? { ...item, quantity: qty } : item));

    if (!navigator.onLine && token) {
      const pendingStr = localStorage.getItem('pendingCartOps') || '[]';
      let ops = [];
      try { ops = JSON.parse(pendingStr); } catch { ops = []; }
      ops.push({ type: 'UPDATE', productId, quantity: qty });
      localStorage.setItem('pendingCartOps', JSON.stringify(ops));
      
      alert('🔌 Cart Quantity Updated Offline!');
      return;
    }

    if (token) {
      try {
        const res = await fetch(`/api/cart/${productId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ quantity: qty })
        });
        const data = await res.json();
        if (data.success) {
          setCartItems(data.data.items);
        } else {
          setCartItems(originalCartItems);
        }
      } catch (err) {
        setCartItems(originalCartItems);
        console.error(err);
      }
    }
  };

  const removeFromCart = async (productId) => {
    const originalCartItems = [...cartItems];

    // Optimistically remove
    setCartItems(prev => prev.filter(item => item.product._id !== productId));

    if (!navigator.onLine && token) {
      const pendingStr = localStorage.getItem('pendingCartOps') || '[]';
      let ops = [];
      try { ops = JSON.parse(pendingStr); } catch { ops = []; }
      ops.push({ type: 'REMOVE', productId });
      localStorage.setItem('pendingCartOps', JSON.stringify(ops));
      
      alert('🔌 Item Removed Offline!');
      return;
    }

    if (token) {
      try {
        const res = await fetch(`/api/cart/${productId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setCartItems(data.data.items);
        } else {
          setCartItems(originalCartItems);
        }
      } catch (err) {
        setCartItems(originalCartItems);
        console.error(err);
      }
    }
  };

  const clearCart = async () => {
    if (token) {
      try {
        await fetch('/api/cart', {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (err) {
        console.error(err);
      }
    }
    setCartItems([]);
    setCoupon(null);
  };

  const toggleWishlist = async (product) => {
    if (!token) {
      alert('Please log in to manage your wishlist');
      return;
    }

    try {
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ productId: product._id })
      });
      const data = await res.json();
      if (data.success) {
        setWishlistItems(data.data.products);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const applyCoupon = async (code) => {
    setCouponError('');
    if (!token) {
      setCouponError('Please log in to apply coupons.');
      return false;
    }

    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ code })
      });
      const data = await res.json();

      if (data.success) {
        setCoupon(data.data);
        return true;
      } else {
        setCouponError(data.message);
        return false;
      }
    } catch (err) {
      setCouponError('Error validating coupon');
      return false;
    }
  };

  const addRecentlyViewed = (product) => {
    if (!product || !product._id) return;
    setRecentlyViewed(prev => {
      const filtered = prev.filter(p => p._id !== product._id);
      return [product, ...filtered].slice(0, 5); // Keep last 5
    });
  };

  const toggleCompare = (product) => {
    setCompareItems(prev => {
      const exists = prev.find(p => p._id === product._id);
      if (exists) {
        return prev.filter(p => p._id !== product._id);
      }
      if (prev.length >= 3) {
        alert('You can compare a maximum of 3 products.');
        return prev;
      }
      return [...prev, product];
    });
  };

  const clearCompare = () => setCompareItems([]);

  const getB2BUnitPrice = (basePrice, quantity) => {
    if (quantity >= 51) return Number((basePrice * 0.75).toFixed(2));
    if (quantity >= 11) return Number((basePrice * 0.85).toFixed(2));
    return basePrice;
  };

  // Calculate pricing numbers with B2B Wholesale Bulk support
  const subtotal = cartItems.reduce((acc, item) => {
    const basePrice = item.product && item.product.price ? item.product.price : 0;
    const finalUnitPrice = getB2BUnitPrice(basePrice, item.quantity);
    return acc + finalUnitPrice * item.quantity;
  }, 0);

  // Buy 3 Pay 2 bundle deals discount
  const bundleDiscount = cartItems.reduce((acc, item) => {
    const basePrice = item.product && item.product.price ? item.product.price : 0;
    const finalUnitPrice = getB2BUnitPrice(basePrice, item.quantity);
    const freeQty = Math.floor(item.quantity / 3);
    return acc + (freeQty * finalUnitPrice);
  }, 0);

  let discount = 0;
  if (coupon) {
    if (coupon.discountType === 'percentage') {
      discount = ((subtotal - bundleDiscount) * coupon.discountAmount) / 100;
    } else {
      discount = coupon.discountAmount;
    }
  }

  const tax = Number(((subtotal - bundleDiscount - discount) * 0.1).toFixed(2));
  const shipping = (subtotal - bundleDiscount) > 100 ? 0 : (cartItems.length > 0 ? 10 : 0);
  const totalPrice = Number((subtotal - bundleDiscount - discount + tax + shipping).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        cartItems,
        wishlistItems,
        coupon,
        couponError,
        recentlyViewed,
        compareItems,
        savedLaterItems,
        saveForLater,
        moveToCart,
        removeSavedLater,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        applyCoupon,
        clearCoupon: () => setCoupon(null),
        addRecentlyViewed,
        toggleCompare,
        clearCompare,
        subtotal,
        bundleDiscount,
        discount,
        tax,
        shipping,
        totalPrice
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
