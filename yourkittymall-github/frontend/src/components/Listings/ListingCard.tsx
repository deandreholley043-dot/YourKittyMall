'use client';
import Link from 'next/link';
import { Listing } from '@/types';

export default function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link href={`/listings/${listing.id}`}>
      <div className="bg-white rounded-lg shadow hover:shadow-lg">
        <div className="bg-purple-600 h-40 flex items-center justify-center text-4xl">🛁</div>
        <div className="p-4">
          <h3 className="font-bold text-lg mb-2">{listing.title}</h3>
          <p className="text-purple-600 font-bold">${listing.price}</p>
        </div>
      </div>
    </Link>
  );
}
