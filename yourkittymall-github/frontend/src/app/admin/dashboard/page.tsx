'use client';
import { useAuth } from '@/hooks/useAuth';
import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import { AdminStats } from '@/types';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user?.role !== 'admin') {
      router.push('/');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user?.role === 'admin') {
      const fetchStats = async () => {
        try {
          const res = await apiClient.getAdminStats();
          setStats(res);
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      };
      fetchStats();
    }
  }, [user?.role]);

  if (isLoading || loading) return <div>Loading...</div>;
  if (user?.role !== 'admin') return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow"><p className="text-gray-600 text-sm">Total Users</p><p className="text-3xl font-bold">{stats?.total_users || 0}</p></div>
        <div className="bg-white p-6 rounded-lg shadow"><p className="text-gray-600 text-sm">Active Listings</p><p className="text-3xl font-bold">{stats?.active_listings || 0}</p></div>
        <div className="bg-white p-6 rounded-lg shadow"><p className="text-gray-600 text-sm">Revenue</p><p className="text-3xl font-bold">${stats?.total_revenue || 0}</p></div>
        <div className="bg-white p-6 rounded-lg shadow"><p className="text-gray-600 text-sm">Pending</p><p className="text-3xl font-bold">{stats?.pending_approvals || 0}</p></div>
      </div>
    </div>
  );
}
