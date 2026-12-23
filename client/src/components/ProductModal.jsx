import React, { useEffect, useState } from 'react';
import { fetchProductById } from '../api/apiClient';

function formatMoney(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount || 0);
}

export default function ProductModal({
  productId,
  onClose,
  onAddToCart,
  cartQuantity,
  isBusy,
}) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!productId) return;

    let cancelled = false;
    setLoading(true);
    setError('');
    setQuantity(1);

    fetchProductById(productId)
      .then((data) => {
        if (cancelled) return;
        setProduct(data);
        setActiveImage(data.images?.[0] || data.thumbnail || '');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Could not load product details');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId]);

  useEffect(() => {
    if (!productId) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [productId, onClose]);

  if (!productId) return null;

  const remainingStock = product ? Math.max(0, (product.stock || 0) - cartQuantity) : 0;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Product details"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close product details"
        >
          ×
        </button>

        {loading && (
          <div className="modal-loading">
            <div className="spinner" />
            <p>Fetching product details from GET /products/{productId}...</p>
          </div>
        )}

        {error && !loading && (
          <div className="modal-loading">
            <h3>Could not load product</h3>
            <p>{error}</p>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        )}

        {product && !loading && !error && (
          <div className="modal-content">
            <div className="modal-gallery">
              <div className="modal-main-image-wrap">
                <img
                  src={activeImage || product.thumbnail}
                  alt={product.title}
                  className="modal-main-image"
                />
              </div>
              {product.images?.length > 1 && (
                <div className="modal-thumbs">
                  {product.images.slice(0, 4).map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      className={`thumb-btn ${activeImage === img ? 'active' : ''}`}
                      onClick={() => setActiveImage(img)}
                    >
                      <img src={img} alt={`${product.title} view ${i + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-details">
              <div className="product-meta">
                <span className="product-category">
                  {product.brand ? `${product.brand} · ` : ''}
                  {String(product.category || '').replace(/-/g, ' ')}
                </span>
                <span className="product-rating">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="m12 2 2.9 6.26L22 9.27l-5 4.87 1.18 6.86L12 17.77l-6.18 3.23L7 14.14 2 9.27l7.1-1.01L12 2Z" />
                  </svg>
                  {Number(product.rating || 0).toFixed(1)}
                </span>
              </div>

              <h2 className="modal-title">{product.title}</h2>
              <p className="modal-price">{formatMoney(product.price)}</p>
              <p className="modal-description">{product.description}</p>

              <dl className="spec-list">
                <div>
                  <dt>Availability</dt>
                  <dd className={product.stock > 0 ? 'in-stock' : 'out-stock'}>
                    {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                  </dd>
                </div>
                {product.sku && (
                  <div>
                    <dt>SKU</dt>
                    <dd>{product.sku}</dd>
                  </div>
                )}
                {product.shippingInformation && (
                  <div>
                    <dt>Shipping</dt>
                    <dd>{product.shippingInformation}</dd>
                  </div>
                )}
                {product.warrantyInformation && (
                  <div>
                    <dt>Warranty</dt>
                    <dd>{product.warrantyInformation}</dd>
                  </div>
                )}
              </dl>

              <div className="modal-actions">
                <div className="stepper stepper-lg">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="stepper-value">{quantity}</span>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, remainingStock), q + 1))
                    }
                    disabled={quantity >= remainingStock}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn-primary modal-add-btn"
                  disabled={isBusy || remainingStock <= 0}
                  onClick={async () => {
                    const ok = await onAddToCart(product.id, quantity);
                    if (ok) onClose();
                  }}
                >
                  {remainingStock <= 0
                    ? 'Max Stock in Cart'
                    : isBusy
                      ? 'Adding...'
                      : `Add ${quantity} to Cart — ${formatMoney(product.price * quantity)}`}
                </button>
              </div>
              {cartQuantity > 0 && (
                <p className="in-cart-hint">
                  You already have {cartQuantity} in your cart.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
