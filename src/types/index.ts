// ============================================
// SMART RESOURCE ALLOCATION - TYPE DEFINITIONS
// ============================================

// User roles in the system
export type UserRole = 'community_member' | 'volunteer' | 'coordinator';

// Need categories
export type NeedCategory = 
  | 'food' 
  | 'medical' 
  | 'shelter' 
  | 'education' 
  | 'clothing' 
  | 'other';

// Urgency levels
export type UrgencyLevel = 'low' | 'medium' | 'high' | 'critical';

// Need status
export type NeedStatus = 
  | 'open' 
  | 'assigned' 
  | 'in_progress' 
  | 'completed' 
  | 'cancelled';

// Assignment status
export type AssignmentStatus = 
  | 'pending' 
  | 'accepted' 
  | 'declined' 
  | 'completed';

// Volunteer skills
export type VolunteerSkill = 
  | 'medical' 
  | 'driving' 
  | 'cooking' 
  | 'teaching' 
  | 'general_labor' 
  | 'counseling'
  | 'logistics'
  | 'other';

// Availability options
export type Availability = 
  | 'weekdays' 
  | 'weekends' 
  | 'anytime' 
  | 'specific_hours';

// ============================================
// LOCATION
// ============================================

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Location {
  address: string;
  coordinates: Coordinates;
}

// ============================================
// USER
// ============================================

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  location?: Location;
  createdAt: Date;
}

// Extended user for volunteers
export interface Volunteer extends User {
  role: 'volunteer';
  skills: VolunteerSkill[];
  availability: Availability;
  radiusKm: number;
  isVerified: boolean;
}

// ============================================
// NEED
// ============================================

export interface Need {
  id: string;
  title: string;
  description: string;
  category: NeedCategory;
  urgency: UrgencyLevel;
  location: Location;
  affectedCount: number;
  reportedBy: string; // User ID
  reporterName: string;
  reporterPhone: string;
  assignedTo?: string; // Volunteer ID
  status: NeedStatus;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

// Form input for creating a need
export interface CreateNeedInput {
  title: string;
  description: string;
  category: NeedCategory;
  urgency: UrgencyLevel;
  location: Location;
  affectedCount: number;
}

// ============================================
// ASSIGNMENT
// ============================================

export interface Assignment {
  id: string;
  needId: string;
  volunteerId: string;
  status: AssignmentStatus;
  assignedAt: Date;
  respondedAt?: Date;
  completedAt?: Date;
  feedback?: string;
}

// ============================================
// DASHBOARD STATS
// ============================================

export interface DashboardStats {
  openNeeds: number;
  assignedNeeds: number;
  criticalNeeds: number;
  totalVolunteers: number;
  completedThisWeek: number;
}

// ============================================
// CATEGORY DISPLAY CONFIG
// ============================================

export const CATEGORY_CONFIG: Record<NeedCategory, { label: string; emoji: string; color: string }> = {
  food: { label: 'Food', emoji: '🍚', color: 'bg-orange-100 text-orange-800' },
  medical: { label: 'Medical', emoji: '🏥', color: 'bg-red-100 text-red-800' },
  shelter: { label: 'Shelter', emoji: '🏠', color: 'bg-blue-100 text-blue-800' },
  education: { label: 'Education', emoji: '📚', color: 'bg-purple-100 text-purple-800' },
  clothing: { label: 'Clothing', emoji: '👕', color: 'bg-green-100 text-green-800' },
  other: { label: 'Other', emoji: '📦', color: 'bg-gray-100 text-gray-800' },
};

export const URGENCY_CONFIG: Record<UrgencyLevel, { label: string; color: string; dot: string }> = {
  low: { label: 'Low', color: 'text-green-600', dot: '🟢' },
  medium: { label: 'Medium', color: 'text-yellow-600', dot: '🟡' },
  high: { label: 'High', color: 'text-orange-600', dot: '🟠' },
  critical: { label: 'Critical', color: 'text-red-600', dot: '🔴' },
};
