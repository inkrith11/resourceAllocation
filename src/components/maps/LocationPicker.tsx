'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Coordinates } from '@/types';

interface LocationPickerProps {
  value?: Coordinates;
  onChange: (coords: Coordinates, address: string) => void;
  height?: string;
}

export default function LocationPicker({
  value,
  onChange,
  height = '300px',
}: LocationPickerProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const [loading, setLoading] = useState(false);

  // Default to Bangalore
  const defaultCenter: [number, number] = [12.9716, 77.5946];

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const initialCenter = value
      ? [value.lat, value.lng] as [number, number]
      : defaultCenter;

    // Initialize map
    const map = L.map(mapContainerRef.current).setView(initialCenter, 14);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    // Add marker if value exists
    if (value) {
      markerRef.current = L.marker([value.lat, value.lng]).addTo(map);
    }

    // Handle map clicks
    map.on('click', async (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;

      // Update or create marker
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.marker([lat, lng]).addTo(map);
      }

      // Reverse geocode to get address
      setLoading(true);
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
        );
        const data = await response.json();
        const address = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        onChange({ lat, lng }, address);
      } catch (error) {
        onChange({ lat, lng }, `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
      } finally {
        setLoading(false);
      }
    });

    mapRef.current = map;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Get user's current location
  const handleGetLocation = () => {
    if (!('geolocation' in navigator)) {
      alert('Geolocation not supported');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude: lat, longitude: lng } = position.coords;

        // Move map to location
        if (mapRef.current) {
          mapRef.current.setView([lat, lng], 16);

          // Update or create marker
          if (markerRef.current) {
            markerRef.current.setLatLng([lat, lng]);
          } else {
            markerRef.current = L.marker([lat, lng]).addTo(mapRef.current);
          }
        }

        // Reverse geocode
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );
          const data = await response.json();
          const address = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
          onChange({ lat, lng }, address);
        } catch (error) {
          onChange({ lat, lng }, `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        setLoading(false);
        alert('Could not get your location');
      }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-600">Click on the map to select location</span>
        <button
          type="button"
          onClick={handleGetLocation}
          disabled={loading}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50"
        >
          {loading ? 'Getting location...' : '📍 Use my location'}
        </button>
      </div>
      <div
        ref={mapContainerRef}
        style={{ height, width: '100%' }}
        className="rounded-lg overflow-hidden border border-gray-300"
      />
    </div>
  );
}
