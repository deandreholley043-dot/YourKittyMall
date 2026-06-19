'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import apiClient from '@/services/api';
import { CreateListingInput } from '@/types';

export default function CreateListingForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<CreateListingInput>({
    title: '',
    description: '',
    category: '',
    price: 0,
    location: '',
    region: '',
    phone: '',
    images: [],
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' ? parseFloat(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await apiClient.createListing(formData);
      router.push('/my-listings');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error creating listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Post Your Service</h1>

      <div className="flex gap-2 mb-8">
        {[1, 2, 3, 4].map(s => (
          <div key={s} className={`flex-1 h-2 rounded ${s <= step ? 'bg-purple-600' : 'bg-gray-300'}`} />
        ))}
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-4">
        {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded">{error}</div>}

        {step === 1 && (
          <>
            <h2 className="text-xl font-bold">Basic Information</h2>
            <input type="text" name="title" value={formData.title} onChange={handleInputChange} required placeholder="Service Title" className="w-full px-3 py-2 border rounded" />
            <textarea name="description" value={formData.description} onChange={handleInputChange} required placeholder="Description" rows={4} className="w-full px-3 py-2 border rounded" />
            <select name="category" value={formData.category} onChange={handleInputChange} required className="w-full px-3 py-2 border rounded">
              <option value="">Select Category</option>
              <option value="Grooming">Grooming</option>
              <option value="Veterinary">Veterinary</option>
              <option value="Pet Sitting">Pet Sitting</option>
            </select>
            <input type="number" name="price" value={formData.price || ''} onChange={handleInputChange} required placeholder="Price" className="w-full px-3 py-2 border rounded" />
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="text-xl font-bold">Location</h2>
            <select name="region" value={formData.region} onChange={handleInputChange} required className="w-full px-3 py-2 border rounded">
              <option value="">Select Region</option>
              <option value="Los Angeles">Los Angeles</option>
              <option value="San Diego">San Diego</option>
            </select>
            <input type="text" name="location" value={formData.location} onChange={handleInputChange} required placeholder="City" className="w-full px-3 py-2 border rounded" />
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="text-xl font-bold">Contact Info</h2>
            <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required placeholder="Phone" className="w-full px-3 py-2 border rounded" />
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="text-xl font-bold">Review</h2>
            <div className="bg-gray-50 p-4 rounded space-y-2">
              <p><strong>Title:</strong> {formData.title}</p>
              <p><strong>Category:</strong> {formData.category}</p>
              <p><strong>Price:</strong> ${formData.price}</p>
            </div>
          </>
        )}

        <div className="flex gap-4 mt-8">
          {step > 1 && (
            <button type="button" onClick={() => setStep(step - 1)} className="px-6 py-2 border border-purple-600 text-purple-600 rounded hover:bg-purple-50">
              Back
            </button>
          )}
          {step < 4 ? (
            <button type="button" onClick={() => setStep(step + 1)} className="flex-1 px-6 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">
              Next
            </button>
          ) : (
            <button type="submit" disabled={loading} className="flex-1 px-6 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50">
              {loading ? 'Publishing...' : 'Publish'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
