'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import apiClient from '@/services/api';
import { Listing, Review } from '@/types';

export default function ListingDetail() {
  const params = useParams();
  const listingId = params.id as string;
  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const listingRes = await apiClient.getListingById(listingId);
        const reviewsRes = await apiClient.getReviews(listingId);
        setListing(listingRes.listing);
        setReviews(reviewsRes.reviews || []);
      } catch (err: any) {
        setError('Failed to load listing');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [listingId]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-600">{error}</div>;
  if (!listing) return <div>Not found</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <div className="bg-purple-600 h-96 rounded-lg flex items-center justify-center text-6xl mb-6">🛁</div>
          <h1 className="text-4xl font-bold mb-2">{listing.title}</h1>
          <p className="text-gray-600 mb-6">{listing.description}</p>
          <h2 className="text-2xl font-bold mb-4">Reviews ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p className="text-gray-600">No reviews yet</p>
          ) : (
            reviews.map(review => (
              <div key={review.id} className="bg-white border rounded-lg p-4 mb-4">
                <div className="flex justify-between mb-2">
                  <strong>{review.user?.name || 'Anonymous'}</strong>
                  <span className="text-yellow-500">⭐ {review.rating}</span>
                </div>
                <p className="text-gray-700">{review.text}</p>
              </div>
            ))
          )}
        </div>

        <div>
          <div className="bg-white border-2 border-purple-200 rounded-lg p-6 mb-6">
            <div className="text-3xl font-bold text-purple-600 mb-4">${listing.price}</div>
            <button className="w-full bg-purple-600 text-white py-3 rounded-lg font-bold hover:bg-purple-700 mb-2">
              💬 Message Provider
            </button>
            <button className="w-full bg-white border-2 border-purple-600 text-purple-600 py-3 rounded-lg font-bold hover:bg-purple-50">
              ❤️ Save
            </button>
          </div>
          <div className="bg-white border rounded-lg p-6 text-center">
            <div className="w-16 h-16 bg-purple-600 rounded-full mx-auto flex items-center justify-center text-2xl text-white mb-2">👤</div>
            <h3 className="font-bold text-lg">{listing.user?.name || 'Provider'}</h3>
            {listing.verified && <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full mt-2">✓ Verified</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
