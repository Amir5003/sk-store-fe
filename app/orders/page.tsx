'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { orderAPI } from '@/services/apiService';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

export default function OrdersPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    fetchOrders();
  }, [isAuthenticated, filter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = filter ? { status: filter } : {};
      const response = await orderAPI.getMyOrders(params);
      setOrders(response.data.orders);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      PLACED: 'bg-blue-100 text-blue-800',
      CONFIRMED: 'bg-green-100 text-green-800',
      PACKED: 'bg-purple-100 text-purple-800',
      SHIPPED: 'bg-indigo-100 text-indigo-800',
      DELIVERED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-300 rounded w-48 mb-8"></div>
            {[1, 2, 3].map(i => (
              <div key={i} className="card h-32 bg-gray-200"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">My Orders</h1>
          
          {/* Filter */}
          <select
            className="input-field w-48"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">All Orders</option>
            <option value="PLACED">Placed</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PACKED">Packed</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {orders.length === 0 ? (
          <div className="card text-center py-12">
            <svg
              className="w-24 h-24 mx-auto text-gray-400 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            <h2 className="text-2xl font-semibold mb-4">No orders found</h2>
            <p className="text-gray-600 mb-6">
              {filter ? 'No orders match this filter' : "You haven't placed any orders yet"}
            </p>
            <Link href="/products" className="btn-primary inline-block">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order: any) => (
              <div key={order._id} className="card hover:shadow-lg transition-shadow">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  {/* Order Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="font-bold text-lg">Order #{order.orderNumber}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                      <div>
                        <p className="font-medium text-gray-900">Order Date</p>
                        <p>{format(new Date(order.createdAt), 'MMM dd, yyyy')}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Total Amount</p>
                        <p className="text-lg font-bold text-primary-600">₹{order.totalAmount}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Items</p>
                        <p>{order.totalItems} dozen{order.totalItems !== 1 ? 's' : ''}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Payment</p>
                        <p>{order.paymentMethod} - {order.paymentStatus}</p>
                      </div>
                    </div>

                    {/* Items Preview */}
                    <div className="mt-4">
                      <p className="text-sm text-gray-600 mb-2">Items:</p>
                      <div className="flex flex-wrap gap-2">
                        {order.items.slice(0, 3).map((item: any, idx: number) => (
                          <span key={idx} className="text-sm bg-gray-100 px-2 py-1 rounded">
                            {item.name} ({item.quantity} dozen{item.quantity !== 1 ? 's' : ''})
                          </span>
                        ))}
                        {order.items.length > 3 && (
                          <span className="text-sm text-gray-500">
                            +{order.items.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 md:w-48">
                    <Link
                      href={`/orders/${order._id}`}
                      className="btn-primary text-center text-sm py-2"
                    >
                      View Details
                    </Link>
                    
                    {order.orderStatus === 'DELIVERED' && (
                      <button
                        onClick={async () => {
                          try {
                            const blob = await orderAPI.downloadInvoice(order._id);
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `invoice-${order.orderNumber}.pdf`;
                            a.click();
                            toast.success('Invoice downloaded');
                          } catch (error: any) {
                            toast.error(error.message || 'Failed to download invoice');
                          }
                        }}
                        className="btn-secondary text-center text-sm py-2"
                      >
                        Download Invoice
                      </button>
                    )}

                    {['PLACED', 'CONFIRMED'].includes(order.orderStatus) && (
                      <button
                        onClick={async () => {
                          if (confirm('Are you sure you want to cancel this order?')) {
                            try {
                              await orderAPI.cancel(order._id, { reason: 'Customer request' });
                              toast.success('Order cancelled');
                              fetchOrders();
                            } catch (error: any) {
                              toast.error(error.message || 'Failed to cancel order');
                            }
                          }
                        }}
                        className="text-red-600 hover:text-red-700 text-sm py-2 font-medium"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
