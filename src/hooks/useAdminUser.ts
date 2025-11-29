
'use client';

import { useState, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/client';
import { UserProfile, Role } from '@/lib/definitions';
import { mapAndSerialize } from '@/lib/client-data';
import { saveUserClient } from '@/lib/client-data';

type AuthorizedUserResult = {
  isAuthorized: boolean;
  loading: boolean;
  role: string | null; // 'admin' or a custom role name
  permissions: string[];
};

const ADMIN_EMAIL = 'thawas@gmail.com';

export function useAuthorizedUser(): AuthorizedUserResult {
  const { user, loading: authLoading } = useFirebase();
  const [role, setRole] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthStatus = async () => {
      if (authLoading) {
        setLoading(true);
        return;
      }

      if (!user) {
        setRole(null);
        setPermissions([]);
        setLoading(false);
        return;
      }
      
      // Explicitly grant admin role for the specified email
      if (user.email === ADMIN_EMAIL) {
          setRole('admin');
          setPermissions([]); // Super admin has implicit full access
          setLoading(false);
          return;
      }
      
      setLoading(true);
      try {
        const userDocRef = doc(firestore, 'users', user.uid);
        const userDocSnap = await getDoc(userDocRef);

        let userProfile: UserProfile;

        if (userDocSnap.exists()) {
          userProfile = mapAndSerialize<UserProfile>(userDocSnap as any);
        } else {
           console.log(`No user profile found for uid: ${user.uid}. Creating new profile.`);
           const newUserProfile: UserProfile = {
            uid: user.uid,
            email: user.email!,
            displayName: user.displayName || user.email!,
            photoURL: user.photoURL || '',
            roleId: 'customer', // Default role for new users
          };
          await saveUserClient(newUserProfile);
          userProfile = newUserProfile;
        }

        // Handle role and permissions
        const roleId = userProfile.roleId || 'customer';
        
        if (roleId === 'customer') {
            setRole('customer');
            setPermissions([]);
        } else {
            // It's a custom role (or 'admin'), fetch its permissions
            const roleDocRef = doc(firestore, 'roles', roleId);
            const roleDocSnap = await getDoc(roleDocRef);
            if (roleDocSnap.exists()) {
                const roleData = roleDocSnap.data() as Role;
                if (roleData.isActive) {
                    setRole(roleData.name); // Use the name from the role document
                    setPermissions(roleData.permissions);
                } else {
                    setRole('customer'); // Role is inactive
                    setPermissions([]);
                }
            } else {
                if (roleId === 'admin') {
                    // Fallback for admin if no document exists yet
                    setRole('admin');
                    setPermissions([]); // Implicit full access
                } else {
                    setRole('customer'); // Role not found
                    setPermissions([]);
                }
            }
        }

      } catch (error) {
        console.error("Error checking authorization status:", error);
        setRole('customer'); // Default to customer on error
        setPermissions([]);
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, [user, authLoading]);
  
  // A user is authorized if they are a super-admin or their role gives them permissions.
  const isAuthorized = role === 'admin' || (permissions && permissions.length > 0);
  
  return { isAuthorized, loading: authLoading || loading, role, permissions };
}
