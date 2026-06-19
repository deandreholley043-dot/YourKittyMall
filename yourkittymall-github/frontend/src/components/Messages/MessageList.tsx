'use client';
import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import Link from 'next/link';

export default function MessageList() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const res = await apiClient.getConversations();
        setConversations(res.conversations || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Messages</h1>
      {conversations.length === 0 ? (
        <p className="text-gray-600">No conversations</p>
      ) : (
        <div className="space-y-4">
          {conversations.map(conv => (
            <Link key={conv.id} href={`/messages/${conv.id}`} className="bg-white p-6 rounded-lg shadow block hover:shadow-lg">
              <h3 className="font-bold">{conv.participants?.map((p: any) => p.name).join(', ')}</h3>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
