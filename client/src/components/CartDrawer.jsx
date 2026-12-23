import React, { useEffect, useState } from 'react';
import CartSummary from './CartSummary';

function formatMoney(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount || 0);
}

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  summary,
  busyProductId,
  isClearing,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) {
  const [checkedOut, setCheckedOut] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCheckedOut(false);
      return;
    }
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCheckout = async () => {
    await onClearCart(true);
    setCheckedOut(true);
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer-panel">
        <header className="drawer-header">
          <div>
            <h2>Your Cart</h2>
            <p className="drawer-subtitle">
              {summary?.totalItems || 0}{' '}
              {(summary?.totalItems || 0) === 1 ? 'item' : 'items'}
            </p>
          </div>
          <div className="drawer-header-actions">
            {items.length > 0 && (
              <button
                type="button"
                className="btn-text-danger"
                onClick={() => onClearCart(false)}
                disabled={isClearing}
              >
                {isClearing ? 'Clearing...' : 'Clear all'}
              </button>
            )}
            <button
              type="button"
              className="drawer-close"
              onClick={onClose}
              aria-label="Close cart"
            >
              ×
            </button>
          </div>
        </header>

        <div className="drawer-body">
          {checkedOut ? (
            <div className="drawer-empty">
              <div className="check-circle" aria-hidden="true">
                ✓
              </div>
              <h3>Order placed (demo)</h3>
              <p>
                Your cart has been cleared via <code>DELETE /cart/</code>. No real
                payment was charged.
              </p>
              <button type="button" className="btn-primary" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="drawer-empty">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L21 8H6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="9.5" cy="20" r="1.4" fill="currentColor" />
                <circle cx="17.5" cy="20" r="1.4" fill="currentColor" />
              </svg>
              <h3>Your cart is empty</h3>
              <p>Add items from the catalog to see live totals calculated by Express.</p>
              <button type="button" className="btn-secondary" onClick={onClose}>
                Browse Products
              </button>
            </div>
          ) : (
            <ul className="cart-list">
              {items.map((item) => {
                const isBusy = busyProductId === item.id;
                return (
                  <li key={item.id} className="cart-item">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="cart-item-img"
                    />
                    <div className="cart-item-info">
                      <div className="cart-item-top">
                        <h3>{item.title}</h3>
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() => onRemoveItem(item.id)}
                          disabled={isBusy}
                          aria-label={`Remove ${item.title}`}
                        >
                          Remove
                        </button>
                      </div>
                      <p className="cart-item-unit">
                        {formatMoney(item.price)} each
                      </p>
                      <div className="cart-item-bottom">
                        <div className="stepper stepper-sm">
                          <button
                            type="button"
                            className="stepper-btn"
                            disabled={isBusy}
                            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                            aria-label={`Decrease quantity of ${item.title}`}
                          >
                            −
                          </button>
                          <span className="stepper-value">{item.quantity}</span>
                          <button
                            type="button"
                            className="stepper-btn"
                            disabled={isBusy || item.quantity >= item.stock}
                            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                            aria-label={`Increase quantity of ${item.title}`}
                          >
                            +
                          </button>
                        </div>
                        <span className="cart-item-total">
                          {formatMoney(item.lineTotal ?? item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {!checkedOut && items.length > 0 && (
          <footer className="drawer-footer">
            <CartSummary summary={summary} />
            <button
              type="button"
              className="btn-primary checkout-btn"
              onClick={handleCheckout}
              disabled={isClearing}
            >
              Checkout · {formatMoney(summary?.total || 0)}
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}
