import { createContext, useContext, useEffect, useState } from 'react';
import { CATALOG_PRODUCTS } from '../data/products';
import { fetchOrdersApi, fetchProducts } from '../api/client';
import {
  addToCart,
  generateKeysForQuantity,
  getCartCount,
  getCartSubtotal,
  removeFromCart,
  updateCartQuantity
} from '../utils/shop';

const STORAGE_KEYS = {
  cart: 'gameshop_cart',
  promo: 'gameshop_promo',
  theme: 'gameshop_theme',
  favorites: 'gameshop_favorites',
  compare: 'gameshop_compare',
  orders: 'gameshop_orders',
  user: 'gameshop_user',
  users: 'gameshop_users'
};

const MAX_COMPARE_ITEMS = 3;

const ShopContext = createContext(null);

function sanitizeCart(raw, products) {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter((item) => {
    if (!item || typeof item.id !== 'string' || typeof item.quantity !== 'number' || item.quantity <= 0) {
      return false;
    }
    const product = products.find((p) => p.id === item.id);
    return Boolean(product && product.inStock);
  });
}

function sanitizeFavorites(raw, products) {
  if (!Array.isArray(raw)) {
    return [];
  }
  const validIds = new Set(products.map((p) => p.id));
  const seen = new Set();
  return raw.filter((id) => {
    if (typeof id !== 'string' || !validIds.has(id) || seen.has(id)) {
      return false;
    }
    seen.add(id);
    return true;
  });
}

function sanitizeCompare(raw, products) {
  return sanitizeFavorites(raw, products).slice(0, MAX_COMPARE_ITEMS);
}

function normalizeOrder(rawOrder) {
  const subtotal = Number(rawOrder?.subtotal) || 0;
  const discountAmount = Number(rawOrder?.discountAmount) || 0;
  const rawFinal = Number(rawOrder?.finalTotal);
  const finalTotal = Number.isFinite(rawFinal) ? rawFinal : Math.max(0, subtotal - discountAmount);
  const rawItems = Array.isArray(rawOrder?.items) ? rawOrder.items : [];

  const items = rawItems.map((item) => {
    const quantity = Math.max(1, Number(item?.quantity) || 1);
    const keys =
      Array.isArray(item?.keys) && item.keys.length > 0
        ? item.keys
        : generateKeysForQuantity(quantity);

    return {
      id: item?.id || '',
      title: item?.title || '',
      price: Number(item?.price) || 0,
      quantity,
      keys
    };
  });

  return {
    orderNumber: String(rawOrder?.orderNumber || ''),
    createdAt: rawOrder?.createdAt || new Date().toISOString(),
    name: String(rawOrder?.name || ''),
    email: String(rawOrder?.email || ''),
    payment: String(rawOrder?.payment || 'sbp'),
    comment: String(rawOrder?.comment || ''),
    promoCode: String(rawOrder?.promoCode || ''),
    subtotal,
    discountAmount,
    finalTotal,
    items
  };
}

export function ShopProvider({ children }) {
  const [products, setProducts] = useState(CATALOG_PRODUCTS);
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) || '[]');
      return sanitizeCart(saved, CATALOG_PRODUCTS);
    } catch {
      return [];
    }
  });
  const [promoCode, setPromoCodeState] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.promo) || '';
    } catch {
      return '';
    }
  });
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [quickOrderProduct, setQuickOrderProduct] = useState(null);
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.favorites) || '[]');
      return sanitizeFavorites(saved, CATALOG_PRODUCTS);
    } catch {
      return [];
    }
  });
  const [compareIds, setCompareIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.compare) || '[]');
      return sanitizeCompare(saved, CATALOG_PRODUCTS);
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.orders) || '[]');
      return Array.isArray(saved) ? saved.map(normalizeOrder) : [];
    } catch {
      return [];
    }
  });
  const [users, setUsers] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.user);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.id || !parsed.email) {
        return null;
      }
      return {
        id: parsed.id,
        name: parsed.name || '',
        email: parsed.email,
        createdAt: parsed.createdAt || ''
      };
    } catch {
      return null;
    }
  });

  useEffect(() => {
    fetchProducts().then((list) => {
      setProducts(list);
      setCart((prev) => sanitizeCart(prev, list));
      setFavorites((prev) => sanitizeFavorites(prev, list));
      setCompareIds((prev) => sanitizeCompare(prev, list));
    });

    fetchOrdersApi().then((serverOrders) => {
      if (!Array.isArray(serverOrders) || serverOrders.length === 0) {
        return;
      }
      setOrders((prev) => {
        const mergedMap = new Map();
        prev.forEach((order) => {
          if (order?.orderNumber) {
            mergedMap.set(order.orderNumber, normalizeOrder(order));
          }
        });

        serverOrders.forEach((rawServerOrder) => {
          if (!rawServerOrder?.orderNumber) return;
          const existing = mergedMap.get(rawServerOrder.orderNumber);
          if (existing) {
            const baseItems =
              Array.isArray(rawServerOrder.items) && rawServerOrder.items.length > 0
                ? rawServerOrder.items
                : existing.items;
            const mergedItems = baseItems.map((item, idx) => {
              const localItem =
                existing.items.find((li) => li.id === item.id) || existing.items[idx];
              const localKeys =
                localItem && Array.isArray(localItem.keys) && localItem.keys.length > 0
                  ? localItem.keys
                  : undefined;
              return {
                ...item,
                keys: Array.isArray(item.keys) && item.keys.length > 0 ? item.keys : localKeys
              };
            });
            mergedMap.set(
              rawServerOrder.orderNumber,
              normalizeOrder({ ...existing, ...rawServerOrder, items: mergedItems })
            );
          } else {
            mergedMap.set(rawServerOrder.orderNumber, normalizeOrder(rawServerOrder));
          }
        });

        return Array.from(mergedMap.values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
    } catch {
      // ignore storage errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(compareIds));
    } catch {
      // ignore storage errors
    }
  }, [compareIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
    } catch {
      // ignore storage errors
    }
  }, [users]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.user);
      }
    } catch {
      // ignore storage errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      if (promoCode) {
        localStorage.setItem(STORAGE_KEYS.promo, promoCode);
      } else {
        localStorage.removeItem(STORAGE_KEYS.promo);
      }
    } catch {
      // ignore storage errors
    }
  }, [promoCode]);

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (typeof document.startViewTransition === 'function' && !prefersReducedMotion) {
      document.startViewTransition(() => setTheme(nextTheme));
      return;
    }

    if (!prefersReducedMotion) {
      document.documentElement.classList.add('theme-transition');
      setTheme(nextTheme);
      window.setTimeout(() => {
        document.documentElement.classList.remove('theme-transition');
      }, 360);
      return;
    }

    setTheme(nextTheme);
  };

  const isAuthenticated = Boolean(user);

  const addItem = (productId) => {
    if (!user) return false;
    const product = products.find((p) => p.id === productId);
    if (!product || !product.inStock) {
      return false;
    }
    setCart((prev) => addToCart(prev, productId));
    return true;
  };

  const changeQty = (productId, delta) => {
    if (!user) return false;
    setCart((prev) => updateCartQuantity(prev, productId, delta));
    return true;
  };

  const removeItem = (productId) => {
    if (!user) return false;
    setCart((prev) => removeFromCart(prev, productId));
    return true;
  };

  const clearCart = () => {
    if (!user) return false;
    setCart([]);
    return true;
  };

  const setPromoCode = (code) => setPromoCodeState(code || '');

  const isFavorite = (productId) => isAuthenticated && favorites.includes(productId);

  const toggleFavorite = (productId) => {
    if (!user) return false;
    if (!products.some((p) => p.id === productId)) {
      return false;
    }
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
    return true;
  };

  const clearFavorites = () => {
    if (!user) return false;
    setFavorites([]);
    return true;
  };

  const isInCompare = (productId) => compareIds.includes(productId);

  const toggleCompare = (productId) => {
    if (!products.some((p) => p.id === productId)) {
      return null;
    }
    if (compareIds.includes(productId)) {
      setCompareIds((prev) => prev.filter((id) => id !== productId));
      return 'removed';
    }
    if (compareIds.length >= MAX_COMPARE_ITEMS) {
      return 'limit';
    }
    setCompareIds((prev) =>
      prev.includes(productId) || prev.length >= MAX_COMPARE_ITEMS ? prev : [...prev, productId]
    );
    return 'added';
  };

  const removeFromCompare = (productId) => {
    setCompareIds((prev) => prev.filter((id) => id !== productId));
  };

  const clearCompare = () => setCompareIds([]);

  const addOrder = (rawOrder) => {
    const normalized = normalizeOrder(rawOrder);
    setOrders((prev) => [
      normalized,
      ...prev.filter((o) => o.orderNumber !== normalized.orderNumber)
    ]);
    return normalized;
  };

  const clearOrders = () => {
    setOrders([]);
    try {
      localStorage.removeItem(STORAGE_KEYS.orders);
    } catch {
      // ignore storage errors
    }
  };

  const toPublicUser = (rawUser) => ({
    id: rawUser.id,
    name: rawUser.name,
    email: rawUser.email,
    createdAt: rawUser.createdAt
  });

  const register = ({ name, email, password }) => {
    const trimmedName = String(name || '').trim();
    const trimmedEmail = String(email || '').trim();
    const pwd = String(password || '');

    if (!trimmedName || !trimmedEmail) {
      return { ok: false, error: 'Укажите имя и e-mail.' };
    }
    if (pwd.length < 4) {
      return { ok: false, error: 'Пароль должен содержать минимум 4 символа.' };
    }
    const duplicate = users.some(
      (u) => String(u.email || '').toLowerCase() === trimmedEmail.toLowerCase()
    );
    if (duplicate) {
      return { ok: false, error: 'Пользователь с таким e-mail уже зарегистрирован.' };
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      password: pwd,
      createdAt: new Date().toISOString()
    };
    const publicUser = toPublicUser(newUser);
    setUsers((prev) => [...prev, newUser]);
    setUser(publicUser);
    return { ok: true, user: publicUser };
  };

  const login = ({ email, password }) => {
    const trimmedEmail = String(email || '').trim();
    const pwd = String(password || '');
    const found = users.find(
      (u) =>
        String(u.email || '').toLowerCase() === trimmedEmail.toLowerCase() &&
        u.password === pwd
    );
    if (!found) {
      return { ok: false, error: 'Неверный e-mail или пароль.' };
    }
    const publicUser = toPublicUser(found);
    setUser(publicUser);
    return { ok: true, user: publicUser };
  };

  const updateProfile = ({ name, email }) => {
    if (!user) {
      return { ok: false, error: 'Необходимо войти в аккаунт.' };
    }
    const trimmedName = String(name || '').trim();
    const trimmedEmail = String(email || '').trim();
    if (!trimmedName || !trimmedEmail) {
      return { ok: false, error: 'Имя и e-mail не могут быть пустыми.' };
    }
    const emailTaken = users.some(
      (u) =>
        u.id !== user.id &&
        String(u.email || '').toLowerCase() === trimmedEmail.toLowerCase()
    );
    if (emailTaken) {
      return { ok: false, error: 'Этот e-mail уже используется другим аккаунтом.' };
    }

    const updatedUser = {
      ...user,
      name: trimmedName,
      email: trimmedEmail
    };
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id ? { ...u, name: trimmedName, email: trimmedEmail } : u
      )
    );
    setUser(updatedUser);
    return { ok: true, user: updatedUser };
  };

  const logout = () => {
    setUser(null);
  };

  const value = {
    products,
    cart: isAuthenticated ? cart : [],
    cartCount: isAuthenticated ? getCartCount(cart) : 0,
    cartSubtotal: isAuthenticated ? getCartSubtotal(cart, products) : 0,
    favorites: isAuthenticated ? favorites : [],
    favoritesCount: isAuthenticated ? favorites.length : 0,
    isFavorite,
    toggleFavorite,
    clearFavorites,
    compareIds,
    compareCount: compareIds.length,
    maxCompareItems: MAX_COMPARE_ITEMS,
    isInCompare,
    toggleCompare,
    removeFromCompare,
    clearCompare,
    orders,
    ordersCount: orders.length,
    addOrder,
    clearOrders,
    promoCode,
    setPromoCode,
    addItem,
    changeQty,
    removeItem,
    clearCart,
    theme,
    toggleTheme,
    quickOrderProduct,
    openQuickOrder: (product) => setQuickOrderProduct(product),
    closeQuickOrder: () => setQuickOrderProduct(null),
    user,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error('useShop must be used within ShopProvider');
  }
  return ctx;
}
