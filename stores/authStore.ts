import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '@/services/apiService';

// Shop interface for multi-tenant context
interface Shop {
  _id: string;
  name: string;
  slug: string;
  plan: 'FREE' | 'BASIC' | 'PREMIUM';
  enabledModules: string[];
  isActive: boolean;
}

// Permission interface for STAFF users
interface Permissions {
  canManageProducts?: boolean;
  canManageOrders?: boolean;
  canManageCustomers?: boolean;
  canViewReports?: boolean;
}

// Updated User interface with multi-tenant fields
interface User {
  _id: string;
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'OWNER' | 'STAFF' | 'CUSTOMER';
  shopId: Shop;
  permissions?: Permissions;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authLoading: boolean; // Add separate loading state for auth checks
  error: string | null;
  
  // Actions
  login: (email: string, password: string, shopSlug: string) => Promise<void>;
  registerOwner: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  clearAuth: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      authLoading: false,
      error: null,

      login: async (email, password, shopSlug) => {
        try {
          set({ isLoading: true, error: null });
          const response = await authAPI.login({ email, password, shopSlug });
          
          // Store tokens in localStorage
          if (response.data.accessToken) {
            localStorage.setItem('accessToken', response.data.accessToken);
            localStorage.setItem('refreshToken', response.data.refreshToken);
          }
          
          set({
            user: response.data.user,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error: any) {
          set({
            error: error.message || 'Login failed',
            isLoading: false,
          });
          throw error;
        }
      },

      registerOwner: async (data) => {
        try {
          set({ isLoading: true, error: null });
          const response = await authAPI.registerOwner(data);
          
          // Store tokens in localStorage
          if (response.data.accessToken) {
            localStorage.setItem('accessToken', response.data.accessToken);
            localStorage.setItem('refreshToken', response.data.refreshToken);
          }
          
          set({
            user: response.data.user,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error: any) {
          set({
            error: error.message || 'Shop registration failed',
            isLoading: false,
          });
          throw error;
        }
      },

      logout: async () => {
        try {
          await authAPI.logout();
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          // Clear tokens from localStorage
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          
          set({
            user: null,
            isAuthenticated: false,
            error: null,
          });
        }
      },

      loadUser: async () => {
        try {
          set({ authLoading: true });
          const response = await authAPI.getMe();
          
          set({
            user: response.data.user,
            isAuthenticated: true,
            authLoading: false,
          });
        } catch (error: any) {
          // Clear auth state if user fetch fails (session expired)
          set({
            user: null,
            isAuthenticated: false,
            authLoading: false,
          });
        }
      },

      clearAuth: () => {
        // Clear tokens from localStorage
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        
        set({
          user: null,
          isAuthenticated: false,
          error: null,
          isLoading: false,
        });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
