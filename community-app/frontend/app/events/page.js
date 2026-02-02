'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store';
import { eventsAPI } from '@/lib/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function EventsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, initialize } = useAuthStore();
  const [events, setEvents] = useState([]);
  const [upcoming, setUpcoming] = useState(true);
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
      loadEvents();
    }
  }, [isAuthenticated, upcoming]);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const response = await eventsAPI.getAll({ upcoming: upcoming.toString(), limit: 50 });
      setEvents(response.data.events);
    } catch (error) {
      console.error('Error loading events:', error);
      toast.error('Failed to load events');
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
        <h1 className="text-3xl font-bold">Community Events</h1>
        <Link href="/events/new" className="btn btn-primary">
          Create Event
        </Link>
      </div>

      <div className="mb-6 flex gap-2">
        <button
          onClick={() => setUpcoming(true)}
          className={`btn ${upcoming ? 'btn-primary' : 'btn-secondary'}`}
        >
          Upcoming
        </button>
        <button
          onClick={() => setUpcoming(false)}
          className={`btn ${!upcoming ? 'btn-primary' : 'btn-secondary'}`}
        >
          All Events
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(event => (
            <Link key={event.id} href={`/events/${event.id}`} className="card hover:shadow-lg transition-shadow">
              <div className="text-sm text-primary-600 font-medium mb-2">
                {format(new Date(event.start_time), 'MMM d, yyyy • h:mm a')}
              </div>
              <h3 className="font-semibold text-lg mb-2">{event.title}</h3>
              <p className="text-gray-600 mb-3 line-clamp-2">{event.description}</p>
              {event.location_name && (
                <p className="text-sm text-gray-500 mb-2">📍 {event.location_name}</p>
              )}
              <div className="text-sm text-gray-500">
                👥 {event.going_count || 0} going • {event.interested_count || 0} interested
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
