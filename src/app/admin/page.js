'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

export default function AdminDashboard() {
  const { user, loading, showNotification } = useApp();
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Form State
  const [editId, setEditId] = useState(null); // null means "Add Product" mode
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [stock, setStock] = useState('');

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      router.push('/');
    }
  }, [user, loading, router]);

  const fetchAdminProducts = async () => {
    try {
      const res = await fetch('/api/products?sort=newest');
      const data = await res.json();
      if (data.products) {
        setProducts(data.products);
      }
    } catch (error) {
      console.error('Error fetching admin products:', error);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminProducts();
    }
  }, [user]);

  const handleResetForm = () => {
    setEditId(null);
    setTitle('');
    setDescription('');
    setPrice('');
    setImage('');
    setCategory('Electronics');
    setStock('');
  };

  const handleEditSelect = (product) => {
    setEditId(product._id);
    setTitle(product.title);
    setDescription(product.description);
    setPrice(product.price.toString());
    setImage(product.image);
    setCategory(product.category);
    setStock(product.stock.toString());
    
    // Scroll form into view
    const el = document.getElementById('product-form-anchor');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    if (!title || !description || !price || !image || !category || !stock) {
      showNotification('Please fill in all fields', 'error');
      setSaving(false);
      return;
    }

    const payload = {
      title,
      description,
      price: Number(price),
      image,
      category,
      stock: Number(stock),
    };

    try {
      const url = editId ? `/api/products/${editId}` : '/api/products';
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to save product');
      }

      showNotification(
        editId ? 'Product updated successfully' : 'Product created successfully',
        'success'
      );
      
      handleResetForm();
      fetchAdminProducts();
    } catch (error) {
      showNotification(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    setDeletingId(id);

    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete product');
      }

      showNotification('Product deleted successfully', 'success');
      fetchAdminProducts();
    } catch (error) {
      showNotification(error.message, 'error');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading || (fetching && !user)) {
    return (
      <div className="admin-page container loading-state">
        <div className="loader"></div>
        <p>Loading Admin Dashboard...</p>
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
    <div className="admin-page container">
      <div className="admin-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Manage store inventory, catalog details, and review order fulfillments</p>
        </div>
        <div className="header-links">
          <Link href="/orders" className="btn-secondary">
            📦 Manage System Orders
          </Link>
        </div>
      </div>

      <div className="admin-grid">
        {/* Editor Form Panel */}
        <div id="product-form-anchor" className="form-column">
          <div className="form-card glass-card">
            <h3 className="card-title">
              {editId ? '⚙️ Edit Catalog Product' : '➕ Add New Product'}
            </h3>
            
            <form onSubmit={handleSubmit} className="admin-form">
              <div className="form-group">
                <label className="form-label" htmlFor="title">Product Title</label>
                <input
                  type="text"
                  id="title"
                  placeholder="e.g. Pro Running Shoes"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="category">Category</label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="form-input select-input"
                  required
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Fitness">Fitness</option>
                  <option value="Home">Home</option>
                </select>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="price">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    id="price"
                    placeholder="99.99"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="stock">Inventory Stock</label>
                  <input
                    type="number"
                    id="stock"
                    placeholder="10"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="image">Image URL</label>
                <input
                  type="url"
                  id="image"
                  placeholder="https://images.unsplash.com/..."
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="description">Product Description</label>
                <textarea
                  id="description"
                  rows="4"
                  placeholder="Write details about benefits, material, size..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="form-input textarea-input"
                  required
                />
              </div>

              <div className="form-actions">
                <button type="submit" disabled={saving} className="btn-primary submit-btn">
                  {saving ? 'Saving...' : editId ? 'Save Changes' : 'Publish Product'}
                </button>
                {editId && (
                  <button type="button" onClick={handleResetForm} className="btn-secondary">
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Product Inventory Catalog */}
        <div className="catalog-column">
          <div className="catalog-card glass-card">
            <h3 className="card-title">📦 Store Inventory ({products.length})</h3>
            
            {products.length === 0 ? (
              <p className="no-items">No products found in database.</p>
            ) : (
              <div className="admin-products-list">
                {products.map((product) => (
                  <div key={product._id} className="admin-product-row">
                    <img src={product.image} alt={product.title} className="product-thumbnail" />
                    
                    <div className="product-info-summary">
                      <h4 className="row-title">{product.title}</h4>
                      <p className="row-meta">
                        <span className="meta-tag">{product.category}</span>
                        <span>Price: <strong>${product.price.toFixed(2)}</strong></span>
                        <span className={product.stock === 0 ? 'out-stock' : 'in-stock'}>
                          Stock: <strong>{product.stock}</strong>
                        </span>
                      </p>
                    </div>

                    <div className="row-actions">
                      <button 
                        onClick={() => handleEditSelect(product)} 
                        className="btn-secondary action-icon-btn"
                        title="Edit Product"
                      >
                        ✏️
                      </button>
                      <button 
                        onClick={() => handleDeleteProduct(product._id)} 
                        disabled={deletingId === product._id}
                        className="btn-danger action-icon-btn"
                        title="Delete Product"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .admin-page {
          padding-top: 40px;
        }

        .admin-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          flex-wrap: wrap;
          gap: 16px;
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

        .admin-grid {
          display: grid;
          grid-template-columns: 450px 1fr;
          gap: 40px;
          align-items: start;
        }

        .form-card, .catalog-card {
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

        .select-input {
          cursor: pointer;
        }

        .textarea-input {
          resize: vertical;
          min-height: 100px;
        }

        .form-actions {
          display: flex;
          gap: 12px;
          margin-top: 10px;
        }

        .submit-btn {
          flex: 1;
        }

        .no-items {
          color: var(--text-secondary);
          text-align: center;
          padding: 40px 0;
        }

        .admin-products-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
          max-height: 700px;
          overflow-y: auto;
          padding-right: 8px;
        }

        .admin-product-row {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 12px;
          border: 1px solid var(--card-border);
          border-radius: var(--border-radius-md);
          background: rgba(255, 255, 255, 0.01);
          transition: background var(--transition-fast);
        }

        .admin-product-row:hover {
          background: rgba(255, 255, 255, 0.03);
        }

        .product-thumbnail {
          width: 50px;
          height: 50px;
          border-radius: 4px;
          object-fit: cover;
          background: #1e293b;
          border: 1px solid var(--card-border);
        }

        .product-info-summary {
          flex: 1;
          min-width: 0;
        }

        .row-title {
          font-size: 14px;
          font-weight: 700;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-bottom: 4px;
        }

        .row-meta {
          font-size: 12px;
          color: var(--text-secondary);
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .meta-tag {
          color: var(--accent-secondary);
          font-weight: 700;
          text-transform: uppercase;
          font-size: 10px;
        }

        .in-stock {
          color: var(--success);
        }

        .out-stock {
          color: var(--error);
        }

        .row-actions {
          display: flex;
          gap: 8px;
        }

        .action-icon-btn {
          width: 32px;
          height: 32px;
          padding: 0 !important;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          border-radius: 6px;
        }

        @media (max-width: 992px) {
          .admin-grid {
            grid-template-columns: 1fr;
            gap: 30px;
          }
        }
      `}</style>
    </div>
  );
}
