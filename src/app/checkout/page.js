'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

export default function CheckoutPage() {
  const { user, cart, loading, showNotification, clearCart } = useApp();
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && (!user || cart.length === 0)) {
      router.push('/');
    }
  }, [user, cart, loading, router]);

  const subtotal = cart.reduce((acc, item) => {
    if (!item.product) return acc;
    return acc + item.product.price * item.quantity;
  }, 0);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shippingAddress: {
            fullName,
            street,
            city,
            state,
            zipCode,
            country,
          },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to place order');
      }

      showNotification('Order placed successfully!', 'success');
      
      // Clear cart state locally (the API cleared it in db)
      await clearCart();
      
      // Navigate to order details or order list
      router.push('/orders');
      router.refresh();
    } catch (error) {
      showNotification(error.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || cart.length === 0) {
    return (
      <div className="checkout-page container loading-state">
        <div className="loader"></div>
        <p>Preparing checkout process...</p>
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
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  return (
    <div className="checkout-page container">
      <h1 className="page-title">Checkout</h1>

      <div className="checkout-layout">
        <div className="shipping-column">
          <div className="shipping-card glass-card">
            <h3 className="card-title">Shipping Address</h3>
            
            <form onSubmit={handlePlaceOrder} className="shipping-form">
              <div className="form-group">
                <label className="form-label" htmlFor="fullName">Full Name</label>
                <input
                  type="text"
                  id="fullName"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="street">Street Address</label>
                <input
                  type="text"
                  id="street"
                  placeholder="123 Main St, Apt 4B"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="city">City</label>
                  <input
                    type="text"
                    id="city"
                    placeholder="New York"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="state">State / Province</label>
                  <input
                    type="text"
                    id="state"
                    placeholder="NY"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="zipCode">ZIP / Postal Code</label>
                  <input
                    type="text"
                    id="zipCode"
                    placeholder="10001"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="country">Country</label>
                  <input
                    type="text"
                    id="country"
                    placeholder="United States"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={submitting} 
                className="btn-primary place-order-btn"
              >
                {submitting ? 'Processing Transaction...' : `Authorize Payment & Place Order ($${subtotal.toFixed(2)})`}
              </button>
            </form>
          </div>
        </div>

        <div className="summary-column">
          <div className="summary-card glass-card">
            <h3 className="card-title">Order Items</h3>
            
            <div className="items-mini-list">
              {cart.map((item) => {
                const product = item.product;
                if (!product) return null;

                return (
                  <div key={item._id} className="mini-item">
                    <div className="mini-item-details">
                      <span className="mini-item-title">{product.title}</span>
                      <span className="mini-item-qty">Qty: {item.quantity}</span>
                    </div>
                    <span className="mini-item-price">
                      ${(product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            <hr className="summary-divider" />

            <div className="summary-row">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            
            <div className="summary-row">
              <span>Shipping</span>
              <span className="free-text">FREE</span>
            </div>

            <hr className="summary-divider" />

            <div className="summary-row total-row">
              <span>Order Total</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            <Link href="/cart" className="back-to-cart-link">
              ← Edit Shopping Cart
            </Link>
          </div>
        </div>
      </div>

      <style jsx>{`
        .checkout-page {
          padding-top: 40px;
        }

        .page-title {
          font-size: 32px;
          font-weight: 800;
          margin-bottom: 30px;
        }

        .checkout-layout {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 40px;
          align-items: start;
        }

        .shipping-card, .summary-card {
          padding: 30px;
        }

        .card-title {
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 24px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .place-order-btn {
          width: 100%;
          padding: 16px;
          margin-top: 10px;
          font-size: 16px;
        }

        .items-mini-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
          max-height: 240px;
          overflow-y: auto;
          padding-right: 8px;
        }

        .mini-item {
          display: flex;
          justify-content: space-between;
          font-size: 14px;
        }

        .mini-item-details {
          display: flex;
          flex-direction: column;
          gap: 4px;
          max-width: 70%;
        }

        .mini-item-title {
          font-weight: 600;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .mini-item-qty {
          color: var(--text-secondary);
          font-size: 12px;
        }

        .mini-item-price {
          font-weight: 700;
          color: var(--text-primary);
        }

        .summary-divider {
          border: 0;
          border-top: 1px solid var(--card-border);
          margin: 20px 0;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          font-size: 14px;
          color: var(--text-secondary);
          margin-bottom: 12px;
        }

        .free-text {
          color: var(--success);
          font-weight: 700;
        }

        .total-row {
          font-size: 18px;
          font-weight: 800;
          color: var(--text-primary);
        }

        .back-to-cart-link {
          display: block;
          text-align: center;
          font-size: 13px;
          font-weight: 600;
          color: var(--text-secondary);
          margin-top: 20px;
        }

        .back-to-cart-link:hover {
          color: var(--accent-secondary);
        }

        @media (max-width: 992px) {
          .checkout-layout {
            grid-template-columns: 1fr;
            gap: 30px;
          }
        }
      `}</style>
    </div>
  );
}
