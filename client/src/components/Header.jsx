import React from 'react';

export default function Header({
  searchQuery,
  onSearchChange,
  onClearSearch,
  cartCount,
  onOpenCart,
  onLogoClick,
}) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          type="button"
          className="brand"
          onClick={onLogoClick}
          aria-label="Mercato Home"
        >
          <span className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 7h16l-1.5 11.2a2 2 0 0 1-2 1.8H7.5a2 2 0 0 1-2-1.8L4 7Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M9 7a3 3 0 1 1 6 0"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="brand-text">
            <strong>Mercato</strong>
            <small>Express + React Store</small>
          </span>
        </button>

        <div className="search-wrap" role="search">
          <svg
            className="search-icon"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path
              d="m20 20-3.5-3.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="search"
            className="search-input"
            placeholder="Search products (e.g. phone, laptop, perfume)..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search products"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={onClearSearch}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <button
          type="button"
          className="cart-trigger"
          onClick={onOpenCart}
          aria-label={`Open shopping cart with ${cartCount} items`}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L21 8H6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="9.5" cy="20" r="1.5" fill="currentColor" />
            <circle cx="17.5" cy="20" r="1.5" fill="currentColor" />
          </svg>
          <span className="cart-trigger-label">Cart</span>
          <span className="cart-badge" aria-live="polite">
            {cartCount}
          </span>
        </button>
      </div>
    </header>
  );
}
