import axios from 'axios';
import {
  findProductById,
  findProductBySlug,
  getRecommendedProducts,
  getReviewsForProduct,
  getStoredOrders,
  getStoredSessionUser,
  getWishlistIds,
  mockCategories,
  mockDashboard,
  mockGoldPrice,
  mockProducts,
  mockUsers,
  setStoredOrders,
  setStoredSessionUser,
  setWishlistIds,
} from '../data/mockCatalog';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
          localStorage.setItem('accessToken', data.data.accessToken);
          localStorage.setItem('refreshToken', data.data.refreshToken);
          original.headers.Authorization = `Bearer ${data.data.accessToken}`;
          return api(original);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

function ok<T>(data: T) {
  return { data: { success: true, data } } as any;
}

function withFallback<T>(request: Promise<T>, fallback: () => T | Promise<T>) {
  return request.catch(() => Promise.resolve(fallback()));
}

function currentUser(email: string) {
  return mockUsers.find((user) => user.email.toLowerCase() === email.toLowerCase());
}

function getWishlistFallback() {
  return getWishlistIds();
}

function setWishlistFallback(productIds: string[]) {
  setWishlistIds(productIds);
  return productIds;
}

function getOrdersFallback() {
  return getStoredOrders();
}

function setOrdersFallback(orders: unknown[]) {
  setStoredOrders(orders as never[]);
  return orders;
}

export const authApi = {
  register: (data: { email: string; password: string; firstName: string; lastName: string }) =>
    withFallback(api.post('/auth/register', data), () => {
      const user = {
        id: `mock-${Date.now()}`,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        role: 'CUSTOMER' as const,
        isEmailVerified: true,
      };
      setStoredSessionUser(user);
      localStorage.setItem('accessToken', 'mock-access-token');
      localStorage.setItem('refreshToken', 'mock-refresh-token');
      return ok({ accessToken: 'mock-access-token', refreshToken: 'mock-refresh-token', user });
    }),
  login: (data: { email: string; password: string }) =>
    withFallback(api.post('/auth/login', data), () => {
      const user = currentUser(data.email) || mockUsers[2];
      setStoredSessionUser(user);
      localStorage.setItem('accessToken', 'mock-access-token');
      localStorage.setItem('refreshToken', 'mock-refresh-token');
      return ok({ accessToken: 'mock-access-token', refreshToken: 'mock-refresh-token', user });
    }),
  me: () => withFallback(api.get('/auth/me'), () => ok(getStoredSessionUser() || mockUsers[2])),
  wishlist: () => withFallback(api.get('/auth/wishlist'), () => ok(getWishlistFallback())),
  updateWishlist: (productIds: string[]) =>
    withFallback(api.put('/auth/wishlist', { productIds }), () => ok(setWishlistFallback(productIds))),
};

export const productApi = {
  list: async (params?: Record<string, unknown>) => {
    try {
      return await api.get('/products/products', { params });
    } catch {
      const query = params || {};
      const search = String(query.search || '').toLowerCase();
      const categoryId = String(query.categoryId || '');
      const metalType = String(query.metalType || '');
      const minPrice = query.minPrice === undefined || query.minPrice === '' ? 0 : Number(query.minPrice);
      const maxPrice = query.maxPrice === undefined || query.maxPrice === '' ? Number.MAX_SAFE_INTEGER : Number(query.maxPrice);
      const featured = query.featured === true || query.featured === 'true';
      const sortBy = String(query.sortBy || 'createdAt');
      const sortOrder = String(query.sortOrder || 'desc');
      const page = Math.max(1, Number(query.page || 1));
      const limit = Math.max(1, Number(query.limit || 24));

      let items = [...mockProducts].filter((product) => {
        if (featured && !product.featured) return false;
        if (categoryId && product.categoryId !== categoryId) return false;
        if (metalType && product.metalType.toLowerCase() !== metalType.toLowerCase()) return false;
        if (product.price < minPrice || product.price > maxPrice) return false;
        if (search) {
          const haystack = [product.name, product.description, product.metalType, product.gemstone, product.tags.join(' ')].join(' ').toLowerCase();
          if (!haystack.includes(search)) return false;
        }
        return true;
      });

      items.sort((left, right) => {
        const direction = sortOrder === 'asc' ? 1 : -1;
        if (sortBy === 'price') return (left.price - right.price) * direction;
        if (sortBy === 'averageRating') return (left.averageRating - right.averageRating) * direction;
        return direction * left.name.localeCompare(right.name);
      });

      const start = (page - 1) * limit;
      const paged = items.slice(start, start + limit);
      return ok({ items: paged, total: items.length, page, limit, totalPages: Math.max(1, Math.ceil(items.length / limit)) });
    }
  },
  get: (id: string) => withFallback(api.get(`/products/products/${id}`), () => ok(findProductById(id) || mockProducts[0])),
  getBySlug: (slug: string) => withFallback(api.get(`/products/products/slug/${slug}`), () => ok(findProductBySlug(slug) || mockProducts[0])),
  categories: () => withFallback(api.get('/products/categories'), () => ok(mockCategories)),
  recommendations: (productId?: string) => withFallback(api.get('/products/products/recommendations', { params: { productId } }), () => ok(getRecommendedProducts(productId))),
  goldPrice: () => withFallback(api.get('/products/gold-price'), () => ok({ pricePerGram: mockGoldPrice, currency: 'USD', updatedAt: new Date().toISOString() })),
  validateCoupon: (code: string, orderTotal: number) =>
    withFallback(api.post('/products/coupons/validate', { code, orderTotal }), () => {
      const discountRates: Record<string, number> = { AURA10: 0.1, GEM15: 0.15, LUXE20: 0.2 };
      const rate = discountRates[code.toUpperCase()];
      if (!rate) throw new Error('Invalid coupon');
      return ok({ code: code.toUpperCase(), discount: Number((orderTotal * rate).toFixed(2)), rate });
    }),
};

export const orderApi = {
  create: (data: { items: { productId: string; quantity: number }[]; shippingAddress: Record<string, string>; couponCode?: string }) =>
    withFallback(api.post('/orders/', data), () => {
      const items = data.items
        .map((item) => {
          const product = findProductById(item.productId);
          if (!product) return null;
          return {
            productId: product.id,
            name: product.name,
            quantity: item.quantity,
            price: product.price,
            image: product.images[0],
          };
        })
        .filter((item): item is { productId: string; name: string; quantity: number; price: number; image: string } => item !== null);

      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const couponRate = data.couponCode && ['AURA10', 'GEM15', 'LUXE20'].includes(data.couponCode.toUpperCase()) ? 0.1 : 0;
      const discount = subtotal * couponRate;
      const shipping = subtotal > 1000 ? 0 : 25;
      const tax = (subtotal - discount) * 0.08;
      const order = {
        id: `mock-order-${Date.now()}`,
        orderNumber: `AG-${Math.floor(10000 + Math.random() * 90000)}`,
        status: 'CONFIRMED',
        total: Number((subtotal - discount + shipping + tax).toFixed(2)),
        createdAt: new Date().toISOString(),
        items,
        shippingAddress: data.shippingAddress,
      };
      setOrdersFallback([order, ...getOrdersFallback()]);
      return ok(order);
    }),
  list: (params?: Record<string, unknown>) => withFallback(api.get('/orders/', { params }), () => ok({ items: getOrdersFallback(), total: getOrdersFallback().length })),
  get: (id: string) => withFallback(api.get(`/orders/${id}`), () => ok(getOrdersFallback().find((order: { id: string }) => order.id === id) || getOrdersFallback()[0])),
  updateStatus: (id: string, data: { status: string }) =>
    withFallback(api.patch(`/orders/${id}/status`, data), () => {
      const orders = getOrdersFallback().map((order: { id: string; status: string }) => (order.id === id ? { ...order, status: data.status } : order));
      setOrdersFallback(orders);
      return ok(orders.find((order: { id: string }) => order.id === id) || orders[0]);
    }),
  invoice: (id: string) => withFallback(api.get(`/orders/${id}/invoice`, { responseType: 'blob' }), () => ({ data: new Blob([`Invoice for order ${id}`], { type: 'text/plain' }) } as any)),
};

export const paymentApi = {
  checkout: (data: { orderId: string; amount: number; email?: string; successUrl?: string; cancelUrl?: string; userId?: string }) =>
    withFallback(api.post('/payments/checkout', data), () => ok({ url: `${window.location.origin}/orders?success=true&orderId=${encodeURIComponent(data.orderId)}`, provider: 'stripe' })),
};

export const reviewApi = {
  getByProduct: (productId: string) => withFallback(api.get(`/reviews/product/${productId}`), () => ok(getReviewsForProduct(productId))),
  create: (data: { productId: string; rating: number; title?: string; comment: string; userName?: string }) =>
    withFallback(api.post('/reviews/', data), () => {
      const review = {
        id: `mock-review-${Date.now()}`,
        productId: data.productId,
        author: data.userName || 'Aura Customer',
        rating: data.rating,
        title: data.title || 'Verified purchase',
        comment: data.comment,
        createdAt: new Date().toISOString(),
      };
      return ok(review);
    }),
};

export const analyticsApi = {
  dashboard: () => withFallback(api.get('/analytics/dashboard'), () => ok(mockDashboard)),
  track: (data: { type?: string; [key: string]: unknown }) => withFallback(api.post('/analytics/track', data), () => ok({ success: true })),
};
