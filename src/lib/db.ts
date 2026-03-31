import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Need, User, Assignment, CreateNeedInput, Volunteer } from '@/types';

// ============================================
// NEEDS
// ============================================

const needsCollection = collection(db, 'needs');

export async function createNeed(
  input: CreateNeedInput,
  reporterId: string,
  reporterName: string,
  reporterPhone: string
): Promise<string> {
  const docRef = await addDoc(needsCollection, {
    ...input,
    reportedBy: reporterId,
    reporterName,
    reporterPhone,
    status: 'open',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getNeed(needId: string): Promise<Need | null> {
  const docSnap = await getDoc(doc(db, 'needs', needId));
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() } as Need;
}

export async function getNeeds(status?: string): Promise<Need[]> {
  let q = query(needsCollection, orderBy('createdAt', 'desc'));
  
  if (status && status !== 'all') {
    q = query(needsCollection, where('status', '==', status), orderBy('createdAt', 'desc'));
  }
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate() || new Date(),
    updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    completedAt: doc.data().completedAt?.toDate() || null,
  })) as Need[];
}

export async function getOpenNeeds(): Promise<Need[]> {
  return getNeeds('open');
}

export async function updateNeedStatus(
  needId: string,
  status: string,
  assignedTo?: string
): Promise<void> {
  const updateData: Record<string, unknown> = {
    status,
    updatedAt: serverTimestamp(),
  };
  
  if (assignedTo) {
    updateData.assignedTo = assignedTo;
  }
  
  if (status === 'completed') {
    updateData.completedAt = serverTimestamp();
  }
  
  await updateDoc(doc(db, 'needs', needId), updateData);
}

// ============================================
// USERS
// ============================================

const usersCollection = collection(db, 'users');

export async function createUser(user: Omit<User, 'id' | 'createdAt'>): Promise<string> {
  const docRef = await addDoc(usersCollection, {
    ...user,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getUser(userId: string): Promise<User | null> {
  const docSnap = await getDoc(doc(db, 'users', userId));
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() } as User;
}

export async function getVolunteers(): Promise<Volunteer[]> {
  const q = query(usersCollection, where('role', '==', 'volunteer'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate() || new Date(),
  })) as Volunteer[];
}

// ============================================
// ASSIGNMENTS
// ============================================

const assignmentsCollection = collection(db, 'assignments');

export async function createAssignment(
  needId: string,
  volunteerId: string
): Promise<string> {
  const docRef = await addDoc(assignmentsCollection, {
    needId,
    volunteerId,
    status: 'pending',
    assignedAt: serverTimestamp(),
  });
  
  // Update need status
  await updateNeedStatus(needId, 'assigned', volunteerId);
  
  return docRef.id;
}

export async function getVolunteerAssignments(volunteerId: string): Promise<Assignment[]> {
  const q = query(assignmentsCollection, where('volunteerId', '==', volunteerId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    assignedAt: doc.data().assignedAt?.toDate() || new Date(),
    respondedAt: doc.data().respondedAt?.toDate() || null,
    completedAt: doc.data().completedAt?.toDate() || null,
  })) as Assignment[];
}

export async function updateAssignmentStatus(
  assignmentId: string,
  status: string
): Promise<void> {
  const updateData: Record<string, unknown> = {
    status,
  };
  
  if (status === 'accepted' || status === 'declined') {
    updateData.respondedAt = serverTimestamp();
  }
  
  if (status === 'completed') {
    updateData.completedAt = serverTimestamp();
  }
  
  await updateDoc(doc(db, 'assignments', assignmentId), updateData);
}

// ============================================
// STATS
// ============================================

export async function getDashboardStats() {
  const needs = await getNeeds();
  const volunteers = await getVolunteers();
  
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  
  return {
    openNeeds: needs.filter((n) => n.status === 'open').length,
    assignedNeeds: needs.filter((n) => n.status === 'assigned' || n.status === 'in_progress').length,
    criticalNeeds: needs.filter((n) => n.urgency === 'critical' && n.status !== 'completed').length,
    totalVolunteers: volunteers.length,
    completedThisWeek: needs.filter(
      (n) => n.status === 'completed' && n.completedAt && n.completedAt > oneWeekAgo
    ).length,
  };
}
