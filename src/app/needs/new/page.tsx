'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, MapPin, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { createNeed } from '@/lib/db';
import { useAuth } from '@/hooks/useAuth';
import { CATEGORY_CONFIG, URGENCY_CONFIG, type NeedCategory, type UrgencyLevel } from '@/types';

const needSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Please provide more details (at least 20 characters)'),
  category: z.enum(['food', 'medical', 'shelter', 'education', 'clothing', 'other']),
  urgency: z.enum(['low', 'medium', 'high', 'critical']),
  affectedCount: z.number().min(1, 'Enter number of people affected'),
  address: z.string().min(5, 'Please enter an address'),
  reporterName: z.string().min(2, 'Enter your name'),
  reporterPhone: z.string().min(10, 'Enter a valid phone number'),
});

type NeedForm = z.infer<typeof needSchema>;

export default function NewNeedPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdNeedId, setCreatedNeedId] = useState<string | null>(null);
  const [selectedCoordinates, setSelectedCoordinates] = useState({ lat: 12.9716, lng: 77.5946 });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<NeedForm>({
    resolver: zodResolver(needSchema),
    defaultValues: {
      category: 'food',
      urgency: 'medium',
      affectedCount: 1,
    },
  });

  const getLocation = () => {
    setGettingLocation(true);

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          setSelectedCoordinates({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });

          setValue('address', `Lat: ${position.coords.latitude.toFixed(4)}, Lng: ${position.coords.longitude.toFixed(4)}`);
          setGettingLocation(false);
        },
        (error) => {
          console.error('Location error:', error);
          setGettingLocation(false);
        }
      );
    } else {
      setGettingLocation(false);
    }
  };

  const onSubmit = async (data: NeedForm) => {
    setLoading(true);
    setSubmitError(null);

    try {
      const needId = await createNeed(
        {
          title: data.title,
          description: data.description,
          category: data.category,
          urgency: data.urgency,
          affectedCount: data.affectedCount,
          location: {
            address: data.address,
            coordinates: selectedCoordinates,
          },
        },
        user?.id ?? 'guest',
        data.reporterName,
        data.reporterPhone
      );

      setCreatedNeedId(needId);
      setSubmitted(true);
    } catch (error) {
      console.error('Submit error:', error);
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Could not submit your need right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Send className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Need Reported!</h2>
          <p className="text-gray-600 mb-6">
            Thank you for reporting. Volunteers will be notified and help is on the way.
          </p>
          {createdNeedId && (
            <p className="text-xs text-gray-500 mb-6">Reference ID: {createdNeedId}</p>
          )}
          <div className="flex flex-col gap-3">
            <Link href="/needs/new">
              <Button variant="outline" className="w-full">Report Another Need</Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" className="w-full">Back to Home</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/" className="text-gray-600 hover:text-gray-900">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <h1 className="text-xl font-semibold text-gray-900">Report a Need</h1>
        </div>
      </header>

      {/* Form */}
      <main className="container mx-auto px-4 py-6 max-w-lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {submitError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {submitError}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              What is needed? *
            </label>
            <input
              {...register('title')}
              type="text"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Food supplies for 15 families"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Describe the situation *
            </label>
            <textarea
              {...register('description')}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Provide details about the need, current situation, and any specific requirements..."
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.entries(CATEGORY_CONFIG) as [NeedCategory, typeof CATEGORY_CONFIG[NeedCategory]][]).map(
                ([value, config]) => (
                  <label
                    key={value}
                    className="flex flex-col items-center p-3 border rounded-lg cursor-pointer hover:border-blue-300 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50"
                  >
                    <input
                      {...register('category')}
                      type="radio"
                      value={value}
                      className="sr-only"
                    />
                    <span className="text-2xl mb-1">{config.emoji}</span>
                    <span className="text-xs font-medium text-gray-700">{config.label}</span>
                  </label>
                )
              )}
            </div>
          </div>

          {/* Urgency */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              How urgent? *
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(Object.entries(URGENCY_CONFIG) as [UrgencyLevel, typeof URGENCY_CONFIG[UrgencyLevel]][]).map(
                ([value, config]) => (
                  <label
                    key={value}
                    className="flex flex-col items-center p-2 border rounded-lg cursor-pointer hover:border-blue-300 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50"
                  >
                    <input
                      {...register('urgency')}
                      type="radio"
                      value={value}
                      className="sr-only"
                    />
                    <span className="text-lg">{config.dot}</span>
                    <span className="text-xs font-medium text-gray-700">{config.label}</span>
                  </label>
                )
              )}
            </div>
          </div>

          {/* Affected Count */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              How many people affected? *
            </label>
            <input
              {...register('affectedCount', { valueAsNumber: true })}
              type="number"
              min="1"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Number of people"
            />
            {errors.affectedCount && (
              <p className="mt-1 text-sm text-red-600">{errors.affectedCount.message}</p>
            )}
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location *
            </label>
            <div className="flex gap-2">
              <input
                {...register('address')}
                type="text"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter address or area"
              />
              <button
                type="button"
                onClick={getLocation}
                disabled={gettingLocation}
                className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
              >
                {gettingLocation ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <MapPin className="h-5 w-5 text-gray-600" />
                )}
              </button>
            </div>
            {errors.address && (
              <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
            )}
          </div>

          {/* Contact Info */}
          <div className="bg-gray-100 p-4 rounded-lg space-y-4">
            <h3 className="font-medium text-gray-900">Your Contact (for volunteers)</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name *
              </label>
              <input
                {...register('reporterName')}
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Your name"
              />
              {errors.reporterName && (
                <p className="mt-1 text-sm text-red-600">{errors.reporterName.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone *
              </label>
              <input
                {...register('reporterPhone')}
                type="tel"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="+91 98765 43210"
              />
              {errors.reporterPhone && (
                <p className="mt-1 text-sm text-red-600">{errors.reporterPhone.message}</p>
              )}
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" loading={loading}>
            <Send className="h-5 w-5 mr-2" />
            Submit Need Report
          </Button>
        </form>
      </main>
    </div>
  );
}
