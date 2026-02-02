'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store';
import { marketplaceAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function MarketplacePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, initialize } = useAuthStore();
  const [items, setItems] = useState([]);
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      loadItems();
    }
  }, [isAuthenticated, type, search]);

  const loadItems = async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (type) params.type = type;
      if (search) params.search = search;
      
      const response = await marketplaceAPI.getAll(params);
      setItems(response.data.items);
    } catch (error) {
      console.error('Error loading marketplace:', error);
      toast.error('Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Marketplace</h1>
        <Link href="/marketplace/new" className="btn btn-primary">
          List Item
        </Link>
      </div>

      <div className="mb-6 flex flex-col md:flex-row gap-4">
        <input
          type="text"
          placeholder="Search items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input flex-1"
        />
        <select value={type} onChange={(e) => setType(e.target.value)} className="input md:w-48">
          <option value="">All Types</option>
          <option value="product">Products</option>
          <option value="service">Services</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map(item => (
            <Link key={item.id} href={`/marketplace/${item.id}`} className="card hover:shadow-lg transition-shadow">
              <div className="text-xs text-gray-500 uppercase mb-2">{item.type}</div>
              <h3 className="font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.description}</p>
              {item.price && (
                <div className="text-xl font-bold text-primary-600 mb-2">
                  ${Number(item.price).toFixed(2)}
                </div>
              )}
              <div className="text-sm text-gray-500">
                By {item.seller_name}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
