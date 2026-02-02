'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { usersAPI } from '@/lib/api';
import dynamic from 'next/dynamic';

const MapComponent = dynamic(() => import('@/components/map/MapComponent'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading map...</p>
      </div>
    </div>
  ),
});

export default function MapPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, initialize } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [professions, setProfessions] = useState([]);
  const [filters, setFilters] = useState({
    profession: '',
    search: '',
  });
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
    loadProfessions();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadUsers();
    }
  }, [isAuthenticated, filters]);

  const loadProfessions = async () => {
    try {
      const response = await usersAPI.getProfessions();
      setProfessions(response.data.professions);
    } catch (error) {
      console.error('Error loading professions:', error);
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = {
        limit: 100,
      };
      
      if (filters.profession) {
        params.profession = filters.profession;
      }
      if (filters.search) {
        params.search = filters.search;
      }

      const response = await usersAPI.getAll(params);
      // Filter users with valid coordinates
      const usersWithLocation = response.data.users.filter(
        u => u.latitude != null && u.longitude != null
      );
      setUsers(usersWithLocation);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({
      ...filters,
      [key]: value,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Filters */}
      <div className="bg-white shadow-md p-4">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by name or skills..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="input"
              />
            </div>
            <div className="w-full md:w-64">
              <select
                value={filters.profession}
                onChange={(e) => handleFilterChange('profession', e.target.value)}
                className="input"
              >
                <option value="">All Professions</option>
                {professions.map((prof) => (
                  <option key={prof.profession} value={prof.profession}>
                    {prof.profession} ({prof.count})
                  </option>
                ))}
              </select>
            </div>
            <div className="text-sm text-gray-600 flex items-center">
              {loading ? 'Loading...' : `${users.length} users found`}
            </div>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapComponent users={users} />
      </div>
    </div>
  );
}
