'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const isActive = (path) => pathname === path;

  if (pathname === '/' || pathname === '/login' || pathname === '/register') {
    return (
      <nav className="bg-white shadow-md">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="text-2xl font-bold text-primary-600">
              CommunityApp
            </Link>
            <div className="flex gap-4">
              <Link href="/login" className="btn btn-secondary">
                Sign In
              </Link>
              <Link href="/register" className="btn btn-primary">
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link href="/dashboard" className="text-2xl font-bold text-primary-600">
            CommunityApp
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <NavLink href="/dashboard" active={isActive('/dashboard')}>
              Dashboard
            </NavLink>
            <NavLink href="/map" active={isActive('/map')}>
              Map
            </NavLink>
            <NavLink href="/groups" active={isActive('/groups')}>
              Groups
            </NavLink>
            <NavLink href="/events" active={isActive('/events')}>
              Events
            </NavLink>
            <NavLink href="/marketplace" active={isActive('/marketplace')}>
              Marketplace
            </NavLink>
            <NavLink href="/messages" active={isActive('/messages')}>
              Messages
            </NavLink>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/profile" className="flex items-center gap-2 hover:opacity-80">
              <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center font-semibold">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <span className="hidden md:inline text-sm font-medium">
                {user?.full_name || 'User'}
              </span>
            </Link>
            <button onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, active, children }) {
  return (
    <Link
      href={href}
      className={`font-medium transition-colors ${
        active
          ? 'text-primary-600'
          : 'text-gray-600 hover:text-primary-600'
      }`}
    >
      {children}
    </Link>
  );
}
