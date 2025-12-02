
'use client';

import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/client';
import { UserProfile, Role } from '@/lib/definitions';
import { mapAndSerialize, saveUserClient } from '@/lib/client-data';
import { allAdminSections } from './AdminNav';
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

    useEffect(() => {
        if (authLoading) {
            setLoading(true);
            return;
        }

        if (!user) {
            router.replace('/admin/login');
            return;
        }

        const checkPermissions = async () => {
            // No need to set loading to true here again, as we want to avoid the flash.
            // The initial loading state is handled by authLoading.
            
            try {
                const isUserSuperAdmin = user.email === SUPER_ADMIN_EMAIL;
                setIsSuperAdmin(isUserSuperAdmin);

                const userDocRef = doc(firestore, 'users', user.uid);
                const userDocSnap = await getDoc(userDocRef);
                
                let userProfile: UserProfile;

                if (userDocSnap.exists()) {
                  userProfile = mapAndSerialize<UserProfile>(userDocSnap as any);
                } else {
                  console.log(`No user profile for ${user.email}, creating one.`);
                  const newUserProfile: UserProfile = {
                    uid: user.uid,
                    email: user.email!,
                    displayName: user.displayName || user.email!,
                    photoURL: user.photoURL || '',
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
                // This is the final loading state to set.
                setLoading(false);
            }
        };

        // Only run checkPermissions if the user object has changed.
        checkPermissions();
    }, [user, authLoading, router]);

    if (authLoading || loading) {
        return (
            <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
                <Loader className="h-8 w-8 animate-spin" />
                <p className="text-lg text-muted-foreground">Authenticating...</p>
            </div>
        );
    }

    if (!isAuthorized) {
       // This can be a loading state or null, as the useEffect will redirect.
       // Showing a loader here prevents a flash of unauthorized content.
        return (
            <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
                <Loader className="h-8 w-8 animate-spin" />
                <p className="text-lg text-muted-foreground">Verifying permissions...</p>
            </div>
        );
    }

    // If we have a user and they are authorized, render children
    return <>{children({ user: user!, profile, permissions, isSuperAdmin })}</>;
}
