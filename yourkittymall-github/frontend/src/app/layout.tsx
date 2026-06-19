// src/app/layout.tsx

import type { Metadata } from 'next';
import { AuthProvider } from '@/context/AuthContext';
import Header from '@/components/Navigation/Header';
import './globals.css';

export const metadata: Metadata = {
  title: 'YourKittyMall - Pet Service Marketplace',
  description: 'Find and book trusted pet services in Southern California',
  viewport: 'width=device-width, initial-scale=1',
  icons: { icon: '🐱' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        <AuthProvider>
          <Header />
          <main className="min-h-screen">{children}</main>
          <footer className="bg-gray-900 text-white py-8 mt-20">
            <div className="max-w-7xl mx-auto px-4 text-center">
              <p>&copy; 2026 YourKittyMall. All rights reserved.</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
