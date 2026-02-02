'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store';
import { eventsAPI, groupsAPI, marketplaceAPI } from '@/lib/api';
import { format } from 'date-fns';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, initialize } = useAuthStore();
  const [events, setEvents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [marketplace, setMarketplace] = useState([]);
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
      loadDashboardData();
    }
  }, [isAuthenticated]);

  const loadDashboardData = async () => {
    try {
      const [eventsRes, groupsRes, marketRes] = await Promise.all([
        eventsAPI.getAll({ upcoming: true, limit: 4 }),
        groupsAPI.getAll({ limit: 4 }),
        marketplaceAPI.getAll({ limit: 4 }),
      ]);

      setEvents(eventsRes.data.events);
      setGroups(groupsRes.data.groups);
      setMarketplace(marketRes.data.items);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (isLoading || loading) {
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
    <div className="container mx-auto px-4 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.full_name}! 👋
        </h1>
        <p className="text-gray-600 mt-2">Here's what's happening in your community</p>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <QuickAction
          icon="🗺️"
          title="Explore Map"
          description="Find people nearby"
          href="/map"
        />
        <QuickAction
          icon="💬"
          title="Messages"
          description="Chat with community"
          href="/messages"
        />
        <QuickAction
          icon="📅"
          title="Create Event"
          description="Host an event"
          href="/events/new"
        />
        <QuickAction
          icon="🛒"
          title="List Item"
          description="Sell or offer services"
          href="/marketplace/new"
        />
      </div>

      {/* Upcoming Events */}
      <Section title="Upcoming Events" viewAllHref="/events">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </Section>

      {/* Active Groups */}
      <Section title="Community Groups" viewAllHref="/groups">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {groups.map((group) => (
            <GroupCard key={group.id} group={group} />
          ))}
        </div>
      </Section>

      {/* Marketplace */}
      <Section title="Marketplace" viewAllHref="/marketplace">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {marketplace.map((item) => (
            <MarketplaceCard key={item.id} item={item} />
          ))}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, viewAllHref, children }) {
  return (
    <div className="mb-12">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        <Link href={viewAllHref} className="text-primary-600 hover:underline font-medium">
          View All →
        </Link>
      </div>
      {children}
    </div>
  );
}

function QuickAction({ icon, title, description, href }) {
  return (
    <Link href={href} className="card hover:shadow-lg transition-shadow cursor-pointer">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="font-semibold text-lg mb-1">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </Link>
  );
}

function EventCard({ event }) {
  return (
    <Link href={`/events/${event.id}`} className="card hover:shadow-lg transition-shadow">
      <div className="text-sm text-primary-600 font-medium mb-2">
        {format(new Date(event.start_time), 'MMM d, yyyy')}
      </div>
      <h3 className="font-semibold mb-2">{event.title}</h3>
      <p className="text-sm text-gray-600 line-clamp-2">{event.description}</p>
      <div className="mt-3 text-sm text-gray-500">
        👥 {event.going_count || 0} going
      </div>
    </Link>
  );
}

function GroupCard({ group }) {
  return (
    <Link href={`/groups/${group.id}`} className="card hover:shadow-lg transition-shadow">
      <h3 className="font-semibold mb-2">{group.name}</h3>
      <p className="text-sm text-gray-600 line-clamp-2">{group.description}</p>
      <div className="mt-3 text-sm text-gray-500">
        👥 {group.member_count || 0} members
      </div>
    </Link>
  );
}

function MarketplaceCard({ item }) {
  return (
    <Link href={`/marketplace/${item.id}`} className="card hover:shadow-lg transition-shadow">
      <div className="text-xs text-gray-500 uppercase mb-2">{item.type}</div>
      <h3 className="font-semibold mb-2">{item.title}</h3>
      <p className="text-sm text-gray-600 line-clamp-2">{item.description}</p>
      {item.price && (
        <div className="mt-3 text-lg font-bold text-primary-600">
          ${item.price}
        </div>
      )}
    </Link>
  );
}
