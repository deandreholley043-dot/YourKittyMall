'use client';
import { useAuth } from '@/hooks/useAuth';
import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import { Listing } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function FavoritesPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const [favorites, setFavorites] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      const fetchFavorites = async () => {
        try {
          const res = await apiClient.getFavorites();
          setFavorites(res.favorites || []);
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      };
      fetchFavorites();
    }
  }, [isAuthenticated]);

  if (isLoading || loading) return <div>Loading...</div>;
  if (!isAuthenticated) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Favorites</h1>
      {favorites.length === 0 ? (
        <div className="bg-white p-12 rounded-lg text-center">
          <p className="text-gray-600 mb-4">You haven't saved any listings yet</p>
          <Link href="/browse" className="bg-purple-600 text-white px-6 py-2 rounded-lg">Browse Services</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {favorites.map(l => (
            <Link key={l.id} href={`/listings/${l.id}`} className="bg-white rounded-lg shadow">
              <div className="bg-purple-600 h-40 flex items-center justify-center text-4xl">🛁</div>
              <div className="p-4">
                <h3 className="font-bold">{l.title}</h3>
                <p className="text-purple-600 font-bold mt-2">${l.price}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
