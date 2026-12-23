import React from 'react';

function formatMoney(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount || 0);
}

export default function CartSummary({ summary }) {
  if (!summary) return null;

  const progressPct =
    summary.freeShippingThreshold > 0
      ? Math.min(100, Math.round((summary.subtotal / summary.freeShippingThreshold) * 100))
      : 100;

  return (
    <div className="cart-summary">
      {summary.subtotal > 0 && (
        <div className="shipping-progress">
          {summary.amountToFreeShipping > 0 ? (
            <p>
              Add <strong>{formatMoney(summary.amountToFreeShipping)}</strong> more for{' '}
              <strong>free shipping</strong>
            </p>
          ) : (
            <p className="unlocked">You’ve unlocked free standard shipping!</p>
          )}
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      )}

      <dl className="summary-rows">
        <div className="summary-row">
          <dt>Items ({summary.totalItems})</dt>
          <dd>{formatMoney(summary.subtotal)}</dd>
        </div>
        {summary.totalSavings > 0 && (
          <div className="summary-row savings">
            <dt>Estimated Savings</dt>
            <dd>−{formatMoney(summary.totalSavings)}</dd>
          </div>
        )}
        <div className="summary-row">
          <dt>Shipping</dt>
          <dd>{summary.shipping === 0 ? 'Free' : formatMoney(summary.shipping)}</dd>
        </div>
        <div className="summary-row">
          <dt>Tax ({Math.round((summary.taxRate || 0) * 100)}%)</dt>
          <dd>{formatMoney(summary.tax)}</dd>
        </div>
        <div className="summary-row total">
          <dt>Total</dt>
          <dd>{formatMoney(summary.total)}</dd>
        </div>
      </dl>
    </div>
  );
}
