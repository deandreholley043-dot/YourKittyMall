'use client';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import CreateListingForm from '@/components/Listings/CreateListingForm';

export default function CreateListingPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
  if (!isAuthenticated) return null;

  return <CreateListingForm />;
}
