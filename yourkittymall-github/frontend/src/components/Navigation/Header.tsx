'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';

export default function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 font-bold text-2xl bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent">
          🐱 YourKittyMall
        </Link>

        <nav className="hidden md:flex gap-6">
          <Link href="/browse" className="text-gray-700 hover:text-purple-600 transition">Browse</Link>
          {isAuthenticated && (
            <>
              <Link href="/create-listing" className="text-gray-700 hover:text-purple-600 transition">Post Ad</Link>
              <Link href="/my-listings" className="text-gray-700 hover:text-purple-600 transition">My Listings</Link>
              <Link href="/favorites" className="text-gray-700 hover:text-purple-600 transition">Favorites</Link>
              {user?.role === 'admin' && <Link href="/admin/dashboard" className="text-purple-600 font-bold">Admin</Link>}
            </>
          )}
        </nav>

        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <div className="relative group">
              <button className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200">
                👤 {user?.name}
              </button>
              <div className="absolute right-0 w-48 bg-white rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition">
                <Link href={`/profile/${user?.id}`} className="block px-4 py-2 hover:bg-gray-100">My Profile</Link>
                <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 border-t">
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <>
              <Link href="/login" className="px-4 py-2 text-purple-600 border border-purple-600 rounded-lg">Login</Link>
              <Link href="/register" className="px-4 py-2 bg-purple-600 text-white rounded-lg">Sign Up</Link>
            </>
          )}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-xl">☰</button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t p-4">
          <Link href="/browse" className="block py-2">Browse</Link>
          {isAuthenticated && (
            <>
              <Link href="/create-listing" className="block py-2">Post Ad</Link>
              <Link href="/my-listings" className="block py-2">My Listings</Link>
              <button onClick={handleLogout} className="block py-2 text-red-600">Logout</button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
