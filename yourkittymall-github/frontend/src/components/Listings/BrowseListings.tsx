'use client';
import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import { Listing } from '@/types';
import ListingCard from './ListingCard';

export default function BrowseListings() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [priceMin, setPriceMin] = useState(0);
  const [priceMax, setPriceMax] = useState(500);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await apiClient.getListings({
          category: category || undefined,
          min_price: priceMin,
          max_price: priceMax,
        });
        setListings(res.listings || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [category, priceMin, priceMax]);

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="flex gap-8">
      <aside className="w-64 bg-white p-6 rounded-lg shadow">
        <h3 className="font-bold text-lg mb-4">Filters</h3>
        
        <div className="mb-6">
          <label className="block font-semibold mb-2">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 border rounded">
            <option value="">All</option>
            <option value="Grooming">Grooming</option>
            <option value="Veterinary">Veterinary</option>
            <option value="Pet Sitting">Pet Sitting</option>
            <option value="Training">Training</option>
          </select>
        </div>

        <div>
          <label className="block font-semibold mb-2">Price Range</label>
          <input type="range" min="0" max="500" value={priceMax} onChange={(e) => setPriceMax(parseInt(e.target.value))} className="w-full" />
          <p className="text-sm text-gray-600">${priceMin} - ${priceMax}</p>
        </div>
      </aside>

      <div className="flex-1">
        {listings.length === 0 ? (
          <div className="text-center py-8 text-gray-600">No listings found</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map(listing => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
