'use client';
import Link from 'next/link';
import BrowseListings from '@/components/Listings/BrowseListings';

export default function HomePage() {
  return (
    <>
      <section className="bg-gradient-to-r from-purple-600 to-purple-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4">🐱 Welcome to YourKittyMall</h1>
          <p className="text-xl mb-8">Find trusted pet services in Southern California</p>
          <Link href="/browse" className="inline-block bg-white text-purple-600 px-8 py-3 rounded-lg font-bold hover:bg-gray-100">Browse Services</Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Why Choose YourKittyMall?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-4xl mb-4">✓</div>
            <h3 className="font-bold text-lg mb-2">Verified Providers</h3>
            <p className="text-gray-600">All service providers are verified and reviewed</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-4xl mb-4">⭐</div>
            <h3 className="font-bold text-lg mb-2">Top Ratings</h3>
            <p className="text-gray-600">Find the highest-rated services in your area</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-4xl mb-4">💬</div>
            <h3 className="font-bold text-lg mb-2">Direct Communication</h3>
            <p className="text-gray-600">Message providers directly to discuss your needs</p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold mb-12">Featured Services</h2>
        <BrowseListings />
      </section>
    </>
  );
}
