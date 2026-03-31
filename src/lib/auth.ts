import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import type { User, UserRole, VolunteerSkill, Availability } from '@/types';

export interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'volunteer' | 'community_member';
  // Volunteer-specific fields
  skills?: VolunteerSkill[];
  availability?: Availability;
  radiusKm?: number;
}

export async function registerUser(data: RegisterData): Promise<User> {
  // Create Firebase auth user
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    data.email,
    data.password
  );
  
  const uid = userCredential.user.uid;
  
  // Create user document in Firestore
  const userData: Omit<User, 'id'> & { skills?: VolunteerSkill[]; availability?: Availability; radiusKm?: number; isVerified?: boolean } = {
    name: data.name,
    email: data.email,
    phone: data.phone,
    role: data.role,
    createdAt: new Date(),
  };
  
  // Add volunteer-specific fields
  if (data.role === 'volunteer') {
    userData.skills = data.skills || [];
    userData.availability = data.availability || 'anytime';
    userData.radiusKm = data.radiusKm || 10;
    userData.isVerified = false;
  }
  
  await setDoc(doc(db, 'users', uid), userData);
  
  return {
    id: uid,
    ...userData,
  } as User;
}

export async function signIn(email: string, password: string): Promise<User> {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const uid = userCredential.user.uid;
  
  // Get user data from Firestore
  const userDoc = await getDoc(doc(db, 'users', uid));
  
  if (!userDoc.exists()) {
    throw new Error('User data not found');
  }
  
  return {
    id: uid,
    ...userDoc.data(),
  } as User;
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

export function getCurrentUser(): FirebaseUser | null {
  return auth.currentUser;
}

export function onAuthChange(callback: (user: FirebaseUser | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function getUserData(uid: string): Promise<User | null> {
  const userDoc = await getDoc(doc(db, 'users', uid));
  
  if (!userDoc.exists()) {
    return null;
  }
  
  return {
    id: uid,
    ...userDoc.data(),
  } as User;
}
