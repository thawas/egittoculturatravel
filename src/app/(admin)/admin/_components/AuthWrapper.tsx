
'use client';

import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader } from 'lucide-react';
import AdminNav from './AdminNav';
import { doc, getDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/client';
import { UserProfile, Role } from '@/lib/definitions';
import { mapAndSerialize, saveUserClient } from '@/lib/client-data';
import { allAdminSections } from '../roles/_components/RoleForm';

const SUPER_ADMIN_EMAIL = 'thawas@gmail.com';

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
    const { user, loading: authLoading } = useFirebase();
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [loading, setLoading] = useState(true);
    const [permissions, setPermissions] = useState<string[]>([]);
    const [isSuperAdmin, setIsSuperAdmin] = useState(false);
    const [profile, setProfile] = useState<UserProfile | null>(null);

    useEffect(() => {
        const checkAuthAndPermissions = async () => {
            if (authLoading) {
                return; // Wait for Firebase to determine auth state
            }

            if (!user) {
                setIsAuthorized(false);
                setLoading(false);
                router.replace('/admin/login');
                return;
            }

            // User is logged in, now check their profile and permissions
            setLoading(true);
            try {
                const isUserSuperAdmin = user.email === SUPER_ADMIN_EMAIL;
                setIsSuperAdmin(isUserSuperAdmin);

                const userDocRef = doc(firestore, 'users', user.uid);
                const userDocSnap = await getDoc(userDocRef);
                
                let userProfile: UserProfile;

                if (userDocSnap.exists()) {
                    userProfile = mapAndSerialize<UserProfile>(userDocSnap as any);
                } else {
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

                const roleId = userProfile.roleId || (isUserSuperAdmin ? 'admin' : 'customer');
                let currentPermissions: string[] = [];
                let hasAdminAccess = false;
                
                if (isUserSuperAdmin) {
                    currentPermissions = allAdminSections.map(s => s.id);
                    hasAdminAccess = true;
                } else if (roleId !== 'customer') {
                    const roleDocRef = doc(firestore, 'roles', roleId);
                    const roleDocSnap = await getDoc(roleDocRef);
                    if (roleDocSnap.exists()) {
                        const roleData = roleDocSnap.data() as Role;
                        if (roleData.isActive) {
                            currentPermissions = roleData.permissions || [];
                            hasAdminAccess = currentPermissions.length > 0;
                        }
                    }
                }
                
                setPermissions(currentPermissions);
                setIsAuthorized(hasAdminAccess);

                if (!hasAdminAccess) {
                    router.replace('/admin/not-authorized');
                }

            } catch (error) {
                console.error("Authorization check failed:", error);
                setIsAuthorized(false);
            } finally {
                setLoading(false);
            }
        };

        checkAuthAndPermissions();
    }, [user, authLoading, router]);
    

    // This is the main loading gate. It shows a loader if Firebase is authenticating OR if we are fetching user permissions.
    if (loading) {
        return (
            <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
                <Loader className="h-8 w-8 animate-spin" />
                <p className="text-lg text-muted-foreground">Loading Admin Panel...</p>
            </div>
        );
    }
    
    // After loading, if the user is authorized, render the admin layout.
    // If not, the useEffect above will have already initiated a redirect, so we can show a loader while that happens.
    if (isAuthorized) {
        return (
            <div className="flex h-screen">
                <div className="w-[280px] h-screen flex-shrink-0 border-r bg-muted/40">
                    <AdminNav />
                </div>
                <main className="flex-grow overflow-y-auto h-screen">
                    {children}
                </main>
            </div>
        );
    }
    
    // This state is reached if loading is false but authorization is not yet granted,
    // or a redirect is in progress.
    return (
        <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
            <Loader className="h-8 w-8 animate-spin" />
            <p className="text-lg text-muted-foreground">Redirecting...</p>
        </div>
    );
}
