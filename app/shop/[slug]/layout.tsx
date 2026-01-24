'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import api from '@/services/api';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';

interface Shop {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  contact?: {
    phone?: string;
    email?: string;
    whatsapp?: string;
  };
  address?: {
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
  };
}

interface ShopContextType {
  shop: Shop | null;
  isLoading: boolean;
  error: string | null;
}

const ShopContext = createContext<ShopContextType>({
  shop: null,
  isLoading: true,
  error: null,
});

export const useShop = () => useContext(ShopContext);

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const pathname = usePathname();
  const shopSlug = params.slug as string;
  const [shop, setShop] = useState<Shop | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { getItemCount, fetchCart } = useCartStore();
  const { isAuthenticated, loadUser } = useAuthStore();
  const cartCount = getItemCount();
  const [error, setError] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load user on mount if token exists
  useEffect(() => {
    const hasToken = typeof window !== 'undefined' && localStorage.getItem('accessToken');
    if (hasToken && !isAuthenticated) {
      loadUser();
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const fetchShop = async () => {
      try {
        setIsLoading(true);
        console.log('Fetching shop with slug:', shopSlug);
        const response = await api.get(`/shops/slug/${shopSlug}`);
        console.log('Shop API response:', response.data);
        const shopData = response.data.shop || response.data.data?.shop;
        console.log('Setting shop data:', shopData);
        setShop(shopData);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching shop:', err);
        console.error('Error response:', err.response?.data);
        setError(err.response?.data?.message || 'Shop not found');
      } finally {
        setIsLoading(false);
      }
    };

    if (shopSlug) {
      fetchShop();
    }
  }, [shopSlug]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-white">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600 mx-auto"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl">🏪</span>
            </div>
          </div>
          <p className="mt-6 text-gray-600 font-medium">Loading shop...</p>
        </div>
      </div>
    );
  }

  if (!isLoading && (error || !shop)) {
    console.log('Showing error page. Error:', error, 'Shop:', shop);
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-white p-4">
        <div className="text-center max-w-md">
          <div className="text-8xl mb-6">😕</div>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Shop Not Found</h1>
          <p className="text-gray-600 mb-8 text-lg">{error || 'The shop you are looking for does not exist.'}</p>
          <Link href="/" className="inline-block bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors">
            ← Go to Homepage
          </Link>
        </div>
      </div>
    );
  }

  const isActive = (path: string) => {
    if (path === `/shop/${shopSlug}`) {
      return pathname === path;
    }
    return pathname?.startsWith(path);
  };

  // TypeScript guard: shop is guaranteed non-null after the error checks above
  if (!shop) return null;

  return (
    <ShopContext.Provider value={{ shop, isLoading, error }}>
      <div className="min-h-screen bg-gray-50">
        {/* Top Bar - Hidden for customers */}
        {/* <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-10 text-sm">
              <div className="flex items-center gap-4">
                {shop.contact?.phone && (
                  <a href={`tel:${shop.contact.phone}`} className="flex items-center gap-1.5 hover:text-primary-100 transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span className="hidden sm:inline font-medium">{shop.contact.phone}</span>
                  </a>
                )}
                {shop.contact?.whatsapp && (
                  <a 
                    href={`https://wa.me/${shop.contact.whatsapp.replace(/\D/g, '')}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-green-200 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                    </svg>
                    <span className="hidden sm:inline font-medium">WhatsApp</span>
                  </a>
                )}
                {shop.contact?.email && (
                  <a href={`mailto:${shop.contact.email}`} className="hidden md:flex items-center gap-1.5 hover:text-primary-100 transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    {shop.contact.email}
                  </a>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-xs text-primary-100">Welcome to {shop.name}! 🎉</span>
                <Link href="/" className="hover:text-primary-100 transition-colors text-xs font-medium flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Exit
                </Link>
              </div>
            </div>
          </div>
        </div> */}

        {/* Main Header */}
        <header className="bg-white shadow-lg sticky top-0 z-40 border-b-4 border-primary-500">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-24">
              {/* Shop Name - More Space */}
              <Link href={`/shop/${shopSlug}`} className="flex items-center gap-3 group flex-1 max-w-md">
                <div className="hidden sm:flex w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl items-center justify-center text-white text-xl font-bold shadow-lg group-hover:scale-110 transition-transform">
                  {shop.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent group-hover:from-primary-700 group-hover:to-primary-900 transition-all">
                    {shop.name}
                  </h1>
                  {shop?.description && (
                    <p className="text-xs sm:text-sm text-gray-600 hidden md:block truncate">{shop.description}</p>
                  )}
                </div>
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center gap-2">
                <Link
                  href={`/shop/${shopSlug}`}
                  className={`group px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 ${
                    isActive(`/shop/${shopSlug}`)
                      ? 'bg-primary-100 text-primary-700 shadow-md'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  <span>Products</span>
                </Link>
                <Link
                  href={`/shop/${shopSlug}/cart`}
                  className={`group px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 relative flex items-center gap-2 ${
                    isActive(`/shop/${shopSlug}/cart`)
                      ? 'bg-primary-100 text-primary-700 shadow-md'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span>Cart</span>
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold shadow-lg animate-pulse">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <Link
                  href={`/shop/${shopSlug}/orders`}
                  className={`group px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 ${
                    isActive(`/shop/${shopSlug}/orders`)
                      ? 'bg-primary-100 text-primary-700 shadow-md'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                  <span>Orders</span>
                </Link>
              </nav>

              {/* Right Side Icons */}
              <div className="flex items-center gap-2">
                {/* Desktop Account Button */}
                <div className="hidden md:block">
                  {isAuthenticated ? (
                    <Link
                      href={`/shop/${shopSlug}/account`}
                      className={`px-5 py-2.5 rounded-xl font-semibold transition-all flex items-center gap-2 ${
                        pathname === `/shop/${shopSlug}/account`
                          ? 'bg-blue-600 text-white shadow-lg'
                          : 'bg-primary-600 text-white hover:bg-primary-700 shadow-md'
                      }`}
                    >
                      <div className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <span className="text-sm">Account</span>
                    </Link>
                  ) : (
                    <Link
                      href={`/shop/${shopSlug}/account`}
                      className="px-5 py-2.5 rounded-xl font-semibold transition-all bg-green-500 text-white hover:bg-green-600 shadow-md flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                      </svg>
                      <span className="text-sm">Login</span>
                    </Link>
                  )}
                </div>

                {/* Mobile Icons - Cart, Menu & Profile */}
                <div className="md:hidden flex items-center gap-2">
                  {/* Cart Icon - Always Visible */}
                  <Link
                    href={`/shop/${shopSlug}/cart`}
                    className="relative p-3 rounded-xl bg-green-50 hover:bg-green-100 transition-colors"
                  >
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-pulse">
                        {cartCount}
                      </span>
                    )}
                  </Link>

                  {/* Menu Icon for Products & Orders */}
                  <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {mobileMenuOpen ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                      )}
                    </svg>
                  </button>

                  {/* Profile Icon - Shows Login Status */}
                  <Link
                    href={`/shop/${shopSlug}/account`}
                    className={`relative p-3 rounded-xl transition-all ${
                      pathname === `/shop/${shopSlug}/account`
                        ? 'bg-blue-600 scale-110'
                        : isAuthenticated
                        ? 'bg-primary-600'
                        : 'bg-green-500'
                    }`}
                  >
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {isAuthenticated ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                      )}
                    </svg>
                    {!isAuthenticated && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full border-2 border-white"></span>
                    )}
                  </Link>
                </div>
              </div>
            </div>

            {/* Mobile Menu - Products & Orders only (Cart is always visible) */}
            {mobileMenuOpen && (
              <div className="md:hidden py-4 border-t-2 border-gray-200 bg-white">
                <nav className="flex flex-col gap-2 px-2">
                  {/* Products */}
                  <Link
                    href={`/shop/${shopSlug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-4 px-4 py-4 rounded-xl font-semibold transition-all ${
                      isActive(`/shop/${shopSlug}`)
                        ? 'bg-primary-100 text-primary-700 shadow-md border-2 border-primary-200'
                        : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200 border-2 border-transparent'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      isActive(`/shop/${shopSlug}`)
                        ? 'bg-primary-200'
                        : 'bg-primary-100'
                    }`}>
                      <svg className={`w-6 h-6 text-primary-600`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                    </div>
                    <span className="text-base">Browse Products</span>
                  </Link>

                  {/* Orders */}
                  <Link
                    href={`/shop/${shopSlug}/orders`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-4 px-4 py-4 rounded-xl font-semibold transition-all ${
                      pathname?.startsWith(`/shop/${shopSlug}/orders`)
                        ? 'bg-primary-100 text-primary-700 shadow-md border-2 border-primary-200'
                        : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200 border-2 border-transparent'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      pathname?.startsWith(`/shop/${shopSlug}/orders`)
                        ? 'bg-indigo-200'
                        : 'bg-indigo-100'
                    }`}>
                      <svg className={`w-6 h-6 text-indigo-600`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                      </svg>
                    </div>
                    <span className="text-base">My Orders</span>
                  </Link>
                </nav>
              </div>
            )}
          </div>
        </header>

        {/* Content */}
        <div className="container mx-auto px-4 py-8">
          {children}
        </div>

        {/* Footer */}
        <footer className="bg-gradient-to-br from-gray-900 to-gray-800 text-white mt-16">
          <div className="container mx-auto px-4 py-12">
            <div className="grid md:grid-cols-3 gap-8 mb-8">
              {/* Shop Info */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-lg">
                    {shop.name.charAt(0).toUpperCase()}
                  </div>
                  <h3 className="text-2xl font-bold text-white">{shop.name}</h3>
                </div>
                {shop.description && (
                  <p className="text-gray-300 text-sm leading-relaxed mb-4">{shop.description}</p>
                )}
                <div className="flex gap-3">
                  {shop.contact?.whatsapp && (
                    <a
                      href={`https://wa.me/${shop.contact.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 bg-green-600 hover:bg-green-700 rounded-lg flex items-center justify-center transition-colors"
                      title="WhatsApp"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                      </svg>
                    </a>
                  )}
                  {shop.contact?.email && (
                    <a
                      href={`mailto:${shop.contact.email}`}
                      className="w-10 h-10 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center justify-center transition-colors"
                      title="Email"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </a>
                  )}
                  {shop.contact?.phone && (
                    <a
                      href={`tel:${shop.contact.phone}`}
                      className="w-10 h-10 bg-purple-600 hover:bg-purple-700 rounded-lg flex items-center justify-center transition-colors"
                      title="Phone"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>

              {/* Quick Links */}
              <div>
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <span className="text-primary-400">🔗</span>
                  Quick Links
                </h3>
                <ul className="space-y-3">
                  <li>
                    <Link 
                      href={`/shop/${shopSlug}`} 
                      className="text-gray-300 hover:text-primary-400 transition-colors flex items-center gap-2 group"
                    >
                      <span className="w-1.5 h-1.5 bg-primary-400 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                      Browse Products
                    </Link>
                  </li>
                  <li>
                    <Link 
                      href={`/shop/${shopSlug}/cart`} 
                      className="text-gray-300 hover:text-primary-400 transition-colors flex items-center gap-2 group"
                    >
                      <span className="w-1.5 h-1.5 bg-primary-400 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                      Shopping Cart
                    </Link>
                  </li>
                  <li>
                    <Link 
                      href={`/shop/${shopSlug}/orders`} 
                      className="text-gray-300 hover:text-primary-400 transition-colors flex items-center gap-2 group"
                    >
                      <span className="w-1.5 h-1.5 bg-primary-400 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                      Track Order
                    </Link>
                  </li>
                  <li>
                    <Link 
                      href={`/shop/${shopSlug}/account`} 
                      className="text-gray-300 hover:text-primary-400 transition-colors flex items-center gap-2 group"
                    >
                      <span className="w-1.5 h-1.5 bg-primary-400 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                      My Account
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Contact Us */}
              <div>
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <span className="text-primary-400">📞</span>
                  Contact Us
                </h3>
                <div className="space-y-3">
                  {shop.contact?.phone && (
                    <a 
                      href={`tel:${shop.contact.phone}`}
                      className="flex items-start gap-3 text-gray-300 hover:text-primary-400 transition-colors group"
                    >
                      <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-primary-600/20 transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Phone</p>
                        <p className="font-medium">{shop.contact.phone}</p>
                      </div>
                    </a>
                  )}
                  
                  {shop.contact?.email && (
                    <a 
                      href={`mailto:${shop.contact.email}`}
                      className="flex items-start gap-3 text-gray-300 hover:text-primary-400 transition-colors group"
                    >
                      <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-primary-600/20 transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Email</p>
                        <p className="font-medium break-all">{shop.contact.email}</p>
                      </div>
                    </a>
                  )}

                  {shop.contact?.whatsapp && (
                    <a 
                      href={`https://wa.me/${shop.contact.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-3 text-gray-300 hover:text-green-400 transition-colors group"
                    >
                      <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-green-600/20 transition-colors">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">WhatsApp</p>
                        <p className="font-medium">{shop.contact.whatsapp}</p>
                      </div>
                    </a>
                  )}

                  {shop.address && (shop.address.addressLine1 || shop.address.city) && (
                    <div className="flex items-start gap-3 text-gray-300">
                      <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Address</p>
                        <div className="font-medium text-sm leading-relaxed">
                          {shop.address.addressLine1 && <p>{shop.address.addressLine1}</p>}
                          {shop.address.addressLine2 && <p>{shop.address.addressLine2}</p>}
                          {shop.address.city && (
                            <p>
                              {shop.address.city}
                              {shop.address.state && `, ${shop.address.state}`}
                              {shop.address.pincode && ` - ${shop.address.pincode}`}
                            </p>
                          )}
                          {shop.address.country && <p>{shop.address.country}</p>}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Bar */}
            <div className="pt-8 mt-8 border-t border-gray-700">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <p className="text-gray-400 text-sm">
                  © {new Date().getFullYear()} {shop?.name}. All rights reserved.
                </p>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-400">Powered by</span>
                  <Link href="/" className="text-primary-400 hover:text-primary-300 font-semibold transition-colors">
                    SKStore Platform
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </ShopContext.Provider>
  );
}
