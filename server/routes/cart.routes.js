const express = require('express');
const {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
  getCartSummary,
} = require('../services/cartService');

const router = express.Router();

/**
 * GET /cart/summary
 * Must be defined BEFORE any dynamic /:id route.
 */
router.get('/summary', (req, res, next) => {
  try {
    const summary = getCartSummary();
    res.json(summary);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /cart
 * Show all items in the cart.
 */
router.get('/', (req, res, next) => {
  try {
    const items = getCart();
    res.json({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /cart
 * Body: { productId: number, quantity?: number }
 */
router.post('/', async (req, res, next) => {
  try {
    const result = await addToCart(req.body || {});
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /cart/:id
 * Body: { quantity: number }
 */
router.put('/:id', (req, res, next) => {
  try {
    const result = updateCartItemQuantity(req.params.id, req.body?.quantity);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /cart/:id
 * Remove a single item from the cart.
 */
router.delete('/:id', (req, res, next) => {
  try {
    const result = removeCartItem(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /cart/
 * Clear the entire cart.
 */
router.delete('/', (req, res, next) => {
  try {
    const result = clearCart();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
