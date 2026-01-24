'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { orderAPI } from '@/services/apiService';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    fetchOrder();
  }, [params.id, isAuthenticated]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getById(params.id as string);
      setOrder(response.data.order);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch order');
      router.push('/orders');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-64 mb-8"></div>
            <div className="card h-96 bg-gray-200"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) return null;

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

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <button
          onClick={() => router.back()}
          className="mb-6 text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2"
        >
          ← Back to Orders
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Header */}
            <div className="card">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-2xl font-bold mb-2">Order #{order.orderNumber}</h1>
                  <p className="text-gray-600">
                    Placed on {format(new Date(order.createdAt), 'MMMM dd, yyyy')}
                  </p>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(order.orderStatus)}`}>
                  {order.orderStatus}
                </span>
              </div>

              {/* Order Status Timeline */}
              <div className="mt-6">
                <h3 className="font-semibold mb-4">Order Status</h3>
                <div className="space-y-3">
                  {order.statusHistory?.map((history: any, idx: number) => (
                    <div key={idx} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-primary-600"></div>
                        {idx < order.statusHistory.length - 1 && (
                          <div className="w-0.5 h-full bg-gray-300 my-1"></div>
                        )}
                      </div>
                      <div className="pb-4">
                        <p className="font-medium">{history.status}</p>
                        <p className="text-sm text-gray-600">
                          {format(new Date(history.timestamp), 'MMM dd, yyyy hh:mm a')}
                        </p>
                        {history.note && (
                          <p className="text-sm text-gray-500 mt-1">{history.note}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="card">
              <h2 className="text-xl font-bold mb-4">Order Items</h2>
              <div className="space-y-4">
                {order.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex gap-4 border-b last:border-0 pb-4 last:pb-0">
                    <div className="relative w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                          No Image
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Quantity: {item.quantity} dozen{item.quantity !== 1 ? 's' : ''} ({item.quantity * 12} pieces)
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="font-bold text-primary-600">₹{item.finalPrice}/dozen</span>
                        <span className="text-sm text-gray-500">(₹{(item.finalPrice / 12).toFixed(2)}/piece)</span>
                        {item.discount > 0 && (
                          <span className="text-gray-400 line-through text-sm">₹{item.price}/dozen</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">₹{item.subtotal}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="card">
              <h2 className="text-xl font-bold mb-4">Shipping Address</h2>
              <div className="text-gray-700">
                <p className="font-semibold">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.phone}</p>
                <p className="mt-2">
                  {order.shippingAddress.addressLine1}
                  {order.shippingAddress.addressLine2 && `, ${order.shippingAddress.addressLine2}`}
                </p>
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                </p>
                <p>{order.shippingAddress.country}</p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <h2 className="text-xl font-bold mb-4">Order Summary</h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{order.subtotal}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-₹{order.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>₹{order.shippingCharges}</span>
                </div>
                {order.tax > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>Tax</span>
                    <span>₹{order.tax}</span>
                  </div>
                )}
                <div className="border-t pt-3 flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span>₹{order.totalAmount}</span>
                </div>
              </div>

              <div className="space-y-3 p-4 bg-gray-50 rounded-lg mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Payment Method</span>
                  <span className="font-medium">{order.paymentMethod}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Payment Status</span>
                  <span className={`font-medium ${order.paymentStatus === 'COMPLETED' ? 'text-green-600' : 'text-orange-600'}`}>
                    {order.paymentStatus}
                  </span>
                </div>
              </div>

              {order.orderStatus === 'DELIVERED' && order.invoiceUrl && (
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
                  className="btn-primary w-full"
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
                        fetchOrder();
                      } catch (error: any) {
                        toast.error(error.message || 'Failed to cancel order');
                      }
                    }
                  }}
                  className="btn-secondary w-full mt-3 text-red-600"
                >
                  Cancel Order
                </button>
              )}

              {order.cancelReason && (
                <div className="mt-4 p-3 bg-red-50 rounded-lg">
                  <p className="text-sm font-medium text-red-800">Cancellation Reason:</p>
                  <p className="text-sm text-red-700 mt-1">{order.cancelReason}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
