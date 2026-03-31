'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Need, UrgencyLevel } from '@/types';

// Fix Leaflet default marker icon issue in Next.js
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Custom colored markers for urgency levels
const urgencyColors: Record<UrgencyLevel, string> = {
  critical: '#ef4444', // red
  high: '#f97316', // orange
  medium: '#eab308', // yellow
  low: '#22c55e', // green
};

function createColoredIcon(color: string) {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 5px rgba(0,0,0,0.3);
      "></div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
}

interface NeedsMapProps {
  needs: Need[];
  center?: [number, number];
  zoom?: number;
  onMarkerClick?: (need: Need) => void;
  height?: string;
}

export default function NeedsMap({
  needs,
  center = [12.9716, 77.5946], // Bangalore default
  zoom = 12,
  onMarkerClick,
  height = '400px',
}: NeedsMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Initialize map
    const map = L.map(mapContainerRef.current).setView(center, zoom);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    mapRef.current = map;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update markers when needs change
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    // Add markers for each need
    needs.forEach((need) => {
      if (!need.location?.coordinates) return;

      const { lat, lng } = need.location.coordinates;
      const color = urgencyColors[need.urgency as UrgencyLevel] || urgencyColors.medium;
      const icon = createColoredIcon(color);

      const marker = L.marker([lat, lng], { icon }).addTo(mapRef.current!);

      // Create popup content
      const popupContent = `
        <div style="min-width: 200px;">
          <div style="font-weight: 600; margin-bottom: 4px;">${need.title}</div>
          <div style="font-size: 12px; color: #666; margin-bottom: 8px;">
            ${need.location.address}
          </div>
          <div style="display: flex; gap: 8px; font-size: 12px;">
            <span style="
              background-color: ${color}20;
              color: ${color};
              padding: 2px 8px;
              border-radius: 9999px;
            ">${need.urgency.toUpperCase()}</span>
            <span style="color: #666;">${need.affectedCount} people</span>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);

      if (onMarkerClick) {
        marker.on('click', () => onMarkerClick(need));
      }

      markersRef.current.push(marker);
    });

    // Fit bounds if we have markers
    if (markersRef.current.length > 0) {
      const group = L.featureGroup(markersRef.current);
      mapRef.current.fitBounds(group.getBounds().pad(0.1));
    }
  }, [needs, onMarkerClick]);

  return (
    <div
      ref={mapContainerRef}
      style={{ height, width: '100%' }}
      className="rounded-lg overflow-hidden border border-gray-200"
    />
  );
}
