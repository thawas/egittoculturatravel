
'use client';

import { useState, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { collection, query, where, getDocs, limit, doc, getDoc, setDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/client';
import { UserProfile } from '@/lib/definitions';
import { mapDocToData } from '@/lib/utils';
import { saveUserClient } from '@/lib/client-data';

type AuthorizedUserResult = {
  isAuthorized: boolean;
  loading: boolean;
  role: UserProfile['role'] | null;
};

export function useAuthorizedUser(): AuthorizedUserResult {
  const { user, loading: authLoading } = useFirebase();
  const [role, setRole] = useState<UserProfile['role'] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthStatus = async () => {
      if (authLoading) {
        setLoading(true);
        return;
      }

      if (!user) {
        setRole('customer');
        setLoading(false);
        return;
      }
      
      // Super admin override to prevent lockout
      if (user.email === 'thawas@gmail.com') {
          setRole('admin');
          setLoading(false);
          return;
      }

      setLoading(true);
      try {
        const userRef = doc(firestore, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const userProfile = mapDocToData<UserProfile>(userSnap as any);
          setRole(userProfile.role || 'customer');
        } else {
          // User exists in Auth, but not in Firestore. Create a profile.
          console.log(`No user profile found for uid: ${user.uid}. Creating new profile.`);
          const newUserProfile: UserProfile = {
            uid: user.uid,
            email: user.email!,
            displayName: user.displayName || user.email!,
            photoURL: user.photoURL || '',
            role: 'customer', // Default role
          };
          await saveUserClient(newUserProfile);
          setRole('customer');
        }
      } catch (error) {
        console.error("Error checking authorization status:", error);
        setRole('customer');
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, [user, authLoading]);
  
  const isAuthorized = role === 'admin' || role === 'editor';
  
  return { isAuthorized, loading: authLoading || loading, role };
}
