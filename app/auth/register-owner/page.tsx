'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/stores/authStore';

export default function RegisterOwnerPage() {
  const router = useRouter();
  const registerOwner = useAuthStore((state) => state.registerOwner);
  const error = useAuthStore((state) => state.error);
  const isLoading = useAuthStore((state) => state.isLoading);

  const [formData, setFormData] = useState({
    // Shop details
    shopName: '',
    
    // Owner details
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    
    // Legal agreements
    agreedToTerms: false,
    agreedToSellerAgreement: false,
    agreedToProhibitedItems: false,
  });

  const [generatedSlug, setGeneratedSlug] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Auto-generate slug from shop name
  const handleShopNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setFormData({ ...formData, shopName: name });
    
    // Generate URL-friendly slug
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
    setGeneratedSlug(slug);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    // Validate password strength
    if (formData.password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }

    // Validate legal agreements
    if (!formData.agreedToTerms || !formData.agreedToSellerAgreement || !formData.agreedToProhibitedItems) {
      alert('Please agree to all terms and conditions');
      return;
    }

    try {
      await registerOwner({
        shopName: formData.shopName,
        ownerName: formData.name,
        ownerEmail: formData.email,
        ownerPhone: formData.phone,
        ownerPassword: formData.password,
        agreedToTerms: formData.agreedToTerms,
        agreedToSellerAgreement: formData.agreedToSellerAgreement,
        agreedToProhibitedItems: formData.agreedToProhibitedItems,
      });
      
      // Redirect to dashboard on success
      router.push('/dashboard');
    } catch (err: any) {
      console.error('Registration error:', err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create Your Shop
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Start your e-commerce journey today
          </p>
        </div>

        <form className="mt-8 space-y-6 bg-white p-8 rounded-lg shadow" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Shop Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Shop Details</h3>
            
            <div>
              <label htmlFor="shopName" className="block text-sm font-medium text-gray-700">
                Shop Name <span className="text-red-500">*</span>
              </label>
              <input
                id="shopName"
                name="shopName"
                type="text"
                required
                value={formData.shopName}
                onChange={handleShopNameChange}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="My Awesome Shop"
              />
              {generatedSlug && (
                <p className="mt-1 text-sm text-gray-500">
                  Your shop URL: <span className="font-medium text-blue-600">{generatedSlug}</span>
                </p>
              )}
            </div>
          </div>

          {/* Owner Details */}
          <div className="space-y-4 border-t pt-4">
            <h3 className="text-lg font-medium text-gray-900">Owner Details</h3>
            
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="1234567890"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Minimum 6 characters"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              {passwordError && (
                <p className="mt-1 text-sm text-red-600">{passwordError}</p>
              )}
            </div>
          </div>

          {/* Legal Agreements */}
          <div className="space-y-3 border-t pt-4">
            <h3 className="text-lg font-medium text-gray-900">Legal Agreements</h3>
            
            <div className="flex items-start">
              <input
                id="agreedToTerms"
                name="agreedToTerms"
                type="checkbox"
                checked={formData.agreedToTerms}
                onChange={(e) => setFormData({ ...formData, agreedToTerms: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
                required
              />
              <label htmlFor="agreedToTerms" className="ml-2 block text-sm text-gray-900">
                I agree to the <Link href="/legal/terms" className="text-blue-600 hover:underline">Terms & Conditions</Link> <span className="text-red-500">*</span>
              </label>
            </div>

            <div className="flex items-start">
              <input
                id="agreedToSellerAgreement"
                name="agreedToSellerAgreement"
                type="checkbox"
                checked={formData.agreedToSellerAgreement}
                onChange={(e) => setFormData({ ...formData, agreedToSellerAgreement: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
                required
              />
              <label htmlFor="agreedToSellerAgreement" className="ml-2 block text-sm text-gray-900">
                I agree to the <Link href="/legal/seller-agreement" className="text-blue-600 hover:underline">Seller Agreement</Link> <span className="text-red-500">*</span>
              </label>
            </div>

            <div className="flex items-start">
              <input
                id="agreedToProhibitedItems"
                name="agreedToProhibitedItems"
                type="checkbox"
                checked={formData.agreedToProhibitedItems}
                onChange={(e) => setFormData({ ...formData, agreedToProhibitedItems: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
                required
              />
              <label htmlFor="agreedToProhibitedItems" className="ml-2 block text-sm text-gray-900">
                I agree not to sell <Link href="/legal/prohibited-items" className="text-blue-600 hover:underline">Prohibited Items</Link> <span className="text-red-500">*</span>
              </label>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              By creating a shop, you act as a technology intermediary under IT Act Section 79. 
              You are fully responsible for all products sold through your shop.
            </p>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Creating Shop...' : 'Create Shop & Continue'}
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Already have a shop?{' '}
              <Link href="/auth/login" className="font-medium text-blue-600 hover:text-blue-500">
                Login here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
