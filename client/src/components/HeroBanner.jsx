import React from 'react';

function formatCategoryLabel(slug) {
  if (slug === 'all') return 'All Products';
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function HeroBanner({
  totalProducts,
  categories,
  activeCategory,
  onSelectCategory,
  isSearching,
  searchTerm,
}) {
  return (
    <section className="toolbar-section">
      <div className="container">
        <div className="hero-strip">
          <div>
            <p className="eyebrow">
              <span className="status-dot" aria-hidden="true" />
              Powered exclusively by Express REST API
            </p>
            <h1 className="page-title">
              {isSearching
                ? `Search results for “${searchTerm}”`
                : 'Everyday Essentials, Curated'}
            </h1>
            <p className="page-subtitle">
              Free shipping on orders over $100 · {totalProducts}{' '}
              {totalProducts === 1 ? 'product' : 'products'} available
            </p>
          </div>
          <div className="hero-badges">
            <span className="info-pill">GET /products</span>
            <span className="info-pill">POST /cart</span>
            <span className="info-pill">GET /cart/summary</span>
          </div>
        </div>

        {!isSearching && categories.length > 1 && (
          <div className="category-bar" role="tablist" aria-label="Product categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`category-pill ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => onSelectCategory(cat)}
              >
                {formatCategoryLabel(cat)}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
