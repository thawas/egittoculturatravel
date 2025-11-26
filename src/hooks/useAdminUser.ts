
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
      // Don't do anything until Firebase auth state is resolved
      if (authLoading) {
        return;
      }
      
      // If there's no user, they are not authorized.
      if (!user || !user.uid) {
        setRole('customer');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // Query the 'users' collection to find the document where the 'uid' field matches the logged-in user's uid.
        const usersCollectionRef = collection(firestore, 'users');
        const q = query(usersCollectionRef, where('uid', '==', user.uid), limit(1));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          // If a document is found, get its data.
          const userDoc = querySnapshot.docs[0];
          const userProfile = mapDocToData<UserProfile>(userDoc as any);
          setRole(userProfile.role || 'customer');
        } else {
          // If no profile exists in the DB for this uid, they are just a customer.
          console.warn(`No user profile found in Firestore for uid: ${user.uid}`);
          setRole('customer');
        }
      } catch (error) {
        console.error("Error checking authorization status:", error);
        setRole('customer'); // Default to least privileged on error
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, [user, authLoading]);
  
  const isAuthorized = role === 'admin' || role === 'editor';
  const isLoadingComplete = authLoading || loading;

  return { isAuthorized, loading: isLoadingComplete, role };
}
