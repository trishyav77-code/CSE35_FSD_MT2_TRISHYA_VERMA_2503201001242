import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchProducts,
  searchProducts,
  fetchCart,
  fetchCartSummary,
  addItemToCart,
  updateCartQuantity,
  deleteCartItem,
  clearEntireCart,
} from './api/apiClient';
import { useDebounce } from './hooks/useDebounce';
import Header from './components/Header';
import HeroBanner from './components/HeroBanner';
import ProductGrid from './components/ProductGrid';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import Toast from './components/Toast';

export default function App() {
  const [products, setProducts] = useState([]);
  const [allCategories, setAllCategories] = useState(['all']);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery.trim(), 320);

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState('');

  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [busyProductId, setBusyProductId] = useState(null);
  const [isClearingCart, setIsClearingCart] = useState(false);

  const [inspectedProductId, setInspectedProductId] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  }, []);

  // Build quick lookup map: productId -> quantity in cart
  const cartMap = useMemo(() => {
    const map = new Map();
    for (const item of cartItems) {
      map.set(item.id, item.quantity);
    }
    return map;
  }, [cartItems]);

  const totalCartCount = cartSummary?.totalItems ?? cartItems.reduce((s, i) => s + i.quantity, 0);

  const loadCart = useCallback(async () => {
    try {
      const [cartData, summaryData] = await Promise.all([
        fetchCart(),
        fetchCartSummary(),
      ]);
      setCartItems(cartData.items || []);
      setCartSummary(summaryData);
    } catch (err) {
      showToast(err.message || 'Could not load cart', 'error');
    }
  }, [showToast]);

  const loadProducts = useCallback(async () => {
    setLoadingProducts(true);
    setProductsError('');
    try {
      if (debouncedSearch) {
        const data = await searchProducts(debouncedSearch);
        setProducts(data.products || []);
      } else {
        const data = await fetchProducts({
          limit: 30,
          category: activeCategory,
        });
        const list = data.products || [];
        setProducts(list);

        if (activeCategory === 'all') {
          const uniqueCats = Array.from(
            new Set(list.map((item) => item.category).filter(Boolean))
          );
          setAllCategories(['all', ...uniqueCats]);
        }
      }
    } catch (err) {
      setProductsError(err.message || 'Failed to fetch products from server.');
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  }, [debouncedSearch, activeCategory]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleAddToCart = async (productId, quantity = 1) => {
    setBusyProductId(productId);
    try {
      const result = await addItemToCart(productId, quantity);
      setCartItems(result.items || []);
      setCartSummary(result.summary || null);
      showToast(`Added ${result.item?.title || 'item'} to cart`);
      return true;
    } catch (err) {
      showToast(err.message || 'Could not add item to cart', 'error');
      return false;
    } finally {
      setBusyProductId(null);
    }
  };

  const handleUpdateQuantity = async (productId, nextQuantity) => {
    setBusyProductId(productId);
    try {
      if (nextQuantity <= 0) {
        const result = await deleteCartItem(productId);
        setCartItems(result.items || []);
        setCartSummary(result.summary || null);
        showToast(`Removed ${result.removedItem?.title || 'item'} from cart`, 'info');
      } else {
        const result = await updateCartQuantity(productId, nextQuantity);
        setCartItems(result.items || []);
        setCartSummary(result.summary || null);
      }
    } catch (err) {
      showToast(err.message || 'Could not update quantity', 'error');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleRemoveItem = async (productId) => {
    setBusyProductId(productId);
    try {
      const result = await deleteCartItem(productId);
      setCartItems(result.items || []);
      setCartSummary(result.summary || null);
      showToast(`Removed ${result.removedItem?.title || 'item'} from cart`, 'info');
    } catch (err) {
      showToast(err.message || 'Could not remove item', 'error');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleClearCart = async (silent = false) => {
    setIsClearingCart(true);
    try {
      const result = await clearEntireCart();
      setCartItems(result.items || []);
      setCartSummary(result.summary || null);
      if (!silent) showToast('Cart cleared', 'info');
    } catch (err) {
      showToast(err.message || 'Could not clear cart', 'error');
    } finally {
      setIsClearingCart(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory('all');
  };

  return (
    <div className="app-shell">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClearSearch={() => setSearchQuery('')}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onLogoClick={handleResetFilters}
      />

      <main className="main-content">
        <HeroBanner
          totalProducts={products.length}
          categories={allCategories}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          isSearching={Boolean(debouncedSearch)}
          searchTerm={debouncedSearch}
        />

        <section className="container catalog-section">
          <ProductGrid
            products={products}
            loading={loadingProducts}
            error={productsError}
            cartMap={cartMap}
            busyProductId={busyProductId}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
            onInspectProduct={setInspectedProductId}
            onRetry={loadProducts}
            onClearFilters={handleResetFilters}
            isFiltered={Boolean(debouncedSearch) || activeCategory !== 'all'}
          />
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>
            <strong>Mercato</strong> — React Frontend + Express REST API Backend
          </p>
          <p className="footer-note">
            Frontend calls only Express endpoints. Product data is proxied server-side from DummyJSON.
          </p>
        </div>
      </footer>

      <ProductModal
        productId={inspectedProductId}
        onClose={() => setInspectedProductId(null)}
        onAddToCart={handleAddToCart}
        cartQuantity={inspectedProductId ? cartMap.get(inspectedProductId) || 0 : 0}
        isBusy={inspectedProductId ? busyProductId === inspectedProductId : false}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        summary={cartSummary}
        busyProductId={busyProductId}
        isClearing={isClearingCart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
