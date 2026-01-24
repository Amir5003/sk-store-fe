'use client';

import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'react-toastify';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'next/navigation';

interface ProductCardProps {
  product: any;
  shopSlug?: string;
}

export default function ProductCard({ product, shopSlug }: ProductCardProps) {
  const router = useRouter();
  const { addToCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.info('Please login to add items to cart');
      // If in shop context, redirect to shop account page
      if (shopSlug) {
        router.push(`/shop/${shopSlug}/account`);
      } else {
        router.push('/auth/login');
      }
      return;
    }

    try {
      await addToCart(product._id);
      toast.success('Added to cart!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to add to cart');
    }
  };

  const discountPercentage = product.discount || 0;
  const hasDiscount = discountPercentage > 0;
  const pricePerDozen = product.finalPrice || product.price;
  const pricePerPiece = (pricePerDozen / 12).toFixed(2);

  // Use shop-specific product route if in shop context
  const productUrl = shopSlug 
    ? `/shop/${shopSlug}/products/${product.slug || product._id}`
    : `/products/${product.slug || product._id}`;

  return (
    <Link href={productUrl}>
      <div className="card hover-lift group cursor-pointer h-full flex flex-col overflow-hidden">
        {/* Product Image */}
        <div className="relative h-56 mb-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl overflow-hidden">
          {product.images && product.images.length > 0 ? (
            <Image
              src={typeof product.images[0] === 'string' ? product.images[0] : product.images[0].url}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-lg">
              📦 No Image
            </div>
          )}
          
          {/* Discount Badge */}
          {hasDiscount && (
            <div className="absolute top-3 right-3 bg-gradient-to-r from-red-500 to-pink-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg animate-pulse">
              🔥 {discountPercentage}% OFF
            </div>
          )}

          {/* Stock Badge */}
          {product.stock === 0 && (
            <div className="absolute top-3 left-3 bg-gray-900 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg">
              ❌ Out of Stock
            </div>
          )}
          {product.stock > 0 && product.stock < 5 && (
            <div className="absolute top-3 left-3 bg-orange-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg">
              🔔 {product.stock} dozens left
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex-grow">
          <h3 className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">{product.name}</h3>
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>

          {/* Price */}
          <div className="mb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-2xl font-bold gradient-text">
                ₹{pricePerDozen}/dozen
              </span>
              {hasDiscount && (
                <span className="text-gray-400 line-through text-sm">
                  ₹{product.price}
                </span>
              )}
            </div>
            <p className="text-gray-500 text-xs mt-1">
              (₹{pricePerPiece}/piece)
            </p>
          </div>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className="btn-primary w-full mt-auto text-sm"
        >
          {product.stock === 0 ? '❌ Out of Stock' : '🛒 Add to Cart'}
        </button>
      </div>
    </Link>
  );
}
