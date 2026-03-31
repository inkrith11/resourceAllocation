'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, MapPin, Phone, MessageCircle, CheckCircle, Clock, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { UrgencyBadge } from '@/components/ui/Badge';
import { CATEGORY_CONFIG, type Need, type UrgencyLevel, type NeedCategory } from '@/types';
import { getWhatsAppLink, getPhoneLink, formatRelativeTime } from '@/lib/utils';

// Demo data - replace with Firebase data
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
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: '2',
    title: 'Food distribution volunteers needed',
    description: 'Help needed for distributing food packets to 20 families in the community. Transport will be provided.',
    category: 'food',
    urgency: 'high',
    location: { address: 'HSR Layout, Bangalore', coordinates: { lat: 12.9116, lng: 77.6389 } },
    affectedCount: 20,
    reportedBy: 'user2',
    reporterName: 'Rahul Kumar',
    reporterPhone: '+919988776655',
    status: 'open',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: '3',
    title: 'Teaching assistance for children',
    description: 'Looking for volunteers to help teach basic mathematics and English to 12 underprivileged children.',
    category: 'education',
    urgency: 'medium',
    location: { address: 'Indiranagar, Bangalore', coordinates: { lat: 12.9784, lng: 77.6408 } },
    affectedCount: 12,
    reportedBy: 'user3',
    reporterName: 'Anjali Menon',
    reporterPhone: '+919876123456',
    status: 'open',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
];

export default function VolunteerPage() {
  const [needs, setNeeds] = useState<Need[]>(DEMO_NEEDS);
  const [acceptedTaskId, setAcceptedTaskId] = useState<string | null>(null);
  const [myTasks, setMyTasks] = useState<Need[]>([]);
  const [activeTab, setActiveTab] = useState<'available' | 'my-tasks'>('available');

  const handleAcceptTask = (need: Need) => {
    setAcceptedTaskId(need.id);
    setMyTasks([...myTasks, { ...need, status: 'in_progress' }]);
    setNeeds(needs.filter((n) => n.id !== need.id));
    setActiveTab('my-tasks');
  };

  const handleCompleteTask = (needId: string) => {
    setMyTasks(myTasks.map((t) => (t.id === needId ? { ...t, status: 'completed' } : t)));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2">
                <Heart className="h-8 w-8 text-blue-600" />
                <span className="text-xl font-bold text-gray-900">SRA</span>
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <User className="h-5 w-5" />
                <span>Demo Volunteer</span>
              </div>
              <Link href="/" className="text-gray-400 hover:text-gray-600">
                <LogOut className="h-5 w-5" />
              </Link>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-center gap-1 mt-2 text-sm text-gray-500">
            <MapPin className="h-4 w-4" />
            <span>Bangalore, Karnataka</span>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('available')}
              className={`py-3 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'available'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Available Tasks ({needs.length})
            </button>
            <button
              onClick={() => setActiveTab('my-tasks')}
              className={`py-3 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'my-tasks'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              My Tasks ({myTasks.length})
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="container mx-auto px-4 py-6">
        {activeTab === 'available' ? (
          <div className="space-y-4">
            {needs.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900">All caught up!</h3>
                <p className="text-gray-500">No tasks available in your area right now.</p>
              </div>
            ) : (
              needs.map((need) => (
                <NeedCard
                  key={need.id}
                  need={need}
                  onAccept={() => handleAcceptTask(need)}
                />
              ))
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {myTasks.length === 0 ? (
              <div className="text-center py-12">
                <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900">No active tasks</h3>
                <p className="text-gray-500">Accept a task to get started!</p>
              </div>
            ) : (
              myTasks.map((task) => (
                <NeedCard
                  key={task.id}
                  need={task}
                  showActions={task.status !== 'completed'}
                  onComplete={() => handleCompleteTask(task.id)}
                  isMyTask
                />
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function NeedCard({
  need,
  onAccept,
  onComplete,
  showActions = true,
  isMyTask = false,
}: {
  need: Need;
  onAccept?: () => void;
  onComplete?: () => void;
  showActions?: boolean;
  isMyTask?: boolean;
}) {
  const category = CATEGORY_CONFIG[need.category as NeedCategory];

  return (
    <Card>
      <CardContent className="pt-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <UrgencyBadge urgency={need.urgency as UrgencyLevel} />
          <span className="text-sm text-gray-500">
            {formatRelativeTime(need.createdAt)}
          </span>
        </div>

        {/* Title & Description */}
        <h3 className="font-semibold text-gray-900 mb-2">{need.title}</h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{need.description}</p>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
          <span className="inline-flex items-center gap-1">
            <span className={`px-2 py-0.5 rounded ${category.color}`}>
              {category.emoji} {category.label}
            </span>
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {need.location.address}
          </span>
          <span>{need.affectedCount} people</span>
        </div>

        {/* Contact */}
        {isMyTask && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-2">Contact: {need.reporterName}</p>
            <div className="flex gap-2">
              <a
                href={getPhoneLink(need.reporterPhone)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700"
              >
                <Phone className="h-4 w-4" />
                Call
              </a>
              <a
                href={getWhatsAppLink(need.reporterPhone, `Hi ${need.reporterName}, I'm a volunteer from SRA and I've accepted your request for "${need.title}". I'll be there to help soon!`)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            </div>
          </div>
        )}
      </CardContent>

      {showActions && (
        <CardFooter>
          {isMyTask ? (
            <Button onClick={onComplete} className="w-full" variant="primary">
              <CheckCircle className="h-5 w-5 mr-2" />
              Mark as Complete
            </Button>
          ) : (
            <Button onClick={onAccept} className="w-full">
              Accept Task
            </Button>
          )}
        </CardFooter>
      )}

      {need.status === 'completed' && (
        <CardFooter>
          <div className="w-full text-center py-2">
            <span className="inline-flex items-center gap-2 text-green-600 font-medium">
              <CheckCircle className="h-5 w-5" />
              Completed
            </span>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
