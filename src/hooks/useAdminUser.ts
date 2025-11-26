
'use client';

import { useState, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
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
      
      if (!user || !user.email) {
        setRole('customer');
        setLoading(false);
        return;
      }

      try {
        const userDocRef = doc(firestore, 'users', user.email);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const userProfile = mapDocToData<UserProfile>(userDoc as any);
          setRole(userProfile.role || 'customer');
        } else {
          // If no profile exists in the DB, they are just a customer.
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

  return { isAuthorized, loading: authLoading || loading, role };
}
