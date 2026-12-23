import React from 'react';

function formatMoney(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount || 0);
}

export default function ProductCard({
  product,
  cartQuantity,
  isUpdating,
  onAddToCart,
  onUpdateQuantity,
  onInspectProduct,
}) {
  const discount = Math.round(product.discountPercentage || 0);
  const originalPrice =
    discount > 0 ? product.price / (1 - product.discountPercentage / 100) : null;
  const isOutOfStock = product.stock === 0;

  return (
    <article className="product-card">
      <button
        type="button"
        className="product-image-wrap"
        onClick={() => onInspectProduct(product.id)}
        aria-label={`View details for ${product.title}`}
      >
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="product-image"
        />
        {discount >= 5 && (
          <span className="discount-badge">-{discount}%</span>
        )}
      </button>

      <div className="product-body">
        <div className="product-meta">
          <span className="product-category">
            {String(product.category || '').replace(/-/g, ' ')}
          </span>
          <span className="product-rating" aria-label={`Rated ${product.rating} out of 5`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="m12 2 2.9 6.26L22 9.27l-5 4.87 1.18 6.86L12 17.77l-6.18 3.23L7 14.14 2 9.27l7.1-1.01L12 2Z" />
            </svg>
            {Number(product.rating || 0).toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          className="product-title-btn"
          onClick={() => onInspectProduct(product.id)}
        >
          <h2 className="product-title">{product.title}</h2>
        </button>

        <p className="product-description">{product.description}</p>

        <div className="product-footer">
          <div className="price-stack">
            <span className="price-current">{formatMoney(product.price)}</span>
            {originalPrice && discount >= 5 && (
              <span className="price-original">{formatMoney(originalPrice)}</span>
            )}
          </div>

          {cartQuantity > 0 ? (
            <div className="stepper" aria-label={`Quantity in cart for ${product.title}`}>
              <button
                type="button"
                className="stepper-btn"
                disabled={isUpdating}
                onClick={() => onUpdateQuantity(product.id, cartQuantity - 1)}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="stepper-value">{cartQuantity}</span>
              <button
                type="button"
                className="stepper-btn"
                disabled={isUpdating || cartQuantity >= product.stock}
                onClick={() => onUpdateQuantity(product.id, cartQuantity + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-primary btn-add"
              disabled={isOutOfStock || isUpdating}
              onClick={() => onAddToCart(product.id)}
            >
              {isOutOfStock ? 'Sold Out' : isUpdating ? 'Adding...' : 'Add to Cart'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
