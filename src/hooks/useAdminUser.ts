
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
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [role, setRole] = useState<UserProfile['role'] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) {
      setLoading(true);
      return;
    }

    if (!user || !user.email) {
      setIsAuthorized(false);
      setRole(null);
      setLoading(false);
      return;
    }

    const checkAuthStatus = async () => {
      setLoading(true);
      try {
        // Special check for the bootstrap admin
        if (user.email === 'thawas@gmail.com') {
            setIsAuthorized(true);
            setRole('admin');
            setLoading(false);
            return;
        }

        const userDocRef = doc(firestore, 'users', user.email!);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const userProfile = mapDocToData<UserProfile>(userDoc as any);
          const userRole = userProfile.role || 'customer';
          setRole(userRole);
          if (userRole === 'admin' || userRole === 'editor') {
            setIsAuthorized(true);
          } else {
            setIsAuthorized(false);
          }
        } else {
          setIsAuthorized(false);
          setRole('customer');
        }
      } catch (error) {
        console.error("Error checking authorization status:", error);
        setIsAuthorized(false);
        setRole(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, [user, authLoading]);

  return { isAuthorized, loading, role };
}
