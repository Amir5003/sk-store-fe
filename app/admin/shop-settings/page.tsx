'use client';

import { useEffect, useState } from 'react';
import { shopAPI } from '@/services/apiService';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

export default function ShopSettings() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    address: {
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India'
    },
    contact: {
      phone: '',
      email: '',
      whatsapp: ''
    },
    gst: {
      number: '',
      registered: false
    }
  });

  // Only OWNER can access
  const isOwner = user?.role === 'OWNER';

  useEffect(() => {
    if (!isOwner) {
      toast.error('Only shop owner can access settings');
      router.push('/admin');
      return;
    }
    fetchShopDetails();
  }, [isOwner, router]);

  const fetchShopDetails = async () => {
    try {
      setIsLoading(true);
      const response = await shopAPI.getMyShop();
      const shop = response.data;
      setFormData({
        name: shop.name || '',
        address: shop.address || {
          addressLine1: '',
          addressLine2: '',
          city: '',
          state: '',
          pincode: '',
          country: 'India'
        },
        contact: shop.contact || {
          phone: '',
          email: '',
          whatsapp: ''
        },
        gst: shop.gst || {
          number: '',
          registered: false
        }
      });
    } catch (error) {
      toast.error('Failed to load shop details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await shopAPI.updateShop(formData);
      toast.success('Shop settings updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update settings');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Shop Settings</h1>
        <p className="mt-2 text-gray-600">Manage your shop information</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Shop Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input-field"
                required
              />
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Shop Address</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Address Line 1</label>
              <input
                type="text"
                value={formData.address.addressLine1}
                onChange={(e) => setFormData({
                  ...formData,
                  address: { ...formData.address, addressLine1: e.target.value }
                })}
                className="input-field"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Address Line 2</label>
              <input
                type="text"
                value={formData.address.addressLine2}
                onChange={(e) => setFormData({
                  ...formData,
                  address: { ...formData.address, addressLine2: e.target.value }
                })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
              <input
                type="text"
                value={formData.address.city}
                onChange={(e) => setFormData({
                  ...formData,
                  address: { ...formData.address, city: e.target.value }
                })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
              <input
                type="text"
                value={formData.address.state}
                onChange={(e) => setFormData({
                  ...formData,
                  address: { ...formData.address, state: e.target.value }
                })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Pincode</label>
              <input
                type="text"
                value={formData.address.pincode}
                onChange={(e) => setFormData({
                  ...formData,
                  address: { ...formData.address, pincode: e.target.value }
                })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
              <input
                type="text"
                value={formData.address.country}
                onChange={(e) => setFormData({
                  ...formData,
                  address: { ...formData.address, country: e.target.value }
                })}
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Contact Details */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <input
                type="tel"
                value={formData.contact.phone}
                onChange={(e) => setFormData({
                  ...formData,
                  contact: { ...formData.contact, phone: e.target.value }
                })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={formData.contact.email}
                onChange={(e) => setFormData({
                  ...formData,
                  contact: { ...formData.contact, email: e.target.value }
                })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">WhatsApp</label>
              <input
                type="tel"
                value={formData.contact.whatsapp}
                onChange={(e) => setFormData({
                  ...formData,
                  contact: { ...formData.contact, whatsapp: e.target.value }
                })}
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* GST Details */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">GST Information</h2>
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="gstRegistered"
                checked={formData.gst.registered}
                onChange={(e) => setFormData({
                  ...formData,
                  gst: { ...formData.gst, registered: e.target.checked }
                })}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label htmlFor="gstRegistered" className="ml-2 block text-sm text-gray-700">
                GST Registered
              </label>
            </div>
            {formData.gst.registered && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">GST Number</label>
                <input
                  type="text"
                  value={formData.gst.number}
                  onChange={(e) => setFormData({
                    ...formData,
                    gst: { ...formData.gst, number: e.target.value }
                  })}
                  className="input-field"
                  placeholder="22AAAAA0000A1Z5"
                />
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button type="submit" className="btn-primary">
            Save Changes
          </button>
          <button
            type="button"
            onClick={() => router.push('/admin')}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
