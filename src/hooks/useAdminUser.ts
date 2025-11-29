
'use client';

import { useState, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/client';
import { UserProfile, Role } from '@/lib/definitions';
import { mapAndSerialize } from '@/lib/client-data';
import { saveUserClient } from '@/lib/client-data';
import { User } from 'firebase/auth';

type AuthorizedUserResult = {
  isAuthorized: boolean;
  loading: boolean;
  role: string | null; // 'admin' or a custom role name
  permissions: string[];
  isSuperAdmin: boolean;
  profile: UserProfile | null;
  user: User | null;
};

const SUPER_ADMIN_EMAIL = 'thawas@gmail.com';

export function useAuthorizedUser(): AuthorizedUserResult {
  const { user, loading: authLoading } = useFirebase();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthStatus = async () => {
      if (authLoading) {
        setLoading(true);
        return;
      }

      if (!user) {
        setProfile(null);
        setRole(null);
        setPermissions([]);
        setIsSuperAdmin(false);
        setLoading(false);
        return;
      }
      
      const isUserSuperAdmin = user.email === SUPER_ADMIN_EMAIL;
      setIsSuperAdmin(isUserSuperAdmin);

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
        
        setProfile(userProfile);

        // Handle role and permissions
        const roleId = userProfile.roleId || 'customer';
        
        if (isUserSuperAdmin) {
            setRole('admin');
            // Super admin has all permissions implicitly
            setPermissions(['/admin/tours', '/admin/categories', '/admin/gallery', '/admin/posts', '/admin/content', '/admin/sliders', '/admin/testimonials', '/admin/subscribers', '/admin/orders', '/admin/users', '/admin/roles', '/admin/localization', '/admin/ai-settings', '/admin/tools', '/admin/theme', '/admin/settings']);
        } else if (roleId === 'admin') {
            setRole('admin');
            const adminRoleDoc = await getDoc(doc(firestore, 'roles', 'admin'));
            if (adminRoleDoc.exists()) {
                const roleData = adminRoleDoc.data() as Role;
                // If admin role has specific permissions set, use them. Otherwise, grant all.
                if (roleData.permissions && roleData.permissions.length > 0) {
                     setPermissions(roleData.permissions);
                } else {
                     setPermissions(['/admin/tours', '/admin/categories', '/admin/gallery', '/admin/posts', '/admin/content', '/admin/sliders', '/admin/testimonials', '/admin/subscribers', '/admin/orders', '/admin/users', '/admin/roles', '/admin/localization', '/admin/ai-settings', '/admin/tools', '/admin/theme', '/admin/settings']);
                }
            } else {
                 setPermissions(['/admin/tours', '/admin/categories', '/admin/gallery', '/admin/posts', '/admin/content', '/admin/sliders', '/admin/testimonials', '/admin/subscribers', '/admin/orders', '/admin/users', '/admin/roles', '/admin/localization', '/admin/ai-settings', '/admin/tools', '/admin/theme', '/admin/settings']);
            }
        } else if (roleId === 'customer') {
            setRole('customer');
            setPermissions([]);
        } else {
            // It's a custom role, fetch its permissions
            const roleDocRef = doc(firestore, 'roles', roleId);
            const roleDocSnap = await getDoc(roleDocRef);
            if (roleDocSnap.exists()) {
                const roleData = roleDocSnap.data() as Role;
                setRole(roleData.name); // Use the name from the role document
                if (roleData.isActive) {
                    setPermissions(roleData.permissions);
                } else {
                    setPermissions([]);
                }
            } else {
                 setRole('customer'); // Role not found
                 setPermissions([]);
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
  
  const isAuthorized = isSuperAdmin || (role !== null && role !== 'customer' && permissions.length > 0);
  
  return { isAuthorized, loading: authLoading || loading, role, permissions, isSuperAdmin, profile, user };
}
