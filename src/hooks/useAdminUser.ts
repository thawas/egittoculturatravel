'use client';

import { useState, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { collection, query, where, getDocs, limit, doc, getDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/client';
import { UserProfile } from '@/lib/definitions';
import { mapAndSerialize } from '@/lib/client-data';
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
        setRole(null);
        setLoading(false);
        return;
      }
      
      setLoading(true);
      try {
        const usersCollection = collection(firestore, 'users');
        const q = query(usersCollection, where('uid', '==', user.uid), limit(1));
        const userQuerySnap = await getDocs(q);

        if (!userQuerySnap.empty) {
          const userProfile = mapAndSerialize<UserProfile>(userQuerySnap.docs[0] as any);
          setRole(userProfile.role || 'customer');
        } else {
           console.log(`No user profile found for uid: ${user.uid}. Creating new profile.`);
           const newUserProfile: UserProfile = {
            uid: user.uid,
            email: user.email!,
            displayName: user.displayName || user.email!,
            photoURL: user.photoURL || '',
            role: 'customer', // Default role for new users
          };
          await saveUserClient(newUserProfile);
          setRole('customer');
        }
      } catch (error) {
        console.error("Error checking authorization status:", error);
        setRole('customer'); // Default to customer on error
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, [user, authLoading]);
  
  const isAuthorized = role === 'admin' || role === 'editor';
  
  return { isAuthorized, loading: authLoading || loading, role };
}
