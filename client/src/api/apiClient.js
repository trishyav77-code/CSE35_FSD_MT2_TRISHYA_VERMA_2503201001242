/**
 * API Client
 * IMPORTANT: React communicates EXCLUSIVELY with our Express backend.
 * It NEVER calls https://dummyjson.com directly.
 */
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(
  /\/+$/,
  ''
);

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new Error(
      `Cannot connect to Express server at ${API_BASE_URL}. Make sure the backend is running.`
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.message || data?.error || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

// Product APIs (Express backend proxies & caches DummyJSON)
export function fetchProducts({ limit = 30, skip = 0, category = '' } = {}) {
  const params = new URLSearchParams();
  params.set('limit', String(limit));
  params.set('skip', String(skip));
  if (category && category !== 'all') {
    params.set('category', category);
  }
  return request(`/products?${params.toString()}`);
}

export function fetchProductById(id) {
  return request(`/products/${encodeURIComponent(id)}`);
}

export function searchProducts(query) {
  const params = new URLSearchParams({ q: query });
  return request(`/products/search?${params.toString()}`);
}

// Cart APIs
export function fetchCart() {
  return request('/cart');
}

export function fetchCartSummary() {
  return request('/cart/summary');
}

export function addItemToCart(productId, quantity = 1) {
  return request('/cart', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartQuantity(id, quantity) {
  return request(`/cart/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
}

export function deleteCartItem(id) {
  return request(`/cart/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function clearEntireCart() {
  return request('/cart/', {
    method: 'DELETE',
  });
}

export { API_BASE_URL };
