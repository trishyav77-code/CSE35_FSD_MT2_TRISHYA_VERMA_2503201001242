/**
 * Product Service
 * Fetches product data exclusively from DummyJSON (https://dummyjson.com/products)
 * with a lightweight in-memory TTL cache to reduce redundant external calls.
 */
const DUMMYJSON_API_URL = (
  process.env.DUMMYJSON_API_URL || 'https://dummyjson.com'
).replace(/\/+$/, '');

const CACHE_TTL_MS = Number(process.env.CACHE_TTL_MS) || 5 * 60 * 1000;

const cache = new Map();

function createHttpError(statusCode, message, name = 'ServiceError') {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.name = name;
  return error;
}

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data) {
  cache.set(key, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

async function fetchFromDummyJSON(path, retries = 1) {
  const url = `${DUMMYJSON_API_URL}${path}`;
  let response;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(15000) });
      break;
    } catch (networkError) {
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400));
        continue;
      }
      const detail = networkError.cause?.message || networkError.message;
      throw createHttpError(
        502,
        `Unable to reach DummyJSON upstream API (${url}): ${detail}`,
        'UpstreamNetworkError'
      );
    }
  }

  if (response.status === 404) {
    throw createHttpError(404, 'Product not found', 'NotFoundError');
  }

  if (!response.ok) {
    throw createHttpError(
      502,
      `DummyJSON API responded with HTTP ${response.status}`,
      'UpstreamAPIError'
    );
  }

  return response.json();
}

/**
 * Get all products from DummyJSON.
 * Supports optional query params: limit, skip, category.
 */
async function getAllProducts({ limit = 30, skip = 0, category = '' } = {}) {
  const safeLimit = Math.max(1, Math.min(Number(limit) || 30, 100));
  const safeSkip = Math.max(0, Number(skip) || 0);
  const cleanCategory = String(category || '').trim().toLowerCase();

  const endpoint =
    cleanCategory && cleanCategory !== 'all'
      ? `/products/category/${encodeURIComponent(cleanCategory)}?limit=${safeLimit}&skip=${safeSkip}`
      : `/products?limit=${safeLimit}&skip=${safeSkip}`;

  const cached = getCached(endpoint);
  if (cached) return cached;

  const data = await fetchFromDummyJSON(endpoint);
  setCached(endpoint, data);
  return data;
}

/**
 * Get a single product by ID from DummyJSON.
 */
async function getProductById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw createHttpError(400, 'Product ID must be a positive integer', 'ValidationError');
  }

  const endpoint = `/products/${numericId}`;
  const cached = getCached(endpoint);
  if (cached) return cached;

  const product = await fetchFromDummyJSON(endpoint);
  setCached(endpoint, product);
  return product;
}

/**
 * Search products by query string via DummyJSON.
 */
async function searchProducts(query) {
  const cleanQuery = String(query || '').trim();
  if (!cleanQuery) {
    return getAllProducts({ limit: 30, skip: 0 });
  }

  const endpoint = `/products/search?q=${encodeURIComponent(cleanQuery)}`;
  const cached = getCached(endpoint);
  if (cached) return cached;

  const data = await fetchFromDummyJSON(endpoint);
  setCached(endpoint, data);
  return data;
}

module.exports = {
  getAllProducts,
  getProductById,
  searchProducts,
  createHttpError,
};
