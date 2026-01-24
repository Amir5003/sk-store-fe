'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { productAPI } from '@/services/apiService';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'react-toastify';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { addToCart } = useCartStore();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1); // Start with minimum 1 dozen
  
  // Get shop slug from URL query params if present
  const shopSlug = typeof window !== 'undefined' 
    ? new URLSearchParams(window.location.search).get('shop')
    : null;

  useEffect(() => {
    fetchProduct();
  }, [params.slug]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getBySlug(params.slug as string);
      setProduct(response.data.product);
    } catch (error: any) {
      toast.error(error.message || 'Product not found');
      router.push('/products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      // Redirect to shop-specific account page if in shop context
      if (shopSlug) {
        router.push(`/shop/${shopSlug}/account`);
      } else {
        router.push('/auth/login');
      }
      return;
    }

    if (product.stock === 0) {
      toast.error('Product is out of stock');
      return;
    }

    if (quantity > product.stock) {
      toast.error(`Only ${product.stock} dozens available`);
      return;
    }

    await addToCart(product._id, quantity);
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to continue');
      // Redirect to shop-specific account page if in shop context
      if (shopSlug) {
        router.push(`/shop/${shopSlug}/account`);
      } else {
        router.push('/auth/login');
      }
      return;
    }

    if (product.stock === 0) {
      toast.error('Product is out of stock');
      return;
    }

    await addToCart(product._id, quantity);
    router.push('/checkout');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-gray-300 h-96 rounded-lg"></div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-300 rounded w-3/4"></div>
                <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                <div className="h-20 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const finalPrice = product.price - (product.price * product.discount / 100);
  const pricePerPiece = (finalPrice / 12).toFixed(2);
  const totalPieces = quantity * 12;
  const inStock = product.stock > 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="mb-8 text-sm text-gray-600">
          <a href="/" className="hover:text-primary-600">Home</a>
          <span className="mx-2">/</span>
          <a href="/products" className="hover:text-primary-600">Products</a>
          <span className="mx-2">/</span>
          <span className="text-gray-900">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          {/* Image Gallery */}
          <div>
            <div className="card p-4 mb-4">
              <div className="relative w-full h-96 bg-gray-100 rounded-lg overflow-hidden">
                {product.images && product.images.length > 0 ? (
                  <Image
                    src={product.images[selectedImage]}
                    alt={product.name}
                    fill
                    className="object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No Image Available
                  </div>
                )}
              </div>
            </div>

            {/* Thumbnail Images */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative h-20 bg-gray-100 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === idx ? 'border-primary-600' : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} ${idx + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <div className="card">
              {/* Product Name */}
              <h1 className="text-3xl font-bold mb-4">{product.name}</h1>

              {/* Category & Brand */}
              <div className="flex gap-4 mb-4 text-sm text-gray-600">
                <span>Category: <span className="text-primary-600 font-medium">{product.category}</span></span>
                {product.brand && (
                  <span>Brand: <span className="font-medium">{product.brand}</span></span>
                )}
              </div>

              {/* Rating & Reviews (Placeholder) */}
              <div className="flex items-center gap-2 mb-6">
                <div className="flex text-yellow-400">
                  {'★★★★☆'}
                </div>
                <span className="text-sm text-gray-600">(4.0 / 5) • 125 reviews</span>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-center gap-4 flex-wrap">
                  <span className="text-4xl font-bold text-primary-600">₹{finalPrice.toFixed(2)}/dozen</span>
                  {product.discount > 0 && (
                    <>
                      <span className="text-xl text-gray-400 line-through">₹{product.price}</span>
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                        {product.discount}% OFF
                      </span>
                    </>
                  )}
                </div>
                <p className="text-lg text-gray-600 mt-2">(₹{pricePerPiece}/piece)</p>
                <p className="text-sm text-gray-500 mt-1">Inclusive of all taxes • Wholesale pricing</p>
              </div>

              {/* Stock Status */}
              <div className="mb-6">
                {inStock ? (
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                    <span className="text-green-700 font-medium">
                      In Stock ({product.stock} dozens = {product.stock * 12} pieces available)
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                    <span className="text-red-700 font-medium">Out of Stock</span>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-2">Description</h2>
                <p className="text-gray-700 leading-relaxed">{product.description}</p>
              </div>

              {/* Quantity Selector */}
              {inStock && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity (Dozens)
                  </label>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-100 flex items-center justify-center font-semibold"
                      disabled={quantity <= 1}
                    >
                      -
                    </button>
                    <div className="text-center">
                      <span className="text-xl font-semibold">{quantity} dozen{quantity !== 1 ? 's' : ''}</span>
                      <p className="text-sm text-gray-500">({totalPieces} pieces)</p>
                    </div>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-100 flex items-center justify-center font-semibold"
                      disabled={quantity >= product.stock}
                    >
                      +
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Minimum order: 1 dozen (12 pieces)</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={handleAddToCart}
                  disabled={!inStock}
                  className="btn-secondary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add to Cart
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={!inStock}
                  className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Buy Now
                </button>
              </div>

              {/* Delivery Info */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">🚚</span>
                  <span className="text-gray-700">Free delivery on orders above ₹500</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">🔄</span>
                  <span className="text-gray-700">7 days replacement policy</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">💳</span>
                  <span className="text-gray-700">Cash on Delivery available</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Specifications */}
        {product.specifications && Object.keys(product.specifications).length > 0 && (
          <div className="card mb-8">
            <h2 className="text-2xl font-bold mb-6">Specifications</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(product.specifications).map(([key, value]: any) => (
                <div key={key} className="flex border-b pb-3">
                  <span className="w-1/3 font-medium text-gray-700">{key}</span>
                  <span className="w-2/3 text-gray-600">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Similar Products (Placeholder) */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Similar Products</h2>
          <p className="text-gray-500 text-center py-8">No similar products available</p>
        </div>
      </div>
    </div>
  );
}
