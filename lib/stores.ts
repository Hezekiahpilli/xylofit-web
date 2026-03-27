import { create } from 'zustand';
import { authApi, cartApi } from './api';
import type { User, Cart } from '@/types';

// ── Auth Store ───────────────────────────────────────────────────
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (token) => {
    localStorage.setItem('xf_token', token);
    try {
      const user = await authApi.getProfile();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      localStorage.removeItem('xf_token');
      set({ isLoading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('xf_token');
    set({ user: null, isAuthenticated: false });
  },

  loadUser: async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('xf_token') : null;
    if (!token) { set({ isLoading: false }); return; }
    try {
      const user = await authApi.getProfile();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },
}));

// ── Cart Store ───────────────────────────────────────────────────
interface CartState {
  cart: Cart | null;
  isOpen: boolean;
  isLoading: boolean;
  fetchCart: () => Promise<void>;
  addItem: (variantId: string, qty: number) => Promise<void>;
  updateItem: (itemId: string, qty: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleDrawer: () => void;
  closeDrawer: () => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  cart: null,
  isOpen: false,
  isLoading: false,

  fetchCart: async () => {
    try {
      set({ isLoading: true });
      const cart = await cartApi.get();
      set({ cart, isLoading: false });
    } catch { set({ isLoading: false }); }
  },

  addItem: async (variantId, qty) => {
    const cart = await cartApi.add(variantId, qty);
    set({ cart, isOpen: true });
  },

  updateItem: async (itemId, qty) => {
    const prev = get().cart;
    // Optimistic
    if (prev) {
      set({
        cart: {
          ...prev,
          items: prev.items.map(i => i.id === itemId ? { ...i, quantity: qty, line_total: i.price * qty } : i),
        },
      });
    }
    try {
      const cart = await cartApi.update(itemId, qty);
      set({ cart });
    } catch { set({ cart: prev }); }
  },

  removeItem: async (itemId) => {
    const prev = get().cart;
    if (prev) set({ cart: { ...prev, items: prev.items.filter(i => i.id !== itemId) } });
    try {
      const cart = await cartApi.remove(itemId);
      set({ cart });
    } catch { set({ cart: prev }); }
  },

  clearCart: async () => {
    await cartApi.clear();
    set({ cart: { items: [], item_count: 0, subtotal: 0, estimated_tax: 0, estimated_total: 0 } });
  },

  toggleDrawer: () => set((s) => ({ isOpen: !s.isOpen })),
  closeDrawer: () => set({ isOpen: false }),
}));
