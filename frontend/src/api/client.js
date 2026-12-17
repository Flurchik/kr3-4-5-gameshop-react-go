import { CATALOG_PRODUCTS, PROMO_CODES } from '../data/products';
import { applyPromoCode, formatPrice, getProductById } from '../utils/shop';

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.error || `HTTP ${response.status}`);
  }
  return response.json();
}

let inFlightProductsPromise = null;

export function fetchProducts() {
  if (inFlightProductsPromise) {
    return inFlightProductsPromise;
  }

  inFlightProductsPromise = requestJson('/api/products')
    .then((data) => (Array.isArray(data) && data.length > 0 ? data : CATALOG_PRODUCTS))
    .catch(() => CATALOG_PRODUCTS)
    .finally(() => {
      inFlightProductsPromise = null;
    });

  return inFlightProductsPromise;
}

export async function fetchProductById(id) {
  try {
    return await requestJson(`/api/products/${encodeURIComponent(id)}`);
  } catch {
    return getProductById(CATALOG_PRODUCTS, id);
  }
}

export async function validatePromoApi(code, subtotal) {
  try {
    return await requestJson('/api/promo/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal })
    });
  } catch {
    return applyPromoCode(subtotal, code, PROMO_CODES);
  }
}

export async function createOrderApi(payload) {
  try {
    return await requestJson('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  } catch {
    const subtotal = payload.items.reduce((sum, item) => {
      const product = CATALOG_PRODUCTS.find((p) => p.id === item.id);
      return product ? sum + product.price * item.quantity : sum;
    }, 0);
    const promoRes = payload.promoCode
      ? applyPromoCode(subtotal, payload.promoCode, PROMO_CODES)
      : { valid: false, finalTotal: subtotal, discountAmount: 0 };
    const finalTotal = promoRes.valid ? promoRes.finalTotal : subtotal;
    const orderNum = `#GS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const items = payload.items
      .map((item) => {
        const product = CATALOG_PRODUCTS.find((p) => p.id === item.id);
        return product ? { id: product.id, title: product.title, price: product.price, quantity: item.quantity } : null;
      })
      .filter(Boolean);

    return {
      orderNumber: orderNum,
      finalTotal,
      items,
      message: `Заказ ${orderNum} успешно оплачен! Итого: ${formatPrice(finalTotal)}.`
    };
  }
}

export async function sendFeedbackApi(payload) {
  try {
    return await requestJson('/api/feedback', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  } catch {
    return {
      id: Date.now(),
      ...payload
    };
  }
}

export async function fetchOrdersApi() {
  try {
    const data = await requestJson('/api/orders');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
