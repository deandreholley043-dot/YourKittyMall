'use client';
import { useAuth } from '@/hooks/useAuth';
import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import { Listing } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function MyListingsPage() {
  const { isAuthenticated, user, isLoading } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      const fetchListings = async () => {
        try {
          const res = await apiClient.getListings({ user_id: user?.id });
          setListings(res.listings || []);
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      };
      fetchListings();
    }
  }, [isAuthenticated, user?.id]);

  if (isLoading || loading) return <div>Loading...</div>;
  if (!isAuthenticated) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My Listings</h1>
        <Link href="/create-listing" className="bg-purple-600 text-white px-6 py-2 rounded-lg">+ New Listing</Link>
      </div>
      {listings.length === 0 ? (
        <div className="bg-white p-12 rounded-lg text-center">
          <p className="text-gray-600 mb-4">You haven't posted any listings yet</p>
          <Link href="/create-listing" className="bg-purple-600 text-white px-6 py-2 rounded-lg">Post Your First Service</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {listings.map(l => (
            <div key={l.id} className="bg-white rounded-lg shadow">
              <div className="bg-purple-600 h-40 flex items-center justify-center text-4xl">🛁</div>
              <div className="p-4">
                <h3 className="font-bold">{l.title}</h3>
                <p className="text-purple-600 font-bold mt-2">${l.price}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
