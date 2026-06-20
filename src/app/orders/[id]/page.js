'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading, showNotification } = useApp();

  const [order, setOrder] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!id || !user) return;

    const fetchOrderDetail = async () => {
      try {
        const res = await fetch(`/api/orders/${id}`);
        const data = await res.json();
        if (res.ok && data.order) {
          setOrder(data.order);
          setSelectedStatus(data.order.status);
        } else {
          setOrder(null);
        }
      } catch (error) {
        console.error('Error fetching order details:', error);
      } finally {
        setFetching(false);
      }
    };

    fetchOrderDetail();
  }, [id, user]);

  const handleUpdateStatus = async () => {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: selectedStatus }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update order status');
      }

      setOrder({ ...order, status: selectedStatus });
      showNotification('Order status updated successfully!', 'success');
    } catch (error) {
      showNotification(error.message, 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusColorClass = (status) => {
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
      <div className="order-detail-page container loading-state">
        <div className="loader"></div>
        <p>Retrieving transaction invoice...</p>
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

  if (!order) {
    return (
      <div className="order-detail-page container empty-state glass-card">
        <h2>Order Not Found</h2>
        <p>We couldn't retrieve the requested order. It may not exist, or you might not have permission to view it.</p>
        <Link href="/orders" className="btn-primary">
          Back to Orders
        </Link>
        <style jsx>{`
          .empty-state {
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
    <div className="order-detail-page container">
      <Link href="/orders" className="back-link">
        ← Back to Orders
      </Link>

      <div className="invoice-layout glass-card">
        <div className="invoice-header">
          <div>
            <span className="invoice-badge">NovaShop Official Invoice</span>
            <h1 className="invoice-id-title">Order ID: <span className="mono-id">{order._id}</span></h1>
            <p className="invoice-date">Transaction Placed: {formatDate(order.createdAt)}</p>
          </div>
          
          <div className="header-status-box">
            <span className={`status-badge ${getStatusColorClass(order.status)}`}>
              {order.status}
            </span>
          </div>
        </div>

        <hr className="divider" />

        {/* Admin Controls Panel */}
        {user?.role === 'admin' && (
          <div className="admin-status-control glass-card">
            <h4>Fulfillment Operations (Admin Console)</h4>
            <div className="control-row">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="status-select"
              >
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              
              <button
                onClick={handleUpdateStatus}
                disabled={updatingStatus || selectedStatus === order.status}
                className="btn-primary save-status-btn"
              >
                {updatingStatus ? 'Updating...' : 'Save Fulfillment Status'}
              </button>
            </div>
          </div>
        )}

        <div className="invoice-grid">
          <div className="info-section">
            <h3>Shipping Details</h3>
            <div className="info-block">
              <p className="recipient-name"><strong>{order.shippingAddress.fullName}</strong></p>
              <p>{order.shippingAddress.street}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state || ''} {order.shippingAddress.zipCode}</p>
              <p>{order.shippingAddress.country}</p>
            </div>
          </div>

          <div className="info-section">
            <h3>Billing Summary</h3>
            <div className="info-block">
              <p>Customer Account: <strong>{order.user?.username || 'Guest'}</strong></p>
              <p>Email: {order.user?.email || 'N/A'}</p>
              <p>Payment Mode: Credit/Debit (Simulated)</p>
              <p>Status: <span className="paid-tag">Paid in Full</span></p>
            </div>
          </div>
        </div>

        <hr className="divider" />

        <div className="invoice-items">
          <h3>Purchased Items</h3>
          
          <div className="items-table">
            <div className="table-header">
              <span>Product Description</span>
              <span className="text-center">Price</span>
              <span className="text-center">Quantity</span>
              <span className="text-right">Subtotal</span>
            </div>

            <div className="table-body">
              {order.items.map((item, index) => (
                <div key={item._id || index} className="table-row">
                  <div className="table-item-desc">
                    <Link href={`/products/${item.product}`} className="item-title-link">
                      {item.title}
                    </Link>
                  </div>
                  <span className="text-center">${item.price.toFixed(2)}</span>
                  <span className="text-center">{item.quantity}</span>
                  <span className="text-right font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="invoice-totals">
            <div className="total-row-item">
              <span>Subtotal</span>
              <span>${order.totalAmount.toFixed(2)}</span>
            </div>
            <div className="total-row-item">
              <span>Shipping & Handling</span>
              <span className="free-shipping">FREE</span>
            </div>
            <hr className="totals-divider" />
            <div className="total-row-item final-total">
              <span>Grand Total Paid</span>
              <span>${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .order-detail-page {
          padding-top: 30px;
        }

        .back-link {
          display: inline-block;
          font-weight: 600;
          color: var(--text-secondary);
          margin-bottom: 24px;
        }

        .back-link:hover {
          color: var(--accent-secondary);
        }

        .invoice-layout {
          padding: 40px;
        }

        .invoice-badge {
          display: inline-block;
          font-size: 11px;
          font-weight: 800;
          background: rgba(6, 182, 212, 0.1);
          color: var(--accent-secondary);
          padding: 4px 10px;
          border-radius: 4px;
          margin-bottom: 12px;
          border: 1px solid rgba(6, 182, 212, 0.2);
        }

        .invoice-id-title {
          font-size: 24px;
          font-weight: 800;
          margin-bottom: 6px;
        }

        .mono-id {
          font-family: monospace;
          color: var(--accent-primary);
          font-size: 22px;
        }

        .invoice-date {
          font-size: 14px;
          color: var(--text-secondary);
        }

        .invoice-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 20px;
        }

        .divider {
          border: 0;
          border-top: 1px solid var(--card-border);
          margin: 30px 0;
        }

        .admin-status-control {
          background: rgba(139, 92, 246, 0.05);
          border: 1px solid rgba(139, 92, 246, 0.2);
          padding: 20px;
          margin-bottom: 30px;
          border-radius: var(--border-radius-md);
        }

        .admin-status-control h4 {
          font-size: 14px;
          font-weight: 700;
          color: var(--accent-primary);
          margin-bottom: 12px;
        }

        .control-row {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }

        .status-select {
          background: var(--bg-tertiary);
          border: 1px solid var(--card-border);
          padding: 10px 16px;
          color: var(--text-primary);
          border-radius: var(--border-radius-md);
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .save-status-btn {
          font-size: 13px;
          padding: 10px 20px;
        }

        .invoice-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
        }

        .info-section h3 {
          font-size: 16px;
          font-weight: 700;
          margin-bottom: 16px;
          color: var(--text-primary);
        }

        .info-block {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--card-border);
          padding: 20px;
          border-radius: var(--border-radius-md);
          font-size: 14px;
          color: var(--text-secondary);
          line-height: 1.6;
        }

        .recipient-name {
          color: var(--text-primary);
          font-size: 15px;
        }

        .paid-tag {
          color: var(--success);
          font-weight: 700;
        }

        .invoice-items h3 {
          font-size: 16px;
          font-weight: 700;
          margin-bottom: 20px;
        }

        .items-table {
          width: 100%;
          border: 1px solid var(--card-border);
          border-radius: var(--border-radius-md);
          overflow: hidden;
        }

        .table-header {
          display: grid;
          grid-template-columns: 1fr 120px 100px 120px;
          background: rgba(255, 255, 255, 0.03);
          border-bottom: 1px solid var(--card-border);
          padding: 14px 20px;
          font-size: 13px;
          font-weight: 700;
          color: var(--text-secondary);
        }

        .table-row {
          display: grid;
          grid-template-columns: 1fr 120px 100px 120px;
          padding: 16px 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
          font-size: 14px;
          align-items: center;
        }

        .table-row:last-child {
          border-bottom: none;
        }

        .item-title-link {
          font-weight: 600;
          color: var(--text-primary);
        }

        .item-title-link:hover {
          color: var(--accent-secondary);
        }

        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .font-bold { font-weight: 700; }

        .invoice-totals {
          margin-top: 30px;
          width: 320px;
          margin-left: auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 20px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--card-border);
          border-radius: var(--border-radius-md);
        }

        .total-row-item {
          display: flex;
          justify-content: space-between;
          font-size: 14px;
          color: var(--text-secondary);
        }

        .free-shipping {
          color: var(--success);
          font-weight: 700;
        }

        .totals-divider {
          border: 0;
          border-top: 1px solid var(--card-border);
          margin: 6px 0;
        }

        .final-total {
          font-size: 18px;
          font-weight: 800;
          color: var(--text-primary);
        }

        .status-badge {
          padding: 8px 20px;
          border-radius: var(--border-radius-full);
          font-size: 13px;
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

        @media (max-width: 768px) {
          .invoice-layout {
            padding: 20px;
          }
          .invoice-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }
          .table-header {
            display: none;
          }
          .table-row {
            grid-template-columns: 1fr;
            gap: 8px;
            padding: 16px 0;
            border-bottom: 1px solid var(--card-border);
          }
          .table-row > * {
            text-align: left;
          }
          .invoice-totals {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
