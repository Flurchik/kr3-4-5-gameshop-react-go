export function formatPrice(price) {
  if (typeof price !== 'number' || Number.isNaN(price) || price < 0) {
    return 'Цена не указана';
  }
  return `${price.toLocaleString('ru-RU')} руб.`;
}

export function calculateDiscountPercent(price, oldPrice) {
  if (!oldPrice || oldPrice <= price || price <= 0) {
    return 0;
  }
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function getProductStatus(inStock, discountPercent) {
  if (!inStock) {
    return 'Нет в наличии';
  }
  if (inStock && discountPercent > 0) {
    return `В наличии (скидка -${discountPercent}%)`;
  }
  return 'В наличии';
}

export function createShortDescription(title, description, maxLength = 80) {
  const fullText = `${title}: ${description}`;
  if (fullText.length <= maxLength) {
    return fullText;
  }
  return `${fullText.slice(0, maxLength - 3).trim()}...`;
}

export function getProductById(products, productId) {
  if (!Array.isArray(products) || products.length === 0) {
    return null;
  }
  if (productId) {
    const found = products.find((item) => item.id === productId);
    if (found) {
      return found;
    }
  }
  return products[0];
}

export function filterProducts(products, filters) {
  const normalizedQuery = (filters.query || '').trim().toLowerCase().replace(/ё/g, 'е');
  const categories = Array.isArray(filters.categories) ? filters.categories : [];
  const useAllCategories = categories.length === 0 || categories.includes('all');

  return products.filter((product) => {
    const discountPercent = calculateDiscountPercent(product.price, product.oldPrice);

    if (!useAllCategories && !categories.includes(product.genre)) {
      return false;
    }

    if (typeof filters.priceFrom === 'number' && !Number.isNaN(filters.priceFrom) && product.price < filters.priceFrom) {
      return false;
    }

    if (typeof filters.priceTo === 'number' && !Number.isNaN(filters.priceTo) && product.price > filters.priceTo) {
      return false;
    }

    if (filters.inStockOnly && !product.inStock) {
      return false;
    }

    if (filters.discountOnly && discountPercent <= 0) {
      return false;
    }

    if (normalizedQuery) {
      const searchable = `${product.title} ${product.description} ${product.genre} ${product.genreLabel || ''}`
        .toLowerCase()
        .replace(/ё/g, 'е');
      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function addToCart(cart, productId) {
  const exists = cart.some((item) => item.id === productId);
  if (exists) {
    return cart.map((item) =>
      item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
    );
  }
  return [...cart, { id: productId, quantity: 1 }];
}

export function updateCartQuantity(cart, productId, delta) {
  return cart
    .map((item) =>
      item.id === productId ? { ...item, quantity: item.quantity + delta } : item
    )
    .filter((item) => item.quantity > 0);
}

export function removeFromCart(cart, productId) {
  return cart.filter((item) => item.id !== productId);
}

export function getCartCount(cart) {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartSubtotal(cart, products) {
  return cart.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.id);
    return product ? sum + product.price * item.quantity : sum;
  }, 0);
}

export function applyPromoCode(subtotal, rawCode, promoTable) {
  const normalizedCode = (rawCode || '').trim().toUpperCase();
  if (!normalizedCode) {
    return {
      valid: false,
      code: '',
      discountPercent: 0,
      discountAmount: 0,
      finalTotal: subtotal,
      message: 'Введите промокод.'
    };
  }

  const promo = promoTable && promoTable[normalizedCode];
  if (!promo) {
    return {
      valid: false,
      code: normalizedCode,
      discountPercent: 0,
      discountAmount: 0,
      finalTotal: subtotal,
      message: `Промокод «${normalizedCode}» не найден.`
    };
  }

  const discountAmount = Math.round((subtotal * promo.discountPercent) / 100);
  const finalTotal = Math.max(0, subtotal - discountAmount);

  return {
    valid: true,
    code: normalizedCode,
    discountPercent: promo.discountPercent,
    discountAmount,
    finalTotal,
    message: `${promo.label} (-${formatPrice(discountAmount)})`
  };
}

const KEY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateKeySegment(length = 4) {
  let segment = '';
  for (let i = 0; i < length; i += 1) {
    segment += KEY_ALPHABET[Math.floor(Math.random() * KEY_ALPHABET.length)];
  }
  return segment;
}

export function generateGameKey() {
  return `GS-${generateKeySegment(4)}-${generateKeySegment(4)}-${generateKeySegment(4)}`;
}

export function generateKeysForQuantity(quantity = 1) {
  const count = Math.max(1, Number(quantity) || 1);
  const keys = new Set();
  while (keys.size < count) {
    keys.add(generateGameKey());
  }
  return Array.from(keys);
}

export function buildProductImageAlt(product) {
  if (!product) {
    return 'Обложка компьютерной игры — лицензионный цифровой ключ для ПК';
  }
  const genre = product.genreLabel || product.genre || 'Видеоигры';
  const platformSpec = Array.isArray(product.specs)
    ? product.specs.find((item) => item && item.label === 'Платформа')
    : null;
  const platform = platformSpec?.value || 'ПК';
  const priceText = typeof product.price === 'number' ? `, цена ${formatPrice(product.price)}` : '';
  return `Обложка компьютерной игры ${product.title} — жанр: ${genre}, платформа: ${platform}, лицензионный цифровой ключ${priceText}`;
}

export function resolveAssetUrl(path) {
  if (!path || /^(https?:|data:|blob:)/i.test(path)) {
    return path;
  }
  const base = import.meta.env.BASE_URL || '/';
  if (base === '/') {
    return path.startsWith('/') ? path : `/${path}`;
  }
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${normalizedPath}`;
}
