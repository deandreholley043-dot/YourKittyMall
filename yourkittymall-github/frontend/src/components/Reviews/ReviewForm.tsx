'use client';
import { useState } from 'react';
import apiClient from '@/services/api';
import { useAuth } from '@/hooks/useAuth';

export default function ReviewForm({ listingId }: { listingId: string }) {
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ rating: 5, title: '', text: '' });

  const handleChange = (e: React.ChangeEvent<any>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'rating' ? parseInt(value) : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setError('Please login');
      return;
    }
    setLoading(true);
    try {
      await apiClient.createReview(listingId, formData);
      setFormData({ rating: 5, title: '', text: '' });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border rounded-lg p-6 mt-6">
      <h3 className="text-lg font-bold mb-4">Leave a Review</h3>
      {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <select name="rating" value={formData.rating} onChange={handleChange} className="w-full px-3 py-2 border rounded">
          {[1, 2, 3, 4, 5].map(i => <option key={i} value={i}>⭐ {i}</option>)}
        </select>
        <input type="text" name="title" value={formData.title} onChange={handleChange} placeholder="Title" className="w-full px-3 py-2 border rounded" required />
        <textarea name="text" value={formData.text} onChange={handleChange} placeholder="Review..." rows={4} className="w-full px-3 py-2 border rounded" required />
        <button type="submit" disabled={loading} className="w-full bg-purple-600 text-white py-2 rounded font-bold">
          {loading ? 'Submitting...' : 'Submit'}
        </button>
      </form>
    </div>
  );
}
