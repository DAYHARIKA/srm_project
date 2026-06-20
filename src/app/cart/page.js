'use client';

import Link from 'next/link';
import { useApp } from '@/context/AppContext';

export default function CartPage() {
  const { 
    user, 
    cart, 
    loading, 
    updateCartItemQuantity, 
    removeFromCart, 
    clearCart 
  } = useApp();

  const subtotal = cart.reduce((acc, item) => {
    if (!item.product) return acc;
    return acc + item.product.price * item.quantity;
  }, 0);

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  if (loading) {
    return (
      <div className="cart-page container loading-state">
        <div className="loader"></div>
        <p>Loading your shopping cart...</p>
        <style jsx>{`
          .loading-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 50vh;
            gap: 16px;
          }
          .loader {
            width: 40px;
            height: 40px;
            border: 4px solid var(--bg-tertiary);
            border-top-color: var(--accent-primary);
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="cart-page container auth-state glass-card">
        <h2>Please Sign In</h2>
        <p>You must be logged in to view your shopping cart or place orders.</p>
        <Link href="/login" className="btn-primary">
          Sign In Now
        </Link>
        <style jsx>{`
          .auth-state {
            max-width: 500px;
            margin: 80px auto;
            padding: 40px;
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 16px;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="cart-page container">
      <h1 className="page-title">Shopping Cart</h1>

      {cart.length === 0 ? (
        <div className="empty-cart glass-card">
          <span className="empty-icon">🛒</span>
          <h3>Your cart is empty</h3>
          <p>You haven't added any products to your cart yet. Explore our catalog to find great items!</p>
          <Link href="/" className="btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-column">
            <div className="cart-header-bar">
              <span>Product</span>
              <span className="header-qty">Quantity</span>
              <span className="header-total">Total</span>
            </div>

            <div className="items-list">
              {cart.map((item) => {
                const product = item.product;
                if (!product) return null; // Handle deleted product edge-case

                return (
                  <div key={item._id} className="cart-item glass-card">
                    <div className="item-info">
                      <div className="item-image-wrapper">
                        <img src={product.image} alt={product.title} className="item-image" />
                      </div>
                      <div className="item-text">
                        <Link href={`/products/${product._id}`}>
                          <h4 className="item-title">{product.title}</h4>
                        </Link>
                        <p className="item-category">{product.category}</p>
                        <p className="item-unit-price">${product.price.toFixed(2)} each</p>
                        <button 
                          onClick={() => removeFromCart(product._id)} 
                          className="remove-button"
                        >
                          🗑️ Remove
                        </button>
                      </div>
                    </div>

                    <div className="item-qty">
                      <div className="qty-selector">
                        <button 
                          onClick={() => updateCartItemQuantity(product._id, Math.max(1, item.quantity - 1))}
                          className="qty-btn"
                          disabled={item.quantity <= 1}
                        >
                          -
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button 
                          onClick={() => updateCartItemQuantity(product._id, Math.min(product.stock, item.quantity + 1))}
                          className="qty-btn"
                          disabled={item.quantity >= product.stock}
                        >
                          +
                        </button>
                      </div>
                      {product.stock <= item.quantity && (
                        <span className="stock-warning">Max Stock Reached</span>
                      )}
                    </div>

                    <div className="item-total">
                      ${(product.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="cart-actions">
              <Link href="/" className="btn-secondary">
                ← Continue Shopping
              </Link>
              <button onClick={clearCart} className="btn-danger">
                Empty Cart
              </button>
            </div>
          </div>

          <div className="summary-column">
            <div className="summary-card glass-card">
              <h3 className="summary-title">Order Summary</h3>
              
              <div className="summary-row">
                <span>Total Items</span>
                <span>{totalItems}</span>
              </div>
              
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              
              <div className="summary-row">
                <span>Shipping</span>
                <span className="free-shipping">FREE</span>
              </div>

              <hr className="summary-divider" />

              <div className="summary-row total-row">
                <span>Total Cost</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>

              <Link href="/checkout" className="btn-primary checkout-btn">
                Proceed to Checkout 💳
              </Link>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .cart-page {
          padding-top: 40px;
        }

        .page-title {
          font-size: 32px;
          font-weight: 800;
          margin-bottom: 30px;
        }

        .empty-cart {
          padding: 60px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }

        .empty-icon {
          font-size: 48px;
        }

        .cart-layout {
          display: grid;
          grid-template-columns: 1fr 350px;
          gap: 40px;
          align-items: start;
        }

        .cart-header-bar {
          display: grid;
          grid-template-columns: 1fr 150px 100px;
          padding: 0 20px 12px 20px;
          border-bottom: 1px solid var(--card-border);
          color: var(--text-secondary);
          font-size: 14px;
          font-weight: 600;
        }

        .header-qty {
          text-align: center;
        }

        .header-total {
          text-align: right;
        }

        .items-list {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-top: 20px;
        }

        .cart-item {
          display: grid;
          grid-template-columns: 1fr 150px 100px;
          align-items: center;
          padding: 20px;
        }

        .item-info {
          display: flex;
          gap: 20px;
        }

        .item-image-wrapper {
          width: 80px;
          height: 80px;
          border-radius: var(--border-radius-md);
          overflow: hidden;
          background: #1e293b;
          border: 1px solid var(--card-border);
          flex-shrink: 0;
        }

        .item-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .item-text {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .item-title {
          font-size: 16px;
          font-weight: 700;
          color: var(--text-primary);
        }

        .item-title:hover {
          color: var(--accent-secondary);
        }

        .item-category {
          font-size: 12px;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 600;
        }

        .item-unit-price {
          font-size: 14px;
          color: var(--text-secondary);
        }

        .remove-button {
          cursor: pointer;
          align-self: flex-start;
          font-size: 12px;
          font-weight: 600;
          color: var(--error);
          background: none;
          margin-top: 4px;
          transition: transform var(--transition-fast);
        }

        .remove-button:hover {
          transform: scale(1.05);
        }

        .item-qty {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }

        .qty-selector {
          display: flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--card-border);
          border-radius: var(--border-radius-md);
          padding: 2px;
        }

        .qty-btn {
          cursor: pointer;
          width: 28px;
          height: 28px;
          font-size: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--border-radius-sm);
        }

        .qty-btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.1);
        }

        .qty-btn:disabled {
          color: var(--text-muted);
          cursor: not-allowed;
        }

        .qty-value {
          width: 32px;
          text-align: center;
          font-weight: 700;
          font-size: 14px;
        }

        .stock-warning {
          font-size: 10px;
          color: var(--warning);
          font-weight: 600;
        }

        .item-total {
          text-align: right;
          font-size: 18px;
          font-weight: 800;
          color: var(--text-primary);
        }

        .cart-actions {
          display: flex;
          justify-content: space-between;
          margin-top: 30px;
        }

        .summary-card {
          padding: 30px;
        }

        .summary-title {
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 24px;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          font-size: 15px;
          color: var(--text-secondary);
          margin-bottom: 16px;
        }

        .free-shipping {
          color: var(--success);
          font-weight: 700;
        }

        .summary-divider {
          border: 0;
          border-top: 1px solid var(--card-border);
          margin: 20px 0;
        }

        .total-row {
          font-size: 18px;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 24px;
        }

        .checkout-btn {
          width: 100%;
          padding: 14px;
        }

        @media (max-width: 992px) {
          .cart-layout {
            grid-template-columns: 1fr;
            gap: 30px;
          }
        }

        @media (max-width: 768px) {
          .cart-header-bar {
            display: none;
          }
          .cart-item {
            grid-template-columns: 1fr;
            gap: 16px;
            padding: 16px;
          }
          .item-qty {
            align-items: flex-start;
          }
          .item-total {
            text-align: left;
            border-top: 1px solid var(--card-border);
            padding-top: 12px;
          }
        }
      `}</style>
    </div>
  );
}
