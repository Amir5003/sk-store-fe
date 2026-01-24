'use client';

import { useEffect, useState } from 'react';
import { useShop } from '../layout';
import { useAuthStore } from '@/stores/authStore';
import { orderAPI } from '@/services/apiService';
import { toast } from 'react-toastify';
import Link from 'next/link';
import Image from 'next/image';

export default function ShopOrders() {
  const { shop } = useShop();
  const { isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const response = await orderAPI.getMyOrders();
      setOrders(response.data.orders || []);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load orders');
      console.error('Orders fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      PLACED: 'bg-blue-100 text-blue-700',
      CONFIRMED: 'bg-purple-100 text-purple-700',
      PROCESSING: 'bg-yellow-100 text-yellow-700',
      SHIPPED: 'bg-indigo-100 text-indigo-700',
      DELIVERED: 'bg-green-100 text-green-700',
      CANCELLED: 'bg-red-100 text-red-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getStatusIcon = (status: string) => {
    const icons: any = {
      PLACED: '📝',
      CONFIRMED: '✅',
      PROCESSING: '⚙️',
      SHIPPED: '🚚',
      DELIVERED: '🎉',
      CANCELLED: '❌'
    };
    return icons[status] || '📦';
  };

  if (!shop) return null;

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading orders...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-8">My Orders</h1>
        
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100">
          <div className="text-8xl mb-6">🔒</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-3">Login Required</h2>
          <p className="text-gray-600 mb-8 text-lg">Please login to view your orders</p>
          <Link 
            href={`/shop/${shop.slug}/account`}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white px-8 py-4 rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg"
          >
            Login / Register
          </Link>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-8">My Orders</h1>
        
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100">
          <div className="text-8xl mb-6">📦</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-3">No Orders Yet</h2>
          <p className="text-gray-600 mb-8 text-lg">Start shopping and place your first order!</p>
          <Link 
            href={`/shop/${shop.slug}`}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white px-8 py-4 rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-800">My Orders ({orders.length})</h1>
        <Link
          href={`/shop/${shop.slug}`}
          className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Continue Shopping
        </Link>
      </div>

      <div className="space-y-6">
        {orders.map((order) => (
          <Link
            key={order._id}
            href={`/shop/${shop.slug}/orders/${order._id}`}
            className="block bg-white rounded-xl shadow-md border border-gray-100 hover:shadow-xl transition-all overflow-hidden group"
          >
            <div className="p-6">
              {/* Order Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-gray-100">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-1">
                    Order #{order.orderNumber}
                  </h3>
                  <p className="text-gray-500 text-sm">
                    Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-4 py-2 rounded-full font-semibold text-sm ${getStatusColor(order.orderStatus)} flex items-center gap-2`}>
                    <span className="text-lg">{getStatusIcon(order.orderStatus)}</span>
                    {order.orderStatus}
                  </span>
                  <svg className="w-6 h-6 text-primary-600 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>

              {/* Order Items Preview */}
              <div className="flex flex-wrap gap-4 mb-4">
                {order.items.slice(0, 3).map((item: any, index: number) => (
                  <div key={index} className="flex items-center gap-3 bg-gray-50 rounded-lg p-3">
                    <div className="relative w-12 h-12 bg-white rounded-md overflow-hidden flex-shrink-0">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xl">
                          📦
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 text-sm line-clamp-1">{item.name}</p>
                      <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))}
                {order.items.length > 3 && (
                  <div className="flex items-center justify-center bg-gray-100 rounded-lg px-4 py-2">
                    <span className="text-gray-600 font-medium text-sm">
                      +{order.items.length - 3} more
                    </span>
                  </div>
                )}
              </div>

              {/* Order Footer */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Total Items</p>
                    <p className="font-bold text-gray-800">{order.totalItems}</p>
                  </div>
                  <div className="h-8 w-px bg-gray-200"></div>
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Payment</p>
                    <p className="font-semibold text-gray-800">COD</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-gray-500 text-xs mb-1">Total Amount</p>
                  <p className="text-2xl font-bold text-primary-600">₹{order.totalAmount.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
