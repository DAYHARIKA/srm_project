'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

export default function OrdersPage() {
  const { user, loading } = useApp();
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;

    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/orders');
        const data = await res.json();
        if (data.orders) {
          setOrders(data.orders);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setFetching(false);
      }
    };

    fetchOrders();
  }, [user]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Processing': return 'status-processing';
      case 'Shipped': return 'status-shipped';
      case 'Delivered': return 'status-delivered';
      case 'Cancelled': return 'status-cancelled';
      default: return '';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading || (fetching && !user)) {
    return (
      <div className="orders-page container loading-state">
        <div className="loader"></div>
        <p>Fetching purchase records...</p>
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
    <div className="orders-page container">
      <div className="page-header">
        <h1 className="page-title">
          {user?.role === 'admin' ? 'All System Orders (Admin)' : 'Your Orders'}
        </h1>
        <p className="page-subtitle">
          {user?.role === 'admin' 
            ? 'Monitor and manage shipping fulfillments across NovaShop' 
            : 'Review your order history, invoices, and shipping progress'}
        </p>
      </div>

      {fetching ? (
        <div className="loading-state-nested">
          <div className="loader-small"></div>
          <p>Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-orders glass-card">
          <span className="empty-icon">📦</span>
          <h3>No orders found</h3>
          <p>You haven't placed any orders yet. Once you make a purchase, it will appear here!</p>
          <Link href="/" className="btn-primary">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id} className="order-item-card glass-card">
              <div className="order-header">
                <div className="header-meta">
                  <div className="meta-group">
                    <span className="meta-label">ORDER PLACED</span>
                    <span className="meta-val">{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="meta-group">
                    <span className="meta-label">TOTAL AMOUNT</span>
                    <span className="meta-val total-val">${order.totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="meta-group">
                    <span className="meta-label">ORDER ID</span>
                    <span className="meta-val id-val">{order._id}</span>
                  </div>
                  {user?.role === 'admin' && order.user && (
                    <div className="meta-group">
                      <span className="meta-label">CUSTOMER</span>
                      <span className="meta-val customer-val">{order.user.username} ({order.user.email})</span>
                    </div>
                  )}
                </div>

                <div className={`status-badge ${getStatusColor(order.status)}`}>
                  {order.status}
                </div>
              </div>

              <div className="order-body">
                <div className="items-preview">
                  {order.items.map((item, idx) => (
                    <div key={item._id || idx} className="preview-row">
                      <span className="item-title-preview">
                        ⚡ {item.title} <span className="preview-qty">x{item.quantity}</span>
                      </span>
                      <span className="preview-price">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="order-footer">
                  <div className="shipping-destination">
                    <span>Delivering to: <strong>{order.shippingAddress.fullName}</strong> - {order.shippingAddress.street}, {order.shippingAddress.city}</span>
                  </div>
                  <Link href={`/orders/${order._id}`} className="btn-secondary details-btn">
                    View Full Details & Invoice →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .orders-page {
          padding-top: 40px;
        }

        .page-header {
          margin-bottom: 30px;
        }

        .page-title {
          font-size: 32px;
          font-weight: 800;
          margin-bottom: 6px;
        }

        .page-subtitle {
          color: var(--text-secondary);
          font-size: 15px;
        }

        .loading-state-nested {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 40px 0;
          color: var(--text-secondary);
        }

        .loader-small {
          width: 20px;
          height: 20px;
          border: 2px solid var(--bg-tertiary);
          border-top-color: var(--accent-primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .empty-orders {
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

        .orders-list {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .order-item-card {
          border-radius: var(--border-radius-lg);
          overflow: hidden;
        }

        .order-header {
          background: rgba(255, 255, 255, 0.02);
          border-bottom: 1px solid var(--card-border);
          padding: 20px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }

        .header-meta {
          display: flex;
          gap: 32px;
          flex-wrap: wrap;
        }

        .meta-group {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .meta-label {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-muted);
          letter-spacing: 1px;
        }

        .meta-val {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .total-val {
          color: var(--text-primary);
        }

        .id-val {
          font-family: monospace;
          color: var(--accent-secondary);
        }
        
        .customer-val {
          color: var(--accent-primary);
        }

        .status-badge {
          padding: 6px 16px;
          border-radius: var(--border-radius-full);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .status-processing {
          background: rgba(245, 158, 11, 0.15);
          border: 1px solid rgba(245, 158, 11, 0.4);
          color: var(--warning);
        }

        .status-shipped {
          background: rgba(6, 182, 212, 0.15);
          border: 1px solid rgba(6, 182, 212, 0.4);
          color: var(--accent-secondary);
        }

        .status-delivered {
          background: rgba(16, 185, 129, 0.15);
          border: 1px solid rgba(16, 185, 129, 0.4);
          color: var(--success);
        }

        .status-cancelled {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.4);
          color: var(--error);
        }

        .order-body {
          padding: 24px;
        }

        .items-preview {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 20px;
        }

        .preview-row {
          display: flex;
          justify-content: space-between;
          font-size: 15px;
        }

        .item-title-preview {
          font-weight: 600;
        }

        .preview-qty {
          color: var(--text-muted);
          font-size: 13px;
          margin-left: 8px;
        }

        .preview-price {
          font-weight: 700;
          color: var(--text-primary);
        }

        .order-footer {
          border-top: 1px solid var(--card-border);
          padding-top: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }

        .shipping-destination {
          font-size: 13px;
          color: var(--text-secondary);
        }

        .details-btn {
          padding: 8px 16px;
          font-size: 13px;
        }

        @media (max-width: 768px) {
          .order-header {
            flex-direction: column;
            align-items: flex-start;
          }
          .header-meta {
            gap: 16px;
          }
          .order-footer {
            flex-direction: column;
            align-items: flex-start;
          }
          .details-btn {
            width: 100%;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
}
