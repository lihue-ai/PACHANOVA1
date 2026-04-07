import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut as firebaseSignOut,
  User
} from 'firebase/auth';
import { 
  doc, 
  onSnapshot, 
  setDoc, 
  serverTimestamp,
  getDoc
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';
import { AuthContextType, UserProfile } from '../types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      // If a master admin is already set, don't let Firebase Auth overwrite it
      if (profile?.uid === 'master-admin-uid') {
        return;
      }

      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Ensure profile exists
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (!userDoc.exists()) {
          const newProfile: Partial<UserProfile> = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || 'Inversor PachaNova',
            email: firebaseUser.email || '',
            kycStatus: 'pending',
            walletBalance: 0,
            pachaTokens: 0,
            role: 'user', // Default role
            createdAt: serverTimestamp(),
          };
          await setDoc(userDocRef, newProfile);
        }

        // Listen to profile changes
        const unsubscribeProfile = onSnapshot(userDocRef, (doc) => {
          if (doc.exists()) {
            setProfile(doc.data() as UserProfile);
          }
        }, (error) => {
          console.error("Firestore Profile Error:", error);
        });

        return () => unsubscribeProfile();
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login Error:", error);
    }
  };

  const signInWithMaster = async (email: string, password: string) => {
    // Disable master login in production
    if (import.meta.env.PROD) {
      console.warn("Master login is disabled in production. Use Firebase Auth with MFA.");
      return false;
    }

    if (email === 'lihue@pachanova.store' && password === 'flavi0909A!') {
      const mockUser = {
        uid: 'master-admin-uid',
        email: email,
        displayName: 'Master Admin',
      } as User;
      
      const mockProfile: UserProfile = {
        uid: 'master-admin-uid',
        displayName: 'Master Admin',
        email: email,
        kycStatus: 'verified',
        walletBalance: 1000000,
        pachaTokens: 50000,
        role: 'admin',
        createdAt: new Date(),
      };
      
      setUser(mockUser);
      setProfile(mockProfile);
      setLoading(false);
      return true;
    }
    return false;
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
      setProfile(null);
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signInWithGoogle, signInWithMaster, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
