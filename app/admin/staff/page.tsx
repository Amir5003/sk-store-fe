'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/stores/authStore';
import { authAPI, userAPI } from '@/services/apiService';
import { toast } from 'react-toastify';

export default function StaffListPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [staff, setStaff] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Only OWNER can access staff management
    if (user?.role !== 'OWNER') {
      toast.error('Access denied: Owner only');
      router.push('/dashboard');
      return;
    }

    loadStaff();
  }, [user]);

  const loadStaff = async () => {
    try {
      setIsLoading(true);
      const response = await userAPI.getAll();
      // Filter to show only STAFF members
      const staffMembers = response.data.users?.filter((u: any) => u.role === 'STAFF') || [];
      setStaff(staffMembers);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load staff');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleBlock = async (staffId: string, currentStatus: string) => {
    try {
      await userAPI.toggleBlock(staffId);
      toast.success(`Staff member ${currentStatus === 'active' ? 'blocked' : 'unblocked'} successfully`);
      loadStaff();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update staff status');
    }
  };

  const handleDelete = async (staffId: string, staffName: string) => {
    if (!confirm(`Are you sure you want to delete ${staffName}?`)) {
      return;
    }

    try {
      await userAPI.delete(staffId);
      toast.success('Staff member deleted successfully');
      loadStaff();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete staff member');
    }
  };

  if (user?.role !== 'OWNER') {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Staff Management</h1>
          <p className="text-gray-600 mt-1">Manage your shop's staff members</p>
        </div>
        <Link
          href="/admin/staff/invite"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          + Invite Staff
        </Link>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading staff members...</p>
        </div>
      ) : staff.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-600 mb-4">No staff members yet</p>
          <Link
            href="/admin/staff/invite"
            className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Invite Your First Staff Member
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Permissions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {staff.map((member) => (
                <tr key={member._id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{member.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{member.email}</div>
                    <div className="text-sm text-gray-500">{member.phone}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {member.permissions?.canManageProducts && (
                        <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">Products</span>
                      )}
                      {member.permissions?.canManageOrders && (
                        <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">Orders</span>
                      )}
                      {member.permissions?.canManageCustomers && (
                        <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded">Customers</span>
                      )}
                      {member.permissions?.canViewReports && (
                        <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded">Reports</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        member.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {member.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button
                      onClick={() => handleToggleBlock(member._id, member.status)}
                      className="text-yellow-600 hover:text-yellow-900"
                    >
                      {member.status === 'active' ? 'Block' : 'Unblock'}
                    </button>
                    <button
                      onClick={() => handleDelete(member._id, member.name)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
