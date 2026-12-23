/**
 * Cart Service
 * Stores cart items in memory and persists them to server/data/cart.json
 * so cart state survives server restarts without needing an external database.
 */
const fs = require('fs');
const path = require('path');
const { getProductById, createHttpError } = require('./productService');

const DATA_DIR = path.join(__dirname, '..', 'data');
const CART_FILE = path.join(DATA_DIR, 'cart.json');

const TAX_RATE = Number(process.env.TAX_RATE ?? 0.08);
const FREE_SHIPPING_THRESHOLD = Number(process.env.FREE_SHIPPING_THRESHOLD ?? 100);
const FLAT_SHIPPING_FEE = Number(process.env.FLAT_SHIPPING_FEE ?? 9.99);

function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function readCartFromDisk() {
  try {
    if (!fs.existsSync(CART_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(CART_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('Could not read cart file, initializing empty cart:', err.message);
    return [];
  }
}

function writeCartToDisk(items) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(CART_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

// Initialize cart from disk on boot
let cartItems = readCartFromDisk();

function saveCart() {
  writeCartToDisk(cartItems);
}

function formatCartItem(item) {
  const unitPrice = roundCurrency(item.price);
  const lineTotal = roundCurrency(unitPrice * item.quantity);
  return {
    ...item,
    price: unitPrice,
    lineTotal,
  };
}

/**
 * Return all items currently in the cart.
 */
function getCart() {
  return cartItems.map(formatCartItem);
}

/**
 * Add an item to the cart (or increment quantity if it already exists).
 * Fetches authoritative product metadata from DummyJSON so prices cannot be spoofed.
 */
async function addToCart({ productId, id, quantity = 1 }) {
  const targetId = Number(productId ?? id);
  const qty = Number(quantity);

  if (!Number.isInteger(targetId) || targetId <= 0) {
    throw createHttpError(400, 'A valid positive productId is required', 'ValidationError');
  }

  if (!Number.isInteger(qty) || qty <= 0) {
    throw createHttpError(400, 'Quantity must be a positive integer', 'ValidationError');
  }

  const product = await getProductById(targetId);
  const maxStock = Number.isFinite(product.stock) && product.stock > 0 ? product.stock : 99;

  const existing = cartItems.find((item) => item.id === product.id);
  if (existing) {
    const nextQty = existing.quantity + qty;
    if (nextQty > maxStock) {
      throw createHttpError(
        400,
        `Only ${maxStock} units of "${product.title}" are available in stock`,
        'StockLimitError'
      );
    }
    existing.quantity = nextQty;
    existing.updatedAt = new Date().toISOString();
  } else {
    if (qty > maxStock) {
      throw createHttpError(
        400,
        `Only ${maxStock} units of "${product.title}" are available in stock`,
        'StockLimitError'
      );
    }
    cartItems.push({
      id: product.id,
      title: product.title,
      price: roundCurrency(product.price),
      discountPercentage: Number(product.discountPercentage || 0),
      thumbnail: product.thumbnail,
      category: product.category,
      brand: product.brand || '',
      stock: maxStock,
      quantity: qty,
      addedAt: new Date().toISOString(),
    });
  }

  saveCart();
  const updatedItem = cartItems.find((item) => item.id === product.id);
  return {
    item: formatCartItem(updatedItem),
    items: getCart(),
    summary: getCartSummary(),
  };
}

/**
 * Update the quantity of an existing cart item.
 * Setting quantity to 0 removes the item from the cart.
 */
function updateCartItemQuantity(id, quantity) {
  const targetId = Number(id);
  const qty = Number(quantity);

  if (!Number.isInteger(targetId) || targetId <= 0) {
    throw createHttpError(400, 'Cart item ID must be a positive integer', 'ValidationError');
  }

  if (!Number.isInteger(qty) || qty < 0) {
    throw createHttpError(400, 'Quantity must be a non-negative integer', 'ValidationError');
  }

  const index = cartItems.findIndex((item) => item.id === targetId);
  if (index === -1) {
    throw createHttpError(404, `Item with id ${targetId} is not in the cart`, 'NotFoundError');
  }

  if (qty === 0) {
    const [removed] = cartItems.splice(index, 1);
    saveCart();
    return {
      removedItem: formatCartItem(removed),
      items: getCart(),
      summary: getCartSummary(),
    };
  }

  const item = cartItems[index];
  if (qty > item.stock) {
    throw createHttpError(
      400,
      `Only ${item.stock} units of "${item.title}" are available in stock`,
      'StockLimitError'
    );
  }

  item.quantity = qty;
  item.updatedAt = new Date().toISOString();
  saveCart();

  return {
    item: formatCartItem(item),
    items: getCart(),
    summary: getCartSummary(),
  };
}

/**
 * Remove a single item from the cart by product ID.
 */
function removeCartItem(id) {
  const targetId = Number(id);
  if (!Number.isInteger(targetId) || targetId <= 0) {
    throw createHttpError(400, 'Cart item ID must be a positive integer', 'ValidationError');
  }

  const index = cartItems.findIndex((item) => item.id === targetId);
  if (index === -1) {
    throw createHttpError(404, `Item with id ${targetId} is not in the cart`, 'NotFoundError');
  }

  const [removed] = cartItems.splice(index, 1);
  saveCart();

  return {
    removedItem: formatCartItem(removed),
    items: getCart(),
    summary: getCartSummary(),
  };
}

/**
 * Clear all items from the cart.
 */
function clearCart() {
  cartItems = [];
  saveCart();
  return {
    message: 'Cart cleared successfully',
    items: [],
    summary: getCartSummary(),
  };
}

/**
 * Compute cart totals and breakdown.
 */
function getCartSummary() {
  const uniqueItems = cartItems.length;
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = roundCurrency(
    cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );

  // Estimate retail savings based on DummyJSON discountPercentage
  const estimatedOriginalTotal = roundCurrency(
    cartItems.reduce((sum, item) => {
      const discount = Math.min(Math.max(Number(item.discountPercentage) || 0, 0), 90);
      const originalUnitPrice = discount > 0 ? item.price / (1 - discount / 100) : item.price;
      return sum + originalUnitPrice * item.quantity;
    }, 0)
  );

  const totalSavings = roundCurrency(Math.max(0, estimatedOriginalTotal - subtotal));
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0;
  const shipping = qualifiesForFreeShipping ? 0 : roundCurrency(FLAT_SHIPPING_FEE);
  const amountToFreeShipping = roundCurrency(Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal));
  const tax = roundCurrency(subtotal * TAX_RATE);
  const total = roundCurrency(subtotal + shipping + tax);

  return {
    uniqueItems,
    totalItems,
    subtotal,
    estimatedOriginalTotal,
    totalSavings,
    shipping,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    amountToFreeShipping,
    taxRate: TAX_RATE,
    tax,
    total,
    currency: 'USD',
  };
}

module.exports = {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
  getCartSummary,
};
