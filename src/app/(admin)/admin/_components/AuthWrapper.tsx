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
import { allAdminSections } from './AdminNav';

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
        if (authLoading) {
            // Wait for firebase to initialize, show loader
            setLoading(true);
            return;
        }

        if (!user) {
            // If no user, not authorized, stop loading, and redirect.
            setIsAuthorized(false);
            setLoading(false);
            router.replace('/admin/login');
            return;
        }

        // If we have a user, fetch their profile and permissions.
        const checkPermissions = async () => {
            try {
                const isUserSuperAdmin = user.email === SUPER_ADMIN_EMAIL;
                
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
                setIsSuperAdmin(isUserSuperAdmin);

                const roleId = userProfile.roleId || (isUserSuperAdmin ? 'admin' : 'customer');
                let currentPermissions: string[] = [];
                let hasAdminAccess = false;
                
                if (isUserSuperAdmin) {
                    currentPermissions = allAdminSections.map(s => s.href);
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
                
                if (hasAdminAccess) {
                    setIsAuthorized(true);
                } else {
                    setIsAuthorized(false);
                    router.replace('/admin/not-authorized');
                }

            } catch (error) {
                console.error("Authorization check failed:", error);
                setIsAuthorized(false);
                router.replace('/admin/not-authorized');
            } finally {
                // All checks are done, stop loading.
                setLoading(false);
            }
        };

        checkPermissions();

    }, [user, authLoading, router]);
    

    if (loading) {
        return (
            <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
                <Loader className="h-8 w-8 animate-spin" />
                <p className="text-lg text-muted-foreground">Loading Admin Panel...</p>
            </div>
        );
    }
    
    if (isAuthorized) {
        return (
            <div className="flex h-screen bg-muted/40">
                <div className="w-full md:w-[280px] h-screen flex-shrink-0 border-r bg-background">
                    <AdminNav permissions={permissions} isSuperAdmin={isSuperAdmin} profile={profile} />
                </div>
                <main className="flex-grow overflow-y-auto h-screen">
                    {children}
                </main>
            </div>
        );
    }
    
    // Fallback for redirecting state
    return (
        <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
            <Loader className="h-8 w-8 animate-spin" />
            <p className="text-lg text-muted-foreground">Redirecting...</p>
        </div>
    );
}
