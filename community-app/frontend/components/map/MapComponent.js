'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Link from 'next/link';

// Fix for default marker icons in Leaflet with Next.js
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const PROFESSION_COLORS = {
  'Software Engineer': '#3B82F6',
  'Doctor': '#EF4444',
  'Engineer': '#F59E0B',
  'Healer': '#10B981',
  'Teacher': '#8B5CF6',
  'Designer': '#EC4899',
  'Writer': '#6366F1',
  'Consultant': '#14B8A6',
  'default': '#6B7280',
};

export default function MapComponent({ users }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (!mapInstanceRef.current && mapRef.current) {
      // Initialize map
      mapInstanceRef.current = L.map(mapRef.current, {
        center: [20, 0],
        zoom: 2,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapInstanceRef.current);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !users.length) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Add markers for each user
    const bounds = [];

    users.forEach(user => {
      const { latitude, longitude, full_name, profession, bio, username, id } = user;

      if (latitude && longitude) {
        const color = PROFESSION_COLORS[profession] || PROFESSION_COLORS.default;

        // Create custom icon
        const icon = L.divIcon({
          html: `
            <div style="
              background-color: ${color};
              width: 30px;
              height: 30px;
              border-radius: 50%;
              border: 3px solid white;
              box-shadow: 0 2px 4px rgba(0,0,0,0.3);
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-weight: bold;
              font-size: 14px;
            ">
              ${full_name.charAt(0)}
            </div>
          `,
          className: 'custom-marker',
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });

        const marker = L.marker([latitude, longitude], { icon })
          .addTo(mapInstanceRef.current);

        // Create popup content
        const popupContent = `
          <div style="min-width: 200px;">
            <h3 style="font-weight: bold; font-size: 16px; margin-bottom: 8px;">${full_name}</h3>
            <p style="color: ${color}; font-weight: 600; margin-bottom: 4px;">${profession || 'No profession'}</p>
            <p style="color: #6B7280; font-size: 14px; margin-bottom: 8px;">${bio || 'No bio available'}</p>
            <a href="/users/${username || id}" style="
              display: inline-block;
              background-color: ${color};
              color: white;
              padding: 6px 12px;
              border-radius: 6px;
              text-decoration: none;
              font-size: 14px;
              font-weight: 500;
            ">View Profile</a>
          </div>
        `;

        marker.bindPopup(popupContent, {
          maxWidth: 250,
        });

        markersRef.current.push(marker);
        bounds.push([latitude, longitude]);
      }
    });

    // Fit map to show all markers
    if (bounds.length > 0) {
      mapInstanceRef.current.fitBounds(bounds, {
        padding: [50, 50],
        maxZoom: 12,
      });
    }
  }, [users]);

  return (
    <>
      <div ref={mapRef} className="w-full h-full" />
      
      {/* Legend */}
      <div className="absolute bottom-6 right-6 bg-white rounded-lg shadow-lg p-4 z-[1000] max-w-xs">
        <h4 className="font-semibold mb-3 text-sm">Professions</h4>
        <div className="space-y-2">
          {Object.entries(PROFESSION_COLORS).filter(([key]) => key !== 'default').map(([profession, color]) => (
            <div key={profession} className="flex items-center gap-2 text-sm">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span>{profession}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
