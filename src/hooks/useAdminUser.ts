
'use client';

import { useState, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { firestore } from '@/firebase/client';
import { UserProfile } from '@/lib/definitions';
import { mapDocToData } from '@/lib/utils';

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
        const usersCollectionRef = collection(firestore, 'users');
        const q = query(usersCollectionRef, where('uid', '==', user.uid), limit(1));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const userDoc = querySnapshot.docs[0];
          const userProfile = mapDocToData<UserProfile>(userDoc as any);
          setRole(userProfile.role || 'customer');
        } else {
          console.warn(`No user profile found for uid: ${user.uid}. Defaulting to 'customer'.`);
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
