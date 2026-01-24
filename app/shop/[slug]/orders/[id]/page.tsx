'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useShop } from '../../layout';
import { orderAPI } from '@/services/apiService';
import { toast } from 'react-toastify';
import Link from 'next/link';
import Image from 'next/image';

export default function ShopOrderDetail() {
  const params = useParams();
  const router = useRouter();
  const { shop } = useShop();
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const orderId = params.id as string;

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      setIsLoading(true);
      const response = await orderAPI.getById(orderId);
      setOrder(response.data.order);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load order');
      console.error('Order fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadInvoice = async () => {
    try {
      toast.info('Generating invoice...');
      const blob = await orderAPI.downloadInvoice(orderId);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Invoice-${order.orderNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Invoice downloaded successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to download invoice');
      console.error('Invoice download error:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      PLACED: 'bg-blue-100 text-blue-700 border-blue-300',
      CONFIRMED: 'bg-purple-100 text-purple-700 border-purple-300',
      PROCESSING: 'bg-yellow-100 text-yellow-700 border-yellow-300',
      SHIPPED: 'bg-indigo-100 text-indigo-700 border-indigo-300',
      DELIVERED: 'bg-green-100 text-green-700 border-green-300',
      CANCELLED: 'bg-red-100 text-red-700 border-red-300'
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-300';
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
          <p className="text-gray-600 font-medium">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100">
        <div className="text-8xl mb-6">😕</div>
        <h2 className="text-3xl font-bold text-gray-800 mb-3">Order Not Found</h2>
        <p className="text-gray-600 mb-8 text-lg">The order you're looking for doesn't exist.</p>
        <Link 
          href={`/shop/${shop.slug}/orders`}
          className="inline-flex items-center gap-2 bg-primary-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-primary-700 transition-all shadow-lg"
        >
          View All Orders
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Order Details</h1>
          <p className="text-gray-600 mt-1">Order #{order.orderNumber}</p>
        </div>
        <Link
          href={`/shop/${shop.slug}/orders`}
          className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Orders
        </Link>
      </div>

      {/* Order Status Message */}
      {order.orderStatus === 'DELIVERED' ? (
        <div className="bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-300 rounded-xl p-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="text-5xl">🎉</div>
            <div className="flex-grow">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Order Delivered Successfully!</h3>
              <p className="text-gray-700 mb-2">
                Your order has been delivered! We hope you enjoy your purchase.
              </p>
              <p className="text-sm text-gray-600">
                If you have any questions or concerns, please contact us.
              </p>
            </div>
          </div>
        </div>
      ) : order.orderStatus === 'SHIPPED' ? (
        <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 border-2 border-indigo-300 rounded-xl p-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="text-5xl">🚚</div>
            <div className="flex-grow">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Order Shipped!</h3>
              <p className="text-gray-700 mb-2">
                Your order is on its way! It should arrive soon.
              </p>
              <p className="text-sm text-gray-600">
                You will receive updates when the order is delivered.
              </p>
            </div>
          </div>
        </div>
      ) : order.orderStatus === 'CANCELLED' ? (
        <div className="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-300 rounded-xl p-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="text-5xl">❌</div>
            <div className="flex-grow">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Order Cancelled</h3>
              <p className="text-gray-700 mb-2">
                This order has been cancelled. {order.cancellationReason && `Reason: ${order.cancellationReason}`}
              </p>
              <p className="text-sm text-gray-600">
                If you have any questions, please contact us.
              </p>
            </div>
          </div>
        </div>
      ) : order.orderStatus === 'PROCESSING' ? (
        <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-2 border-yellow-300 rounded-xl p-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="text-5xl">⚙️</div>
            <div className="flex-grow">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Order Being Processed!</h3>
              <p className="text-gray-700 mb-2">
                We're currently processing your order. It will be shipped soon.
              </p>
              <p className="text-sm text-gray-600">
                You will receive updates via email and SMS at every step.
              </p>
            </div>
          </div>
        </div>
      ) : order.orderStatus === 'CONFIRMED' ? (
        <div className="bg-gradient-to-r from-purple-50 to-purple-100 border-2 border-purple-300 rounded-xl p-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="text-5xl">✅</div>
            <div className="flex-grow">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Order Confirmed!</h3>
              <p className="text-gray-700 mb-2">
                Your order has been confirmed and will be processed soon.
              </p>
              <p className="text-sm text-gray-600">
                You will receive updates via email and SMS at every step.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-300 rounded-xl p-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="text-5xl">🎉</div>
            <div className="flex-grow">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Order Placed Successfully!</h3>
              <p className="text-gray-700 mb-2">
                Thank you for your order! We've received your order and will start processing it soon.
              </p>
              <p className="text-sm text-gray-600">
                You will receive updates via email and SMS at every step.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Order Items & Timeline */}
        <div className="lg:col-span-2 space-y-8">
          {/* Order Status */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Order Status</h2>
            <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 ${getStatusColor(order.orderStatus)} font-bold text-lg`}>
              <span className="text-2xl">{getStatusIcon(order.orderStatus)}</span>
              {order.orderStatus}
            </div>
            <p className="text-gray-600 mt-4">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { 
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Order Items</h2>
            <div className="space-y-4">
              {order.items.map((item: any, index: number) => (
                <div key={index} className="flex gap-4 pb-4 border-b border-gray-100 last:border-0">
                  <div className="relative w-24 h-24 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-3xl">
                        📦
                      </div>
                    )}
                  </div>
                  <div className="flex-grow">
                    <h3 className="font-bold text-gray-800 text-lg mb-1">{item.name}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                      <span>Quantity: {item.quantity} dozen(s)</span>
                      {item.discount > 0 && (
                        <span className="text-green-600 font-semibold">{item.discount}% OFF</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {item.discount > 0 && (
                        <span className="text-gray-400 line-through text-sm">₹{item.price}</span>
                      )}
                      <span className="text-primary-600 font-bold text-lg">₹{item.finalPrice}</span>
                      <span className="text-gray-500 text-sm">× {item.quantity}</span>
                      <span className="text-gray-700 font-semibold ml-auto">= ₹{item.subtotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Address */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Delivery Address
            </h2>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="font-bold text-gray-800">{order.shippingAddress.fullName}</p>
              <p className="text-gray-600">{order.shippingAddress.phone}</p>
              <p className="text-gray-600 mt-2">
                {order.shippingAddress.addressLine1}
                {order.shippingAddress.addressLine2 && `, ${order.shippingAddress.addressLine2}`}
              </p>
              <p className="text-gray-600">
                {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
              </p>
              <p className="text-gray-600">{order.shippingAddress.country}</p>
            </div>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 sticky top-4">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({order.totalItems} items)</span>
                <span className="font-semibold">₹{order.subtotal.toFixed(2)}</span>
              </div>

              {order.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span className="font-semibold">-₹{order.discount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                {order.shippingCharges === 0 ? (
                  <span className="text-green-600 font-semibold">FREE</span>
                ) : (
                  <span className="font-semibold">₹{order.shippingCharges.toFixed(2)}</span>
                )}
              </div>

              <div className="border-t border-gray-200 pt-3">
                <div className="flex justify-between text-lg font-bold text-gray-800">
                  <span>Total Amount</span>
                  <span className="text-2xl text-primary-600">₹{order.totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Payment Info */}
            <div className="bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="text-3xl">💵</div>
                <div>
                  <p className="font-bold text-gray-800">Cash on Delivery</p>
                  <p className="text-sm text-gray-600">Pay ₹{order.totalAmount.toFixed(2)} on delivery</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {/* Download Invoice - Only for DELIVERED orders */}
              {order.orderStatus === 'DELIVERED' && (
                <button
                  onClick={handleDownloadInvoice}
                  className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3 rounded-xl font-semibold hover:from-green-700 hover:to-green-800 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download Invoice
                </button>
              )}

              <Link
                href={`/shop/${shop.slug}`}
                className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Continue Shopping
              </Link>

              {(shop as any)?.phone && (
                <a
                  href={`tel:${(shop as any)?.phone}`}
                  className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  Contact Shop
                </a>
              )}
            </div>

            {/* Help Text */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-xs text-gray-500 text-center">
                Need help? Contact us via phone or WhatsApp
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
