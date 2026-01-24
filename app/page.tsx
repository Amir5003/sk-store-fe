'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();
  const [shopSlug, setShopSlug] = useState('');

  const handleVisitShop = (e: React.FormEvent) => {
    e.preventDefault();
    if (shopSlug.trim()) {
      router.push(`/shop/${shopSlug.trim().toLowerCase()}`);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-leather-dark text-white py-24 overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center animate-fade-in">
            <div className="mb-4 inline-block">
              <span className="text-yellow-300 text-xl font-semibold tracking-wider">MULTI-SHOP MARKETPLACE</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Shop from Your<br />
              <span className="gradient-text-gold">Favorite Stores</span>
            </h1>
            <p className="text-xl text-primary-100 mb-8 leading-relaxed">
              Visit any shop by entering their unique shop URL below
            </p>

            {/* Shop URL Input */}
            <form onSubmit={handleVisitShop} className="max-w-md mx-auto">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-2 flex gap-2">
                <input
                  type="text"
                  value={shopSlug}
                  onChange={(e) => setShopSlug(e.target.value)}
                  placeholder="Enter shop URL (e.g., my-shop)"
                  className="flex-1 bg-transparent text-white placeholder-primary-200 px-4 py-3 outline-none"
                />
                <button
                  type="submit"
                  className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-gray-900 px-6 py-3 rounded-xl font-bold hover:scale-105 transition-transform"
                >
                  Visit Shop
                </button>
              </div>
              <p className="text-sm text-primary-200 mt-2">
                Example: /shop/my-shop-name
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Shop from multiple stores, all in one platform</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center p-8">
              <div className="text-5xl mb-4">🏪</div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Find a Shop</h3>
              <p className="text-gray-600">
                Enter the shop's unique URL or get it from the shop owner
              </p>
            </div>

            <div className="text-center p-8">
              <div className="text-5xl mb-4">🛍️</div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Browse Products</h3>
              <p className="text-gray-600">
                Explore their product catalog, filter by categories
              </p>
            </div>

            <div className="text-center p-8">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Place Order</h3>
              <p className="text-gray-600">
                Add items to cart and complete your purchase
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* For Shop Owners */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-gray-800 mb-6">Are You a Shop Owner?</h2>
            <p className="text-xl text-gray-600 mb-8">
              Create your own online store and start selling today
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/auth/register-owner" className="btn-primary">
                Register Your Shop
              </Link>
              <Link href="/auth/login" className="btn-outline">
                Login to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Example Shops */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Example Shop URLs</h2>
            <p className="text-gray-600">Try visiting these shops to see how it works</p>
          </div>

          <div className="max-w-2xl mx-auto space-y-4">
            <div className="bg-gray-50 p-6 rounded-xl">
              <p className="text-gray-600 mb-2">If a shop's URL is <strong>"my-leather-shop"</strong>:</p>
              <code className="block bg-white p-3 rounded text-primary-600 font-mono">
                {typeof window !== 'undefined' ? window.location.origin : 'https://yourdomain.com'}/shop/my-leather-shop
              </code>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
