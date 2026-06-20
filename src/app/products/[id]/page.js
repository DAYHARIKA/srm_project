'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

export default function ProductDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { addToCart } = useApp();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!id) return;

    const fetchProductDetails = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        
        if (res.ok && data.product) {
          setProduct(data.product);
        } else {
          setProduct(null);
        }
      } catch (error) {
        console.error('Error fetching product details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="detail-container container loading-state">
        <div className="loader"></div>
        <p>Retrieving product specifications...</p>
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

  if (!product) {
    return (
      <div className="detail-container container empty-state glass-card">
        <h2>Product Not Found</h2>
        <p>The product you are looking for does not exist or has been removed.</p>
        <Link href="/" className="btn-primary">
          Back to Catalog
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

  const handleAddToCart = () => {
    addToCart(product._id, quantity);
  };

  return (
    <div className="detail-container container">
      <Link href="/" className="back-link">
        ← Back to Catalog
      </Link>

      <div className="product-layout glass-card">
        <div className="image-column">
          <img src={product.image} alt={product.title} className="main-image" />
        </div>

        <div className="info-column">
          <span className="category-tag">{product.category}</span>
          <h1 className="product-title">{product.title}</h1>
          
          <div className="price-tag">${product.price.toFixed(2)}</div>
          
          <p className="description-text">{product.description}</p>
          
          <hr className="divider" />
          
          <div className="stock-info">
            {product.stock > 0 ? (
              <span className="in-stock-label">
                🟢 In Stock ({product.stock} units available)
              </span>
            ) : (
              <span className="out-of-stock-label">
                🔴 Out of Stock
              </span>
            )}
          </div>

          {product.stock > 0 && (
            <div className="purchase-controls">
              <div className="qty-selector">
                <button 
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="qty-btn"
                >
                  -
                </button>
                <span className="qty-value">{quantity}</span>
                <button 
                  onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  className="qty-btn"
                >
                  +
                </button>
              </div>

              <button onClick={handleAddToCart} className="btn-primary buy-btn">
                Add to Shopping Cart 🛒
              </button>
            </div>
          )}

          <div className="guarantees-grid">
            <div className="guarantee-card">
              <span className="guarantee-icon">🛡️</span>
              <div>
                <h4 className="guarantee-title">Secure Checkouts</h4>
                <p className="guarantee-desc">Fully encrypted sessions</p>
              </div>
            </div>
            <div className="guarantee-card">
              <span className="guarantee-icon">🚚</span>
              <div>
                <h4 className="guarantee-title">Fast Delivery</h4>
                <p className="guarantee-desc">Ships within 24-48 hours</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .detail-container {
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

        .product-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 50px;
          padding: 40px;
          overflow: hidden;
        }

        .image-column {
          width: 100%;
          border-radius: var(--border-radius-md);
          overflow: hidden;
          background: #1e293b;
          border: 1px solid var(--card-border);
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .main-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .info-column {
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .category-tag {
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 1px;
          color: var(--accent-secondary);
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .product-title {
          font-size: 36px;
          font-weight: 800;
          line-height: 1.2;
          margin-bottom: 16px;
        }

        .price-tag {
          font-size: 28px;
          font-weight: 800;
          margin-bottom: 24px;
          color: var(--text-primary);
        }

        .description-text {
          font-size: 16px;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 30px;
        }

        .divider {
          border: 0;
          border-top: 1px solid var(--card-border);
          margin-bottom: 24px;
        }

        .stock-info {
          font-size: 15px;
          font-weight: 600;
          margin-bottom: 24px;
        }

        .in-stock-label {
          color: var(--success);
        }

        .out-of-stock-label {
          color: var(--error);
        }

        .purchase-controls {
          display: flex;
          gap: 20px;
          margin-bottom: 40px;
          align-items: center;
          flex-wrap: wrap;
        }

        .qty-selector {
          display: flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--card-border);
          border-radius: var(--border-radius-md);
          padding: 4px;
        }

        .qty-btn {
          cursor: pointer;
          width: 36px;
          height: 36px;
          font-size: 18px;
          font-weight: bold;
          border-radius: var(--border-radius-sm);
          transition: background var(--transition-fast);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .qty-btn:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .qty-value {
          font-size: 16px;
          font-weight: 700;
          width: 48px;
          text-align: center;
        }

        .buy-btn {
          flex: 1;
          min-width: 200px;
        }

        .guarantees-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          border-top: 1px solid var(--card-border);
          padding-top: 30px;
        }

        .guarantee-card {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .guarantee-icon {
          font-size: 24px;
        }

        .guarantee-title {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .guarantee-desc {
          font-size: 12px;
          color: var(--text-secondary);
        }

        @media (max-width: 992px) {
          .product-layout {
            grid-template-columns: 1fr;
            gap: 30px;
            padding: 24px;
          }
        }
      `}</style>
    </div>
  );
}
