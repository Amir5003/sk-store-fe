'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';

export default function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout, loadUser } = useAuthStore();
  const { getItemCount, fetchCart } = useCartStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Only load user if we have a token (user was previously logged in)
    const hasToken = typeof window !== 'undefined' && localStorage.getItem('accessToken');
    if (hasToken) {
      loadUser();
    }
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated]);

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    window.location.href = '/';
  };

  const cartCount = getItemCount();

  // Multi-tenant: Check permissions
  const isOwner = user?.role === 'OWNER';
  const isStaff = user?.role === 'STAFF';
  const canManageProducts = isOwner || user?.permissions?.canManageProducts;
  const canManageOrders = isOwner || user?.permissions?.canManageOrders;
  const canManageCustomers = isOwner || user?.permissions?.canManageCustomers;
  const canViewReports = isOwner || user?.permissions?.canViewReports;
  const shopName = user?.shopId?.name || 'Shop';
  const isShopActive = user?.shopId?.isActive !== false;

  // Build admin nav items based on permissions
  const adminNavItems = [];
  if (canViewReports) {
    adminNavItems.push({ name: 'Dashboard', href: '/admin', icon: '📊', permission: true });
    adminNavItems.push({ name: 'Reports', href: '/admin/reports', icon: '📈', permission: true });
  }
  if (canManageProducts) {
    adminNavItems.push({ name: 'Products', href: '/admin/products', icon: '📦', permission: true });
  }
  if (canManageOrders) {
    adminNavItems.push({ name: 'Orders', href: '/admin/orders', icon: '📋', permission: true });
  }
  if (canManageCustomers) {
    adminNavItems.push({ name: 'Customers', href: '/admin/customers', icon: '👤', permission: true });
  }
  if (isOwner) {
    adminNavItems.push({ name: 'Staff', href: '/admin/staff', icon: '👥', permission: true });
    adminNavItems.push({ name: 'Settings', href: '/admin/shop-settings', icon: '⚙️', permission: true });
  }

  const NavLink = ({ href, children, onClick }: { href: string; children: React.ReactNode; onClick?: () => void }) => (
    <Link
      href={href}
      onClick={onClick}
      className={`relative px-3 py-2 text-sm font-medium transition-all duration-300 hover:text-primary-600 group ${
        pathname === href || (href !== '/' && pathname.startsWith(href))
          ? 'text-primary-600' 
          : 'text-gray-700'
      }`}
    >
      {children}
      <span className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-primary-500 to-primary-700 transition-all duration-300 ${
        pathname === href || (href !== '/' && pathname.startsWith(href)) 
          ? 'w-full' 
          : 'w-0 group-hover:w-full'
      }`}></span>
    </Link>
  );

  return (
    <nav className="bg-white/95 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b border-gray-100">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 lg:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 lg:gap-3 group" onClick={() => setMobileMenuOpen(false)}>
            <span className="text-3xl lg:text-4xl transition-transform duration-300 group-hover:rotate-12">👔</span>
            <span className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800 bg-clip-text text-transparent">
              SKStore
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            <NavLink href="/">Home</NavLink>
            <NavLink href="/products">Products</NavLink>
            
            {isAuthenticated && (
              <>
                <NavLink href="/orders">My Orders</NavLink>
                {(isOwner || isStaff) && adminNavItems.length > 0 && (
                  <NavLink href="/admin">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {isOwner ? 'Admin' : 'Panel'}
                    </span>
                  </NavLink>
                )}
              </>
            )}
          </div>

          {/* Right Section - Desktop */}
          <div className="hidden lg:flex items-center space-x-3">
            {/* Shop Suspension Warning */}
            {isAuthenticated && !isShopActive && (
              <div className="px-3 py-1.5 bg-red-100 text-red-700 text-xs font-medium rounded-lg border border-red-200">
                ⚠️ Shop Suspended
              </div>
            )}

            {/* Shop Name Badge */}
            {isAuthenticated && (isOwner || isStaff) && (
              <div className="px-3 py-1.5 bg-primary-50 text-primary-700 text-xs font-medium rounded-lg border border-primary-200">
                🏪 {shopName}
              </div>
            )}

            {isAuthenticated && (
              <Link href="/cart" className="relative p-2 hover:bg-gray-50 rounded-full transition-all duration-300 hover:scale-110">
                <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1 shadow-lg">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {isAuthenticated ? (
              <>
                <Link href="/dashboard" className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:text-primary-600 hover:bg-gray-50 rounded-lg transition-all duration-300">
                  <span className="text-lg">👤</span>
                  <span className="font-medium max-w-[100px] truncate">{user?.name}</span>
                  {isOwner && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">Owner</span>}
                  {isStaff && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">Staff</span>}
                </Link>
                <button onClick={handleLogout} className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors duration-300">
                  Login
                </Link>
                <Link href="/auth/register-owner" className="px-5 py-2 text-sm font-medium text-white bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg">
                  Create Shop
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button & Cart */}
          <div className="flex lg:hidden items-center gap-3">
            {isAuthenticated && (
              <Link href="/cart" className="relative p-2" onClick={() => setMobileMenuOpen(false)}>
                <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}
            
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-700 hover:text-primary-600 hover:bg-gray-50 rounded-lg transition-colors duration-300"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-100 py-4 space-y-2 animate-fade-in">
            {/* Shop Info */}
            {isAuthenticated && (isOwner || isStaff) && (
              <div className="px-4 mb-3">
                <div className="flex items-center justify-between p-3 bg-primary-50 rounded-lg border border-primary-200">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🏪</span>
                    <span className="text-sm font-semibold text-primary-700">{shopName}</span>
                  </div>
                  {isOwner && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">Owner</span>}
                  {isStaff && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Staff</span>}
                </div>
                {!isShopActive && (
                  <div className="mt-2 p-2 bg-red-50 text-red-700 text-xs rounded border border-red-200">
                    ⚠️ Your shop is currently suspended
                  </div>
                )}
              </div>
            )}

            <Link href="/" onClick={() => setMobileMenuOpen(false)} className={`block px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${pathname === '/' ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-50'}`}>
              Home
            </Link>
            <Link href="/products" onClick={() => setMobileMenuOpen(false)} className={`block px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${pathname === '/products' ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-50'}`}>
              Products
            </Link>
            
            {isAuthenticated ? (
              <>
                <Link href="/orders" onClick={() => setMobileMenuOpen(false)} className={`block px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${pathname === '/orders' ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-50'}`}>
                  My Orders
                </Link>
                <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className={`block px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${pathname === '/dashboard' ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-50'}`}>
                  👤 {user?.name}
                </Link>
                
                {(isOwner || isStaff) && adminNavItems.length > 0 && (
                  <div className="pt-2 border-t border-gray-200 mt-2">
                    <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {isOwner ? 'Admin Panel' : 'Management Panel'}
                    </div>
                    <div className="space-y-1 mt-2">
                      {adminNavItems.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                            pathname === item.href || pathname.startsWith(item.href + '/')
                              ? 'bg-primary-50 text-primary-700'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          }`}
                        >
                          <span className="text-lg">{item.icon}</span>
                          <span>{item.name}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                
                <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-2">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                  Login
                </Link>
                <Link href="/auth/register-owner" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg transition-all hover:shadow-md text-center">
                  Create Shop
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
