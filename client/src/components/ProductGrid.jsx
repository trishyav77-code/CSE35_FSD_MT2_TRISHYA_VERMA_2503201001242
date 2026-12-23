import React from 'react';
import ProductCard from './ProductCard';

function ProductSkeleton() {
  return (
    <div className="product-card skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-img" />
      <div className="product-body">
        <div className="skeleton skeleton-line short" />
        <div className="skeleton skeleton-line title" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line medium" />
        <div className="skeleton-footer">
          <div className="skeleton skeleton-price" />
          <div className="skeleton skeleton-btn" />
        </div>
      </div>
    </div>
  );
}

export default function ProductGrid({
  products,
  loading,
  error,
  cartMap,
  busyProductId,
  onAddToCart,
  onUpdateQuantity,
  onInspectProduct,
  onRetry,
  onClearFilters,
  isFiltered,
}) {
  if (error) {
    return (
      <div className="state-card error-state" role="alert">
        <h2>Unable to load products</h2>
        <p>{error}</p>
        <button type="button" className="btn-primary" onClick={onRetry}>
          Try Again
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="product-grid" aria-busy="true" aria-label="Loading products">
        {Array.from({ length: 8 }).map((_, idx) => (
          <ProductSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="state-card">
        <h2>No matching products</h2>
        <p>
          Try searching for a different term like “phone”, “laptop”, or “fragrance”.
        </p>
        {isFiltered && (
          <button type="button" className="btn-secondary" onClick={onClearFilters}>
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          cartQuantity={cartMap.get(product.id) || 0}
          isUpdating={busyProductId === product.id}
          onAddToCart={onAddToCart}
          onUpdateQuantity={onUpdateQuantity}
          onInspectProduct={onInspectProduct}
        />
      ))}
    </div>
  );
}
