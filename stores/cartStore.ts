import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { cartAPI } from '@/services/apiService';

interface CartItem {
  product: any;
  quantity: number;
  price: number;
  discount: number;
  finalPrice: number;
}

interface Cart {
  _id: string;
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  discount: number;
  finalAmount: number;
}

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: null,
      isLoading: false,
      error: null,

      fetchCart: async () => {
        try {
          set({ isLoading: true, error: null });
          const response = await cartAPI.get();
          
          set({
            cart: response.data.cart,
            isLoading: false,
          });
        } catch (error: any) {
          set({
            error: error.message || 'Failed to fetch cart',
            isLoading: false,
          });
        }
      },

      addToCart: async (productId, quantity = 1) => {
        try {
          set({ isLoading: true, error: null });
          const response = await cartAPI.addItem({ productId, quantity });
          
          set({
            cart: response.data.cart,
            isLoading: false,
          });
        } catch (error: any) {
          set({
            error: error.message || 'Failed to add item',
            isLoading: false,
          });
          throw error;
        }
      },

      updateQuantity: async (productId, quantity) => {
        try {
          set({ isLoading: true, error: null });
          const response = await cartAPI.updateItem(productId, { quantity });
          
          set({
            cart: response.data.cart,
            isLoading: false,
          });
        } catch (error: any) {
          set({
            error: error.message || 'Failed to update quantity',
            isLoading: false,
          });
          throw error;
        }
      },

      removeItem: async (productId) => {
        try {
          set({ isLoading: true, error: null });
          const response = await cartAPI.removeItem(productId);
          
          set({
            cart: response.data.cart,
            isLoading: false,
          });
        } catch (error: any) {
          set({
            error: error.message || 'Failed to remove item',
            isLoading: false,
          });
        }
      },

      clearCart: async () => {
        try {
          await cartAPI.clear();
          set({ cart: null });
        } catch (error: any) {
          set({ error: error.message || 'Failed to clear cart' });
        }
      },

      getItemCount: () => {
        return get().cart?.totalItems || 0;
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({
        cart: state.cart,
      }),
    }
  )
);
