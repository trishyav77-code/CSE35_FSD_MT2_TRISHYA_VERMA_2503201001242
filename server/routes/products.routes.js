const express = require('express');
const {
  getAllProducts,
  getProductById,
  searchProducts,
} = require('../services/productService');

const router = express.Router();

/**
 * GET /products/search?q=phone
 * Must be defined BEFORE GET /products/:id so "search" is not parsed as an ID.
 */
router.get('/search', async (req, res, next) => {
  try {
    const query = req.query.q || '';
    const data = await searchProducts(query);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /products
 * Supports optional ?limit=30&skip=0&category=smartphones
 */
router.get('/', async (req, res, next) => {
  try {
    const { limit, skip, category } = req.query;
    const data = await getAllProducts({ limit, skip, category });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /products/:id
 */
router.get('/:id', async (req, res, next) => {
  try {
    const product = await getProductById(req.params.id);
    res.json(product);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
