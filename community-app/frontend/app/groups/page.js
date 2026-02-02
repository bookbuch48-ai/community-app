'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store';
import { groupsAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function GroupsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, initialize } = useAuthStore();
  const [groups, setGroups] = useState([]);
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
      loadGroups();
    }
  }, [isAuthenticated, search]);

  const loadGroups = async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (search) params.search = search;
      
      const response = await groupsAPI.getAll(params);
      setGroups(response.data.groups);
    } catch (error) {
      console.error('Error loading groups:', error);
      toast.error('Failed to load groups');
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
        <h1 className="text-3xl font-bold">Community Groups</h1>
        <Link href="/groups/new" className="btn btn-primary">
          Create Group
        </Link>
      </div>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search groups..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input max-w-md"
        />
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map(group => (
            <Link key={group.id} href={`/groups/${group.id}`} className="card hover:shadow-lg transition-shadow">
              <h3 className="font-semibold text-lg mb-2">{group.name}</h3>
              <p className="text-gray-600 mb-4 line-clamp-2">{group.description}</p>
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>👥 {group.member_count} members</span>
                <span>{group.is_private ? '🔒 Private' : '🌐 Public'}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
