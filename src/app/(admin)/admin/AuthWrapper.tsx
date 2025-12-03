
'use client';

import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { Loader } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/client';
import { UserProfile, Role } from '@/lib/definitions';
import { mapAndSerialize, saveUserClient } from '@/lib/client-data';
import { allAdminSections } from './_components/AdminNav';
import { User } from 'firebase/auth';

const SUPER_ADMIN_EMAIL = 'thawas@gmail.com';

interface AuthWrapperProps {
  children: (props: { 
    user: User;
    profile: UserProfile | null;
    permissions: string[];
    isSuperAdmin: boolean;
  }) => React.ReactNode;
}

export default function AuthWrapper({ children }: AuthWrapperProps) {
    const { user, loading: authLoading } = useFirebase();
    const router = useRouter();
    
    const [permissions, setPermissions] = useState<string[]>([]);
    const [isSuperAdmin, setIsSuperAdmin] = useState(false);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [loading, setLoading] = useState(true);

    const checkPermissions = useCallback(async (firebaseUser: User) => {
        setLoading(true);
        try {
            const isUserSuperAdmin = firebaseUser.email === SUPER_ADMIN_EMAIL;
            setIsSuperAdmin(isUserSuperAdmin);

            const userDocRef = doc(firestore, 'users', firebaseUser.uid);
            const userDocSnap = await getDoc(userDocRef);
            
            let userProfile: UserProfile;

            if (userDocSnap.exists()) {
              userProfile = mapAndSerialize<UserProfile>(userDocSnap as any);
            } else {
              console.log(`No user profile for ${firebaseUser.email}, creating one.`);
              const newUserProfile: UserProfile = {
                uid: firebaseUser.uid,
                email: firebaseUser.email!,
                displayName: firebaseUser.displayName || firebaseUser.email!,
                photoURL: firebaseUser.photoURL || '',
                roleId: isUserSuperAdmin ? 'admin' : 'customer',
              };
              await saveUserClient(newUserProfile);
              userProfile = newUserProfile;
            }
            setProfile(userProfile);

            let currentPermissions: string[] = [];
            let userIsAuthorized = false;

            if (isUserSuperAdmin) {
                currentPermissions = allAdminSections.map(s => s.href);
                userIsAuthorized = true;
            } else {
                const roleId = userProfile.roleId;
                if (roleId && roleId !== 'customer') {
                    const roleDocRef = doc(firestore, 'roles', roleId);
                    const roleDocSnap = await getDoc(roleDocRef);
                    if (roleDocSnap.exists()) {
                        const roleData = roleDocSnap.data() as Role;
                        if (roleData.isActive) {
                            currentPermissions = roleData.permissions || [];
                            if(currentPermissions.length > 0) {
                                userIsAuthorized = true;
                            }
                        }
                    }
                }
            }
            setPermissions(currentPermissions);
            
            if (userIsAuthorized) {
                setIsAuthorized(true);
            } else {
                router.replace('/admin/not-authorized');
            }

        } catch (error) {
            console.error("Permission check failed:", error);
            router.replace('/admin/not-authorized');
        } finally {
            setLoading(false);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (authLoading) {
            return; // Wait until firebase auth state is resolved
        }

        if (!user) {
            router.replace('/admin/login');
            return;
        }
        
        // Only run the heavy permission check if authorization hasn't been granted yet.
        // Once authorized, we don't need to check again on subsequent re-renders/navigations.
        if (!isAuthorized) {
          checkPermissions(user);
        } else {
          // If we are already authorized, just make sure the loading spinner is off.
          if(loading) {
            setLoading(false);
          }
        }

    // This dependency array is crucial. It only re-runs if the user or auth-loading state changes.
    // It will NOT re-run on simple navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, authLoading]);

    if (loading || authLoading || !isAuthorized) {
        return (
            <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
                <Loader className="h-8 w-8 animate-spin" />
                <p className="text-lg text-muted-foreground">Authenticating...</p>
            </div>
        );
    }
    
    // We can be sure user is not null here because of the checks above
    return <>{children({ user: user!, profile, permissions, isSuperAdmin })}</>;
}
