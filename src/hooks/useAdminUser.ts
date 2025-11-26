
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
    // This function will run whenever the authenticated user changes.
    const checkAuthStatus = async (currentUser: typeof user) => {
      // If there's no logged-in user, they are not authorized.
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
      
      // For all other users, fetch their profile from Firestore.
      try {
        const userDocRef = doc(firestore, 'users', currentUser.email);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const userProfile = mapDocToData<UserProfile>(userDoc as any);
          const userRole = userProfile.role || 'customer';
          setRole(userRole);
          // Authorization is granted only for admin or editor roles.
          setIsAuthorized(userRole === 'admin' || userRole === 'editor');
        } else {
          // If no profile document exists, they are a customer by default.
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

    // If the initial authentication state is still loading, we wait.
    if (authLoading) {
      setLoading(true);
      return;
    }

    // Once auth state is resolved, run the authorization check.
    checkAuthStatus(user);

  }, [user, authLoading]);

  return { isAuthorized, loading, role };
}
