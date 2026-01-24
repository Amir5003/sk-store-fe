'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/auth/login');
      } else if (user && user.role !== 'OWNER' && user.role !== 'STAFF') {
        router.push('/');
      }
    }
  }, [isAuthenticated, isLoading, user, router]);

  if (isLoading || !isAuthenticated || (user && user.role !== 'OWNER' && user.role !== 'STAFF')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Permission-based navigation
  const isOwner = user?.role === 'OWNER';
  const canManageProducts = isOwner || user?.permissions?.canManageProducts;
  const canManageOrders = isOwner || user?.permissions?.canManageOrders;
  const canManageCustomers = isOwner || user?.permissions?.canManageCustomers;
  const canViewReports = isOwner || user?.permissions?.canViewReports;

  const navItems = [];
  if (canViewReports) {
    navItems.push({ name: 'Dashboard', href: '/admin', icon: '📊' });
  }
  if (canManageProducts) {
    navItems.push({ name: 'Products', href: '/admin/products', icon: '📦' });
  }
  if (canManageOrders) {
    navItems.push({ name: 'Orders', href: '/admin/orders', icon: '📋' });
  }
  if (canManageCustomers) {
    navItems.push({ name: 'Customers', href: '/admin/customers', icon: '👤' });
  }
  if (isOwner) {
    navItems.push({ name: 'Staff', href: '/admin/staff', icon: '👥' });
    navItems.push({ name: 'Settings', href: '/admin/shop-settings', icon: '⚙️' });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Sub-Navigation - Desktop Only */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="hidden md:flex items-center space-x-1 py-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                  pathname === item.href
                    ? 'bg-primary-100 text-primary-700 shadow-sm'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Admin Content */}
      <main className="container mx-auto px-4 py-6 md:py-8">
        {children}
      </main>
    </div>
  );
}
