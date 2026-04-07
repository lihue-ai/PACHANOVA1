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
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      // Cleanup previous profile listener if it exists
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      // If a master admin is already set, don't let Firebase Auth overwrite it
      if (profile?.uid === 'master-admin-uid') {
        return;
      }

      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Ensure profile exists
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        
        try {
          const userDoc = await getDoc(userDocRef);
          
          if (!userDoc.exists()) {
            const isMasterAdmin = firebaseUser.email === 'lihue@pachanova.store';
            const newProfile: Partial<UserProfile> = {
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName || (isMasterAdmin ? 'Master Admin' : 'Inversor PachaNova'),
              email: firebaseUser.email || '',
              kycStatus: isMasterAdmin ? 'verified' : 'pending',
              walletBalance: isMasterAdmin ? 1000000 : 0,
              pachaTokens: isMasterAdmin ? 50000 : 0,
              role: isMasterAdmin ? 'admin' : 'user',
              createdAt: serverTimestamp(),
              onboardingComplete: isMasterAdmin,
            };
            await setDoc(userDocRef, newProfile);
          }

          // Listen to profile changes
          unsubscribeProfile = onSnapshot(userDocRef, (doc) => {
            if (doc.exists()) {
              const data = doc.data() as UserProfile;
              // Force admin role for master email
              if (firebaseUser.email === "lihue@pachanova.store") {
                data.role = 'admin';
                data.kycStatus = 'verified';
                data.onboardingComplete = true;
              }
              setProfile(data);
            } else if (firebaseUser.email === "lihue@pachanova.store") {
              // Fallback if doc doesn't exist yet for master admin
              setProfile({
                uid: firebaseUser.uid,
                email: firebaseUser.email || '',
                displayName: firebaseUser.displayName || 'Master Admin',
                kycStatus: 'verified',
                walletBalance: 1000000,
                pachaTokens: 50000,
                role: 'admin',
                onboardingComplete: true,
                createdAt: new Date()
              });
            }
            setLoading(false);
          }, (error) => {
            console.error("Firestore Profile Error:", error);
            // Fail-safe for master admin
            if (firebaseUser.email === "lihue@pachanova.store") {
              setProfile({
                uid: firebaseUser.uid,
                email: firebaseUser.email || '',
                displayName: firebaseUser.displayName || 'Master Admin',
                kycStatus: 'verified',
                walletBalance: 1000000,
                pachaTokens: 50000,
                role: 'admin',
                onboardingComplete: true,
                createdAt: new Date()
              });
            }
            setLoading(false);
          });
        } catch (error) {
          console.error("Error fetching/creating user profile:", error);
          setLoading(false);
        }
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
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
