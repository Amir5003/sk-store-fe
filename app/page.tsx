'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { productAPI } from '@/services/apiService';
import ProductCard from '@/components/products/ProductCard';

export default function HomePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        const response = await productAPI.getAll({ limit: 8, sort: '-createdAt' });
        setProducts(response.data.products || []);
      } catch (error) {
        console.error('Error fetching products:', error);
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = [
    { name: 'Belts', icon: '👔', image: 'https://images.unsplash.com/photo-1624222247344-550fb60583bb?w=400', link: '/products?category=Belts' },
    { name: 'Wallets', icon: '👛', image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400', link: '/products?category=Wallets' },
    { name: 'Bags', icon: '👜', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400', link: '/products?category=Bags' },
    { name: 'Sunglasses', icon: '🕶️', image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400', link: '/products?category=Sunglasses' },
    { name: 'Watches', icon: '⌚', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400', link: '/products?category=Watches' },
    { name: 'Jewelry', icon: '💍', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400', link: '/products?category=Jewelry' },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-leather-dark text-white py-24 overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl animate-fade-in">
            <div className="mb-4 inline-block">
              <span className="text-yellow-300 text-xl font-semibold tracking-wider">PREMIUM ACCESSORIES</span>
            </div>
            <h1 className="text-6xl font-bold mb-6 leading-tight">
              Elevate Your <span className="text-yellow-300">Style</span>
            </h1>
            <p className="text-xl mb-8 text-gray-100 leading-relaxed">
              Discover premium belts, wallets, bags, and sunglasses. Handpicked accessories that define your personality.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/products"
                className="bg-white text-primary-700 px-8 py-4 rounded-xl font-bold hover:bg-yellow-300 hover:scale-105 transform transition-all duration-300 shadow-2xl"
              >
                👔 Shop Collection
              </Link>
              <Link
                href="#categories"
                className="bg-primary-800/50 backdrop-blur text-white px-8 py-4 rounded-xl font-bold hover:bg-primary-800 hover:scale-105 transform transition-all duration-300 border-2 border-white/30 shadow-xl"
              >
                🔍 Explore Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold gradient-text mb-4">Shop by Category</h2>
            <p className="text-gray-600 text-lg">Discover our curated collection of premium accessories</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((category) => (
              <Link
                key={category.name}
                href={category.link}
                className="group"
              >
                <div className="card hover-lift text-center overflow-hidden">
                  <div className="relative h-32 mb-4 bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center text-6xl group-hover:scale-125 transition-transform duration-300">
                      {category.icon}
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-800 group-hover:text-primary-600 transition-colors">{category.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Why Choose SKStore?</h2>
            <p className="text-gray-600">Your trusted partner for premium accessories</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center card hover-lift">
              <div className="bg-gradient-to-br from-amber-100 to-amber-200 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <span className="text-4xl">👔</span>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">Premium Quality</h3>
              <p className="text-gray-600">Handcrafted accessories with finest materials</p>
            </div>
            <div className="text-center card hover-lift">
              <div className="bg-gradient-to-br from-green-100 to-green-200 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <span className="text-4xl">💵</span>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">COD Available</h3>
              <p className="text-gray-600">Pay when you receive your order</p>
            </div>
            <div className="text-center card hover-lift">
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <span className="text-4xl">🚚</span>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">Fast Shipping</h3>
              <p className="text-gray-600">Quick delivery to your doorstep</p>
            </div>
            <div className="text-center card hover-lift">
              <div className="bg-gradient-to-br from-purple-100 to-purple-200 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <span className="text-4xl">🔄</span>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">Easy Returns</h3>
              <p className="text-gray-600">7-day hassle-free return policy</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-4xl font-bold gradient-text mb-2">⭐ Featured Products</h2>
              <p className="text-gray-600">Check out our latest and most popular items</p>
            </div>
            <Link
              href="/products"
              className="text-primary-600 hover:text-primary-700 font-bold text-lg hover:scale-110 transform transition-all duration-300"
            >
              View All →
            </Link>
          </div>
          
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product: any) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-12">No products available</p>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Start Shopping Today!
          </h2>
          <p className="text-xl mb-8">
            Join thousands of happy customers and experience the best online shopping.
          </p>
          <Link
            href="/auth/register"
            className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-block"
          >
            Create Account
          </Link>
        </div>
      </section>
    </div>
  );
}
