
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
    const checkAuthStatus = async (currentUser: typeof user) => {
      // Start loading when we begin the check
      setLoading(true);

      if (!currentUser || !currentUser.email) {
        setIsAuthorized(false);
        setRole(null);
        setLoading(false);
        return;
      }

      // Special case for the primary admin to prevent lockout.
      if (currentUser.email === 'thawas@gmail.com') {
        setIsAuthorized(true);
        setRole('admin');
        setLoading(false);
        return;
      }
      
      try {
        const userDocRef = doc(firestore, 'users', currentUser.email);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const userProfile = mapDocToData<UserProfile>(userDoc as any);
          const userRole = userProfile.role || 'customer';
          setRole(userRole);
          setIsAuthorized(userRole === 'admin' || userRole === 'editor');
        } else {
          setIsAuthorized(false);
          setRole('customer');
        }
      } catch (error) {
        console.error("Error checking authorization status:", error);
        setIsAuthorized(false);
        setRole(null);
      } finally {
        // Mark loading as complete only after all checks are done.
        setLoading(false);
      }
    };

    if (authLoading) {
      setLoading(true);
      return;
    }

    checkAuthStatus(user);

  }, [user, authLoading]);

  // Combine authLoading from Firebase with the role-checking loading state
  return { isAuthorized, loading: authLoading || loading, role };
}
