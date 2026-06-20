'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const router = useRouter();

  // Show a floating micro-notification
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Check user session and fetch cart
  const checkSession = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      
      if (data.user) {
        setUser(data.user);
        // Fetch cart if user is logged in
        const cartRes = await fetch('/api/cart');
        const cartData = await cartRes.json();
        if (cartData.cart) {
          setCart(cartData.cart);
        }
      } else {
        setUser(null);
        setCart([]);
      }
    } catch (error) {
      console.error('Session check error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      setUser(data.user);
      showNotification('Welcome back!', 'success');
      
      // Fetch cart
      const cartRes = await fetch('/api/cart');
      const cartData = await cartRes.json();
      if (cartData.cart) setCart(cartData.cart);
      
      router.push('/');
      router.refresh();
      return { success: true };
    } catch (error) {
      showNotification(error.message, 'error');
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (username, email, password) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setUser(data.user);
      setCart([]);
      showNotification('Account created successfully!', 'success');
      router.push('/');
      router.refresh();
      return { success: true };
    } catch (error) {
      showNotification(error.message, 'error');
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setCart([]);
      showNotification('Logged out successfully', 'success');
      router.push('/login');
      router.refresh();
    } catch (error) {
      console.error('Logout error:', error);
      showNotification('Failed to logout', 'error');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    if (!user) {
      showNotification('Please login to add items to cart', 'error');
      router.push('/login');
      return;
    }

    try {
      // If item is already in cart, get current quantity and increment
      const existingItem = cart.find((item) => item.product._id === productId);
      const targetQuantity = existingItem ? existingItem.quantity + quantity : quantity;

      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity: targetQuantity }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to add item to cart');
      }

      setCart(data.cart);
      showNotification('Added to cart', 'success');
    } catch (error) {
      showNotification(error.message, 'error');
    }
  };

  const updateCartItemQuantity = async (productId, quantity) => {
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update quantity');
      }

      setCart(data.cart);
    } catch (error) {
      showNotification(error.message, 'error');
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const res = await fetch(`/api/cart?productId=${productId}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to remove item');
      }

      setCart(data.cart);
      showNotification('Removed from cart', 'success');
    } catch (error) {
      showNotification(error.message, 'error');
    }
  };

  const clearCart = async () => {
    try {
      const res = await fetch('/api/cart', { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to clear cart');
      }

      setCart([]);
    } catch (error) {
      showNotification(error.message, 'error');
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        cart,
        loading,
        notification,
        showNotification,
        login,
        register,
        logout,
        addToCart,
        updateCartItemQuantity,
        removeFromCart,
        clearCart,
        refreshSession: checkSession,
      }}
    >
      {children}
      {notification && (
        <div className={`toast toast-${notification.type}`}>
          {notification.message}
        </div>
      )}
      <style jsx global>{`
        .toast {
          position: fixed;
          bottom: 24px;
          right: 24px;
          background: rgba(17, 24, 39, 0.9);
          border: 1px solid rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(10px);
          padding: 16px 24px;
          border-radius: var(--border-radius-md);
          color: var(--text-primary);
          z-index: 1000;
          display: flex;
          align-items: center;
          gap: 12px;
          animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          box-shadow: var(--shadow-lg);
          font-weight: 500;
        }
        .toast-success {
          border-left: 4px solid var(--success);
        }
        .toast-error {
          border-left: 4px solid var(--error);
        }
        @keyframes slideIn {
          from {
            transform: translateY(100px) scale(0.9);
            opacity: 0;
          }
          to {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
