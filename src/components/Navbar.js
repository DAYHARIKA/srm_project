'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';

export default function Navbar() {
  const { user, cart, logout } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/');
    }
  };

  return (
    <header className="navbar-container">
      <div className="navbar container">
        <Link href="/" className="logo">
          <span className="logo-icon">⚡</span>
          <span className="gradient-text">NovaShop</span>
        </Link>

        <form onSubmit={handleSearchSubmit} className="search-form">
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-button">
            🔍
          </button>
        </form>

        <nav className="nav-links">
          <Link href="/" className="nav-link">Catalog</Link>
          
          {user && (
            <Link href="/orders" className="nav-link">Orders</Link>
          )}

          <Link href="/cart" className="nav-link cart-link">
            <span className="cart-icon">🛒</span>
            <span className="nav-link-text">Cart</span>
            {cartCount > 0 && (
              <span className="cart-badge">{cartCount}</span>
            )}
          </Link>

          {user && user.role === 'admin' && (
            <Link href="/admin" className="nav-link admin-pill">Admin</Link>
          )}

          {user ? (
            <div className="user-menu">
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)} 
                className="user-menu-trigger"
              >
                👤 {user.username} <span className="arrow">▼</span>
              </button>
              
              {dropdownOpen && (
                <div className="user-dropdown glass-card">
                  <div className="dropdown-info">
                    <p className="dropdown-username">{user.username}</p>
                    <p className="dropdown-email">{user.email}</p>
                    <p className="dropdown-role">{user.role.toUpperCase()}</p>
                  </div>
                  <hr className="dropdown-divider" />
                  {user.role === 'admin' && (
                    <Link 
                      href="/admin" 
                      onClick={() => setDropdownOpen(false)} 
                      className="dropdown-item"
                    >
                      ⚙️ Admin Dashboard
                    </Link>
                  )}
                  <Link 
                    href="/orders" 
                    onClick={() => setDropdownOpen(false)} 
                    className="dropdown-item"
                  >
                    📦 Order History
                  </Link>
                  <hr className="dropdown-divider" />
                  <button 
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }} 
                    className="dropdown-item logout-btn"
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link href="/login" className="login-btn-nav">Login</Link>
              <Link href="/register" className="btn-primary register-btn-nav">Sign Up</Link>
            </div>
          )}
        </nav>
      </div>

      <style jsx>{`
        .navbar-container {
          height: var(--navbar-height);
          background: rgba(11, 15, 25, 0.7);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--card-border);
          position: sticky;
          top: 0;
          z-index: 100;
          display: flex;
          align-items: center;
        }

        .navbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .logo {
          font-size: 24px;
          font-weight: 800;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .logo-icon {
          font-size: 26px;
        }

        .search-form {
          display: flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--card-border);
          border-radius: var(--border-radius-full);
          padding: 2px 6px 2px 16px;
          width: 100%;
          max-width: 400px;
          transition: all var(--transition-fast);
        }

        .search-form:focus-within {
          border-color: var(--accent-primary);
          background: rgba(255, 255, 255, 0.08);
          box-shadow: 0 0 15px rgba(139, 92, 246, 0.15);
        }

        .search-input {
          flex: 1;
          padding: 8px 0;
          font-size: 15px;
          background: transparent;
        }

        .search-button {
          cursor: pointer;
          padding: 8px;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--border-radius-full);
          transition: background var(--transition-fast);
        }

        .search-button:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 24px;
        }

        .nav-link {
          color: var(--text-secondary);
          font-weight: 500;
          transition: color var(--transition-fast);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .nav-link:hover {
          color: var(--text-primary);
        }

        .cart-link {
          position: relative;
          display: flex;
          align-items: center;
        }

        .cart-badge {
          background: var(--grad-primary);
          color: #ffffff;
          font-size: 11px;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: var(--border-radius-full);
          position: absolute;
          top: -8px;
          right: -12px;
          min-width: 18px;
          text-align: center;
          box-shadow: 0 2px 8px rgba(139, 92, 246, 0.3);
        }

        .admin-pill {
          background: rgba(6, 182, 212, 0.1);
          border: 1px solid rgba(6, 182, 212, 0.3);
          color: var(--accent-secondary);
          padding: 4px 12px;
          border-radius: var(--border-radius-full);
          font-size: 13px;
          font-weight: 600;
        }

        .admin-pill:hover {
          background: var(--accent-secondary);
          color: #000;
        }

        .user-menu {
          position: relative;
        }

        .user-menu-trigger {
          cursor: pointer;
          color: var(--text-primary);
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border-radius: var(--border-radius-md);
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--card-border);
          transition: all var(--transition-fast);
        }

        .user-menu-trigger:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.15);
        }

        .arrow {
          font-size: 9px;
          color: var(--text-secondary);
        }

        .user-dropdown {
          position: absolute;
          right: 0;
          top: 100%;
          margin-top: 8px;
          width: 240px;
          padding: 16px 8px;
          z-index: 101;
          animation: fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .dropdown-info {
          padding: 0 12px 12px 12px;
        }

        .dropdown-username {
          font-weight: 700;
          font-size: 16px;
          color: var(--text-primary);
        }

        .dropdown-email {
          font-size: 13px;
          color: var(--text-secondary);
          word-break: break-all;
        }

        .dropdown-role {
          display: inline-block;
          font-size: 10px;
          font-weight: 800;
          background: rgba(255, 255, 255, 0.1);
          padding: 2px 6px;
          border-radius: 4px;
          margin-top: 6px;
          color: var(--accent-primary);
        }

        .dropdown-divider {
          border: 0;
          border-top: 1px solid var(--card-border);
          margin: 8px 0;
        }

        .dropdown-item {
          display: block;
          width: 100%;
          padding: 10px 12px;
          text-align: left;
          font-size: 14px;
          font-weight: 500;
          border-radius: var(--border-radius-sm);
          color: var(--text-secondary);
          transition: all var(--transition-fast);
        }

        .dropdown-item:hover {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-primary);
          padding-left: 16px;
        }

        .logout-btn {
          color: var(--error);
        }

        .logout-btn:hover {
          background: rgba(239, 68, 68, 0.1);
          color: var(--error);
        }

        .auth-buttons {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .login-btn-nav {
          color: var(--text-secondary);
          font-weight: 600;
          transition: color var(--transition-fast);
        }

        .login-btn-nav:hover {
          color: var(--text-primary);
        }

        .register-btn-nav {
          padding: 10px 20px;
          font-size: 14px;
        }

        @media (max-width: 768px) {
          .nav-link-text {
            display: none;
          }
          
          .search-form {
            max-width: 200px;
          }

          .navbar {
            padding: 0 16px;
          }
        }
      `}</style>
    </header>
  );
}
