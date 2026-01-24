'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/stores/authStore';
import { authAPI } from '@/services/apiService';
import { toast } from 'react-toastify';

export default function InviteStaffPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    permissions: {
      canManageProducts: false,
      canManageOrders: false,
      canManageCustomers: false,
      canViewReports: false,
    },
  });

  // Only OWNER can invite staff
  if (user?.role !== 'OWNER') {
    router.push('/dashboard');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    // Check if at least one permission is selected
    const hasPermission = Object.values(formData.permissions).some(v => v === true);
    if (!hasPermission) {
      toast.error('Please select at least one permission');
      return;
    }

    try {
      setIsLoading(true);
      await authAPI.inviteStaff({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        permissions: formData.permissions,
      });
      
      toast.success('Staff member invited successfully');
      router.push('/admin/staff');
    } catch (error: any) {
      toast.error(error.message || 'Failed to invite staff member');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-6">
        <Link href="/admin/staff" className="text-blue-600 hover:underline">
          ← Back to Staff List
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 mt-2">Invite Staff Member</h1>
        <p className="text-gray-600 mt-1">Add a new staff member to your shop</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Basic Information</h2>
          
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="1234567890"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              id="password"
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Minimum 6 characters"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <input
              id="confirmPassword"
              type="password"
              required
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Permissions */}
        <div className="space-y-4 border-t pt-4">
          <h2 className="text-lg font-semibold text-gray-900">Permissions</h2>
          <p className="text-sm text-gray-600">Select what this staff member can do</p>

          <div className="space-y-3">
            <div className="flex items-start">
              <input
                id="canManageProducts"
                type="checkbox"
                checked={formData.permissions.canManageProducts}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    permissions: { ...formData.permissions, canManageProducts: e.target.checked },
                  })
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
              />
              <label htmlFor="canManageProducts" className="ml-2">
                <div className="text-sm font-medium text-gray-900">Manage Products</div>
                <div className="text-xs text-gray-500">Create, update, and delete products</div>
              </label>
            </div>

            <div className="flex items-start">
              <input
                id="canManageOrders"
                type="checkbox"
                checked={formData.permissions.canManageOrders}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    permissions: { ...formData.permissions, canManageOrders: e.target.checked },
                  })
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
              />
              <label htmlFor="canManageOrders" className="ml-2">
                <div className="text-sm font-medium text-gray-900">Manage Orders</div>
                <div className="text-xs text-gray-500">View and update order status</div>
              </label>
            </div>

            <div className="flex items-start">
              <input
                id="canManageCustomers"
                type="checkbox"
                checked={formData.permissions.canManageCustomers}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    permissions: { ...formData.permissions, canManageCustomers: e.target.checked },
                  })
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
              />
              <label htmlFor="canManageCustomers" className="ml-2">
                <div className="text-sm font-medium text-gray-900">Manage Customers</div>
                <div className="text-xs text-gray-500">Create and manage customer records</div>
              </label>
            </div>

            <div className="flex items-start">
              <input
                id="canViewReports"
                type="checkbox"
                checked={formData.permissions.canViewReports}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    permissions: { ...formData.permissions, canViewReports: e.target.checked },
                  })
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
              />
              <label htmlFor="canViewReports" className="ml-2">
                <div className="text-sm font-medium text-gray-900">View Reports</div>
                <div className="text-xs text-gray-500">Access dashboard and analytics</div>
              </label>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Link
            href="/admin/staff"
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Inviting...' : 'Invite Staff Member'}
          </button>
        </div>
      </form>
    </div>
  );
}
