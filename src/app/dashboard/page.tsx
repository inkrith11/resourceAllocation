'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Heart, Users, AlertCircle, CheckCircle, Clock, MapPin, Phone, MessageCircle, ChevronDown, LogOut, LayoutDashboard, Map } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { UrgencyBadge, Badge } from '@/components/ui/Badge';
import { CATEGORY_CONFIG, type Need, type UrgencyLevel, type NeedCategory, type DashboardStats } from '@/types';
import { formatRelativeTime, getPhoneLink, getWhatsAppLink } from '@/lib/utils';

// Dynamic import for map (SSR disabled - Leaflet needs window)
const NeedsMap = dynamic(() => import('@/components/maps/NeedsMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[300px] bg-gray-100 rounded-lg flex items-center justify-center">
      <span className="text-gray-500">Loading map...</span>
    </div>
  ),
});

// Demo data
const DEMO_STATS: DashboardStats = {
  openNeeds: 12,
  assignedNeeds: 5,
  criticalNeeds: 3,
  totalVolunteers: 28,
  completedThisWeek: 15,
};

const DEMO_NEEDS: Need[] = [
  {
    id: '1',
    title: 'Medical supplies needed urgently',
    description: 'A family of 5 needs basic medical supplies including bandages, painkillers, and fever medicine.',
    category: 'medical',
    urgency: 'critical',
    location: { address: 'Koramangala, Bangalore', coordinates: { lat: 12.9352, lng: 77.6245 } },
    affectedCount: 5,
    reportedBy: 'user1',
    reporterName: 'Priya Sharma',
    reporterPhone: '+919876543210',
    status: 'open',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: '2',
    title: 'Emergency shelter for displaced family',
    description: 'Family of 4 lost their home due to flooding. Need temporary shelter arrangements.',
    category: 'shelter',
    urgency: 'critical',
    location: { address: 'Whitefield, Bangalore', coordinates: { lat: 12.9698, lng: 77.7500 } },
    affectedCount: 4,
    reportedBy: 'user2',
    reporterName: 'Amit Verma',
    reporterPhone: '+919988776655',
    status: 'open',
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
  },
  {
    id: '3',
    title: 'Food distribution volunteers needed',
    description: 'Help needed for distributing food packets to 20 families.',
    category: 'food',
    urgency: 'high',
    location: { address: 'HSR Layout, Bangalore', coordinates: { lat: 12.9116, lng: 77.6389 } },
    affectedCount: 20,
    reportedBy: 'user3',
    reporterName: 'Rahul Kumar',
    reporterPhone: '+919876123456',
    assignedTo: 'volunteer1',
    status: 'assigned',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
  },
  {
    id: '4',
    title: 'Teaching assistance for children',
    description: 'Looking for volunteers to teach basic mathematics and English.',
    category: 'education',
    urgency: 'medium',
    location: { address: 'Indiranagar, Bangalore', coordinates: { lat: 12.9784, lng: 77.6408 } },
    affectedCount: 12,
    reportedBy: 'user4',
    reporterName: 'Anjali Menon',
    reporterPhone: '+919812345678',
    status: 'in_progress',
    assignedTo: 'volunteer2',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
];

const DEMO_VOLUNTEERS = [
  { id: '1', name: 'Arjun Patel', skills: ['medical', 'driving'], tasksCompleted: 8 },
  { id: '2', name: 'Sneha Reddy', skills: ['teaching', 'counseling'], tasksCompleted: 12 },
  { id: '3', name: 'Vikram Singh', skills: ['logistics', 'driving'], tasksCompleted: 5 },
];

export default function DashboardPage() {
  const [needs, setNeeds] = useState<Need[]>(DEMO_NEEDS);
  const [selectedNeed, setSelectedNeed] = useState<Need | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showMap, setShowMap] = useState(true);

  const filteredNeeds = needs.filter((need) => {
    if (statusFilter === 'all') return true;
    return need.status === statusFilter;
  });

  const handleAssign = (needId: string, volunteerId: string) => {
    setNeeds(needs.map((n) => 
      n.id === needId ? { ...n, status: 'assigned' as const, assignedTo: volunteerId } : n
    ));
    setSelectedNeed(null);
  };

  const handleMarkerClick = (need: Need) => {
    setSelectedNeed(need);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2">
                <Heart className="h-8 w-8 text-blue-600" />
                <span className="text-xl font-bold text-gray-900">SRA</span>
              </Link>
              <Badge variant="info">Admin</Badge>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Coordinator Dashboard</span>
              <Link href="/" className="text-gray-400 hover:text-gray-600">
                <LogOut className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <StatCard
            label="Open Needs"
            value={DEMO_STATS.openNeeds}
            icon={<AlertCircle className="h-5 w-5 text-yellow-600" />}
            color="bg-yellow-50"
          />
          <StatCard
            label="Assigned"
            value={DEMO_STATS.assignedNeeds}
            icon={<Clock className="h-5 w-5 text-blue-600" />}
            color="bg-blue-50"
          />
          <StatCard
            label="Critical"
            value={DEMO_STATS.criticalNeeds}
            icon={<AlertCircle className="h-5 w-5 text-red-600" />}
            color="bg-red-50"
          />
          <StatCard
            label="Volunteers"
            value={DEMO_STATS.totalVolunteers}
            icon={<Users className="h-5 w-5 text-green-600" />}
            color="bg-green-50"
          />
          <StatCard
            label="Completed (Week)"
            value={DEMO_STATS.completedThisWeek}
            icon={<CheckCircle className="h-5 w-5 text-green-600" />}
            color="bg-green-50"
          />
        </div>

        {/* Map View */}
        <div className="mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Needs Map</h2>
              <button
                onClick={() => setShowMap(!showMap)}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
              >
                <Map className="h-4 w-4" />
                {showMap ? 'Hide Map' : 'Show Map'}
              </button>
            </CardHeader>
            {showMap && (
              <CardContent>
                <NeedsMap
                  needs={filteredNeeds}
                  onMarkerClick={handleMarkerClick}
                  height="300px"
                />
              </CardContent>
            )}
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Needs List */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Needs</h2>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-1.5"
                >
                  <option value="all">All Status</option>
                  <option value="open">Open</option>
                  <option value="assigned">Assigned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </CardHeader>
              <div className="divide-y divide-gray-100">
                {filteredNeeds.map((need) => (
                  <div
                    key={need.id}
                    className="p-4 hover:bg-gray-50 cursor-pointer"
                    onClick={() => setSelectedNeed(need)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <UrgencyBadge urgency={need.urgency as UrgencyLevel} />
                        <StatusBadge status={need.status} />
                      </div>
                      <span className="text-xs text-gray-500">
                        {formatRelativeTime(need.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-medium text-gray-900 mb-1">{need.title}</h3>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        {CATEGORY_CONFIG[need.category as NeedCategory].emoji}
                        {CATEGORY_CONFIG[need.category as NeedCategory].label}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {need.location.address}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            {/* Selected Need Detail */}
            {selectedNeed ? (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">Need Details</h3>
                    <button
                      onClick={() => setSelectedNeed(null)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ✕
                    </button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <UrgencyBadge urgency={selectedNeed.urgency as UrgencyLevel} />
                      <StatusBadge status={selectedNeed.status} />
                    </div>
                    <h4 className="font-medium text-gray-900">{selectedNeed.title}</h4>
                    <p className="text-sm text-gray-600">{selectedNeed.description}</p>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span>{selectedNeed.location.address}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-gray-400" />
                        <span>{selectedNeed.affectedCount} people affected</span>
                      </div>
                    </div>

                    {/* Contact */}
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        Reporter: {selectedNeed.reporterName}
                      </p>
                      <div className="flex gap-2">
                        <a
                          href={getPhoneLink(selectedNeed.reporterPhone)}
                          className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                        >
                          <Phone className="h-3 w-3" />
                          Call
                        </a>
                        <a
                          href={getWhatsAppLink(selectedNeed.reporterPhone, `Hi ${selectedNeed.reporterName}, this is the SRA coordinator regarding your request.`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 bg-green-500 text-white rounded text-sm hover:bg-green-600"
                        >
                          <MessageCircle className="h-3 w-3" />
                          WhatsApp
                        </a>
                      </div>
                    </div>

                    {/* Assign Volunteer */}
                    {selectedNeed.status === 'open' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Assign Volunteer
                        </label>
                        <div className="space-y-2">
                          {DEMO_VOLUNTEERS.map((vol) => (
                            <button
                              key={vol.id}
                              onClick={() => handleAssign(selectedNeed.id, vol.id)}
                              className="w-full flex items-center justify-between p-2 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50"
                            >
                              <div>
                                <p className="text-sm font-medium text-gray-900">{vol.name}</p>
                                <p className="text-xs text-gray-500">
                                  {vol.skills.join(', ')} · {vol.tasksCompleted} tasks done
                                </p>
                              </div>
                              <ChevronDown className="h-4 w-4 text-gray-400 rotate-[-90deg]" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-8 text-center">
                  <LayoutDashboard className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">
                    Click on a need to view details and assign volunteers
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <h3 className="font-semibold text-gray-900">Top Volunteers</h3>
              </CardHeader>
              <div className="divide-y divide-gray-100">
                {DEMO_VOLUNTEERS.map((vol, i) => (
                  <div key={vol.id} className="px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium">
                        {i + 1}
                      </span>
                      <span className="text-sm font-medium text-gray-900">{vol.name}</span>
                    </div>
                    <span className="text-sm text-gray-500">{vol.tasksCompleted} tasks</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className={`${color} rounded-lg p-4`}>
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-sm text-gray-600">{label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; variant: 'default' | 'success' | 'warning' | 'info' }> = {
    open: { label: 'Open', variant: 'warning' },
    assigned: { label: 'Assigned', variant: 'info' },
    in_progress: { label: 'In Progress', variant: 'info' },
    completed: { label: 'Completed', variant: 'success' },
    cancelled: { label: 'Cancelled', variant: 'default' },
  };

  const { label, variant } = config[status] || config.open;

  return <Badge variant={variant}>{label}</Badge>;
}
