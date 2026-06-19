'use client';
import BrowseListings from '@/components/Listings/BrowseListings';

export default function BrowsePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Browse All Services</h1>
      <BrowseListings />
    </div>
  );
}
