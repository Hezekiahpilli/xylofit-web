import axios from 'axios';
import type {
  PaginatedResponse, ProductListItem, ProductDetail, Category,
  Cart, Order, User, Address, SearchResponse, AutocompleteSuggestion, SearchResult,
} from '@/types';

const API = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1';

export const api = axios.create({
  baseURL: API,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token from localStorage
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('xf_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('xf_token');
    }
    return Promise.reject(err.response?.data || { message: err.message });
  }
);

// ── Helpers ──────────────────────────────────────────────────────
export function formatCurrency(n: number) { return `$${n.toFixed(2)}`; }
export function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export function discountPercent(price: number, compare: number | null) {
  if (!compare || compare <= price) return 0;
  return Math.round(((compare - price) / compare) * 100);
}

// ── Products ─────────────────────────────────────────────────────
export const productsApi = {
  list: (params?: Record<string, any>) =>
    api.get<PaginatedResponse<ProductListItem>>('/products', { params }).then(r => r.data),
  getById: (id: string) =>
    api.get<ProductDetail>(`/products/${id}`).then(r => r.data),
  getBySlug: (slug: string) =>
    api.get<ProductDetail>(`/products/slug/${slug}`).then(r => r.data),
  categories: () =>
    api.get<Category[]>('/categories').then(r => r.data),
  search: (params: Record<string, any>) =>
    api.get<SearchResponse>('/products/search', { params }).then(r => r.data),
  autocomplete: (q: string) =>
    api.get<{ suggestions: AutocompleteSuggestion[] }>('/products/autocomplete', { params: { q } }).then(r => r.data.suggestions),
  similar: (id: string) =>
    api.get<SearchResult[]>(`/products/similar/${id}`).then(r => r.data),
  trending: (limit = 10) =>
    api.get<SearchResult[]>('/products/trending', { params: { limit } }).then(r => r.data),
};

// ── Cart ─────────────────────────────────────────────────────────
export const cartApi = {
  get: () => api.get<Cart>('/cart').then(r => r.data),
  add: (variant_id: string, quantity: number) =>
    api.post<Cart>('/cart/items', { variant_id, quantity }).then(r => r.data),
  update: (itemId: string, quantity: number) =>
    api.patch<Cart>(`/cart/items/${itemId}`, { quantity }).then(r => r.data),
  remove: (itemId: string) =>
    api.delete<Cart>(`/cart/items/${itemId}`).then(r => r.data),
  clear: () => api.delete('/cart'),
};

// ── Orders ───────────────────────────────────────────────────────
export const ordersApi = {
  checkout: (data: { shipping_address_id: string; stripe_payment_method_id: string }) =>
    api.post<Order>('/orders/checkout', data).then(r => r.data),
  list: (page = 1) =>
    api.get<PaginatedResponse<Order>>('/orders', { params: { page, per_page: 10 } }).then(r => r.data),
  getById: (id: string) => api.get<Order>(`/orders/${id}`).then(r => r.data),
  cancel: (id: string) => api.patch<Order>(`/orders/${id}/cancel`).then(r => r.data),
};

// ── Auth ─────────────────────────────────────────────────────────
export const authApi = {
  getProfile: () => api.get<User>('/users/me').then(r => r.data),
  updateProfile: (data: Partial<User>) => api.patch<User>('/users/me', data).then(r => r.data),
  getAddresses: () => api.get<Address[]>('/users/me/addresses').then(r => r.data),
  addAddress: (data: Omit<Address, 'id'>) => api.post<Address>('/users/me/addresses', data).then(r => r.data),
};
