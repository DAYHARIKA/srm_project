'use client';

import { useState, useEffect, useCallback, use, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';

function HomeContent(props) {
  const searchParams = useSearchParams();
  const search = searchParams.get('q') || '';
  const { addToCart } = useApp();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeSort, setActiveSort] = useState('newest');
  const [seeding, setSeeding] = useState(false);

  const categories = ['All', 'Electronics', 'Fashion', 'Fitness', 'Home'];

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (activeCategory && activeCategory !== 'All') {
        queryParams.append('category', activeCategory);
      }
      if (search) {
        queryParams.append('q', search);
      }
      if (activeSort) {
        queryParams.append('sort', activeSort);
      }

      const res = await fetch(`/api/products?${queryParams.toString()}`);
      const data = await res.json();
      if (data.products) {
        setProducts(data.products);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }, [activeCategory, search, activeSort]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        fetchProducts();
      } else {
        alert(data.error || 'Failed to seed');
      }
    } catch (error) {
      console.error('Seeding error:', error);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="home-container container">
      {/* Hero / Promo Section */}
      {!search && (
        <section className="hero-section glass-card">
          <div className="hero-content">
            <span className="hero-badge">SUMMER SALE 2026</span>
            <h1 className="hero-title">
              Upgrade Your <span className="gradient-text">Lifestyle</span>
            </h1>
            <p className="hero-description">
              Discover curated high-end tech, minimalist fashion, and premium home goods with lightning-fast delivery and zero-hassle returns.
            </p>
            <div className="hero-buttons">
              <button 
                onClick={() => {
                  const el = document.getElementById('catalog-anchor');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }} 
                className="btn-primary"
              >
                Shop Now 🛍️
              </button>
            </div>
          </div>
          <div className="hero-glow"></div>
        </section>
      )}

      {/* Catalog Control Anchor */}
      <div id="catalog-anchor" className="catalog-header">
        <h2 className="section-title">
          {search ? `Search Results for "${search}"` : 'Explore Catalog'}
        </h2>
        
        <div className="sorting-selector">
          <label htmlFor="sort-select" className="sort-label">Sort by:</label>
          <select
            id="sort-select"
            value={activeSort}
            onChange={(e) => setActiveSort(e.target.value)}
            className="sort-dropdown"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="categories-container">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`category-pill ${activeCategory === cat ? 'active' : ''}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="loader-container">
          <div className="loader"></div>
          <p>Loading products...</p>
        </div>
      ) : products.length > 0 ? (
        <div className="products-grid">
          {products.map((product) => (
            <div key={product._id} className="product-card glass-card">
              <Link href={`/products/${product._id}`} className="product-image-wrapper">
                <img
                  src={product.image}
                  alt={product.title}
                  className="product-image"
                  loading="lazy"
                />
                <span className="product-category-tag">{product.category}</span>
              </Link>

              <div className="product-details">
                <Link href={`/products/${product._id}`}>
                  <h3 className="product-title">{product.title}</h3>
                </Link>
                <p className="product-description">{product.description}</p>
                
                <div className="product-footer">
                  <div className="product-price">${product.price.toFixed(2)}</div>
                  {product.stock > 0 ? (
                    <button
                      onClick={() => addToCart(product._id)}
                      className="btn-primary add-to-cart-btn"
                    >
                      + Add
                    </button>
                  ) : (
                    <span className="out-of-stock-tag">Sold Out</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state glass-card">
          <h3>No products found</h3>
          <p>We couldn't find any products fitting your filters or search terms.</p>
          
          {/* Seeding helper if database is entirely empty */}
          {!search && activeCategory === 'All' && (
            <div className="seeding-container">
              <p className="seeding-subtext">Is this a brand new database? Click below to seed demo products!</p>
              <button
                onClick={handleSeed}
                disabled={seeding}
                className="btn-secondary seed-button"
              >
                {seeding ? 'Seeding Database...' : '🚀 Seed Demo Products'}
              </button>
            </div>
          )}
        </div>
      )}

      <style jsx>{`
        .home-container {
          padding-top: 40px;
        }

        .hero-section {
          position: relative;
          padding: 60px;
          margin-bottom: 50px;
          overflow: hidden;
          display: flex;
          align-items: center;
          animation: fadeIn 0.5s ease-out;
        }

        .hero-content {
          max-width: 600px;
          position: relative;
          z-index: 2;
        }

        .hero-badge {
          display: inline-block;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 2px;
          background: rgba(139, 92, 246, 0.15);
          color: var(--accent-primary);
          padding: 6px 14px;
          border-radius: var(--border-radius-full);
          margin-bottom: 20px;
          border: 1px solid rgba(139, 92, 246, 0.3);
        }

        .hero-title {
          font-size: 48px;
          font-weight: 800;
          line-height: 1.1;
          margin-bottom: 16px;
        }

        .hero-description {
          font-size: 18px;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 30px;
        }

        .hero-glow {
          position: absolute;
          width: 300px;
          height: 300px;
          background: radial-gradient(circle, rgba(139, 92, 246, 0.3) 0%, transparent 70%);
          right: 10%;
          top: 10%;
          filter: blur(40px);
          z-index: 1;
        }

        .catalog-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .section-title {
          font-size: 28px;
          font-weight: 700;
        }

        .sorting-selector {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .sort-label {
          font-size: 14px;
          color: var(--text-secondary);
          font-weight: 500;
        }

        .sort-dropdown {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--card-border);
          border-radius: var(--border-radius-md);
          padding: 10px 16px;
          color: var(--text-primary);
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .sort-dropdown:focus {
          border-color: var(--accent-primary);
          box-shadow: 0 0 10px rgba(139, 92, 246, 0.15);
        }

        .categories-container {
          display: flex;
          gap: 12px;
          margin-bottom: 32px;
          overflow-x: auto;
          padding-bottom: 8px;
        }

        .category-pill {
          cursor: pointer;
          padding: 10px 20px;
          border-radius: var(--border-radius-full);
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--card-border);
          font-weight: 600;
          font-size: 14px;
          color: var(--text-secondary);
          white-space: nowrap;
          transition: all var(--transition-normal);
        }

        .category-pill:hover {
          background: rgba(255, 255, 255, 0.07);
          color: var(--text-primary);
          transform: translateY(-1px);
        }

        .category-pill.active {
          background: var(--grad-primary);
          color: #ffffff;
          border-color: transparent;
          box-shadow: 0 4px 15px rgba(139, 92, 246, 0.25);
        }

        .loader-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 0;
          gap: 16px;
          color: var(--text-secondary);
        }

        .loader {
          width: 48px;
          height: 48px;
          border: 4px solid var(--bg-tertiary);
          border-top-color: var(--accent-primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .products-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 30px;
        }

        .product-card {
          display: flex;
          flex-direction: column;
          overflow: hidden;
          transition: all var(--transition-normal);
        }

        .product-card:hover {
          transform: translateY(-6px);
          box-shadow: var(--shadow-lg), 0 10px 30px rgba(139, 92, 246, 0.15);
          border-color: rgba(139, 92, 246, 0.3);
        }

        .product-image-wrapper {
          position: relative;
          width: 100%;
          padding-top: 75%; /* 4:3 Aspect Ratio */
          overflow: hidden;
          background: #1e293b;
        }

        .product-image {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform var(--transition-slow);
        }

        .product-card:hover .product-image {
          transform: scale(1.06);
        }

        .product-category-tag {
          position: absolute;
          top: 12px;
          left: 12px;
          background: rgba(15, 23, 42, 0.85);
          backdrop-filter: blur(4px);
          border: 1px solid var(--card-border);
          padding: 4px 10px;
          font-size: 11px;
          font-weight: 700;
          border-radius: 4px;
        }

        .product-details {
          padding: 20px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .product-title {
          font-size: 18px;
          font-weight: 700;
          margin-bottom: 8px;
          line-height: 1.4;
          transition: color var(--transition-fast);
        }

        .product-title:hover {
          color: var(--accent-secondary);
        }

        .product-description {
          font-size: 14px;
          color: var(--text-secondary);
          line-height: 1.5;
          margin-bottom: 20px;
          flex: 1;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .product-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: auto;
        }

        .product-price {
          font-size: 20px;
          font-weight: 800;
          color: var(--text-primary);
        }

        .add-to-cart-btn {
          padding: 8px 16px;
          font-size: 13px;
          border-radius: var(--border-radius-sm);
        }

        .out-of-stock-tag {
          font-size: 12px;
          font-weight: 700;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--card-border);
          color: var(--text-muted);
          padding: 6px 12px;
          border-radius: var(--border-radius-sm);
        }

        .empty-state {
          padding: 60px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .empty-state p {
          color: var(--text-secondary);
        }

        .seeding-container {
          margin-top: 24px;
          border-top: 1px solid var(--card-border);
          padding-top: 24px;
          width: 100%;
          max-width: 400px;
        }

        .seeding-subtext {
          font-size: 13px;
          color: var(--text-muted) !important;
          margin-bottom: 12px;
        }

        .seed-button {
          font-size: 14px;
          padding: 10px 24px;
        }

        @media (max-width: 768px) {
          .hero-section {
            padding: 30px;
            margin-bottom: 30px;
          }
          
          .hero-title {
            font-size: 32px;
          }

          .hero-description {
            font-size: 15px;
          }
        }
      `}</style>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="container" style={{ paddingTop: '80px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <div className="loader" style={{ margin: '0 auto 16px auto', width: '36px', height: '36px', border: '3px solid var(--bg-tertiary)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p>Loading NovaShop Catalog...</p>
        <style jsx>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}
