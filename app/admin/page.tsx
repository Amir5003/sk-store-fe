'use client';

import { useEffect, useState } from 'react';
import { adminAPI, orderAPI, productAPI, userAPI } from '@/services/apiService';
import { useAuthStore } from '@/stores/authStore';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Stats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  recentOrders: any[];
  lowStockProducts: any[];
}

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Permission check
  const isOwner = user?.role === 'OWNER';
  const canViewReports = isOwner || user?.permissions?.canViewReports;
  const canManageProducts = isOwner || user?.permissions?.canManageProducts;
  const canManageOrders = isOwner || user?.permissions?.canManageOrders;

  useEffect(() => {
    // Wait for user to load
    if (!user) return;
    
    if (!isOwner && !canViewReports) {
      // Staff without view reports permission should not see dashboard
      router.push('/admin/products'); // Redirect to first available page
      return;
    }
    fetchStats();
  }, [user, canViewReports, isOwner, router]);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const response = await adminAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Revenue',
      value: `₹${stats?.totalRevenue?.toLocaleString() || 0}`,
      icon: '💰',
      color: 'from-green-500 to-green-600',
    },
    {
      title: 'Total Orders',
      value: stats?.totalOrders || 0,
      icon: '📦',
      color: 'from-blue-500 to-blue-600',
    },
    {
      title: 'Total Products',
      value: stats?.totalProducts || 0,
      icon: '🛍️',
      color: 'from-purple-500 to-purple-600',
    },
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: '👥',
      color: 'from-pink-500 to-pink-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="mt-2 text-gray-600">Welcome to your admin dashboard</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div key={stat.title} className="card hover-lift">
            <div className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${stat.color} text-white text-2xl mb-4`}>
              {stat.icon}
            </div>
            <h3 className="text-gray-600 text-sm font-medium">{stat.title}</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Recent Orders</h2>
            <Link href="/admin/orders" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View All →
            </Link>
          </div>
          {stats?.recentOrders && stats.recentOrders.length > 0 ? (
            <div className="space-y-4">
              {stats.recentOrders.slice(0, 5).map((order: any) => (
                <div key={order._id} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">#{order.orderNumber}</p>
                    <p className="text-sm text-gray-600">{order.user?.name || 'N/A'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">₹{order.totalAmount?.toLocaleString()}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      order.orderStatus === 'DELIVERED' ? 'bg-green-100 text-green-700' :
                      order.orderStatus === 'CONFIRMED' ? 'bg-blue-100 text-blue-700' :
                      order.orderStatus === 'PLACED' ? 'bg-yellow-100 text-yellow-700' :
                      order.orderStatus === 'SHIPPED' ? 'bg-purple-100 text-purple-700' :
                      order.orderStatus === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {order.orderStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No recent orders</p>
          )}
        </div>

        {/* Low Stock Products */}
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Low Stock Alert</h2>
            <Link href="/admin/products" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              Manage →
            </Link>
          </div>
          {stats?.lowStockProducts && stats.lowStockProducts.length > 0 ? (
            <div className="space-y-4">
              {stats.lowStockProducts.slice(0, 5).map((product: any) => (
                <div key={product._id} className="flex justify-between items-center p-4 bg-red-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-600">{product.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-red-600">{product.stock} left</p>
                    {canManageProducts && (
                      <Link 
                        href={`/admin/products?edit=${product._id}`}
                        className="text-xs text-primary-600 hover:text-primary-700"
                      >
                        Update Stock
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">All products are well stocked</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {canManageProducts && (
            <>
              <Link href="/admin/products?action=add" className="btn-primary text-center">
                ➕ Add Product
              </Link>
              <Link href="/admin/products?filter=lowstock" className="btn-secondary text-center">
                ⚠️ Low Stock
              </Link>
            </>
          )}
          {canManageOrders && (
            <Link href="/admin/orders?status=pending" className="btn-secondary text-center">
              📋 Pending Orders
            </Link>
          )}
          {isOwner && (
            <Link href="/admin/staff" className="btn-secondary text-center">
              👥 Manage Staff
            </Link>
          )}
        </div>
        {!canManageProducts && !canManageOrders && !isOwner && (
          <p className="text-gray-500 text-center py-4">No quick actions available</p>
        )}
      </div>
    </div>
  );
}
