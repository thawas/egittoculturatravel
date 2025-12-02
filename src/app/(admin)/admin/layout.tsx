
'use client';

import AuthWrapper from './_components/AuthWrapper';
import { Suspense } from 'react';
import AdminNav from './_components/AdminNav';
import { useFirebase } from '@/firebase';
import { useEffect, useState }from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/client';
import { UserProfile, Role } from '@/lib/definitions';
import { mapAndSerialize, saveUserClient } from '@/lib/client-data';
import { allAdminSections } from './_components/AdminNav';

const SUPER_ADMIN_EMAIL = 'thawas@gmail.com';

// This root layout for the admin section now contains the persistent layout
// and the AuthWrapper to protect its children.
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
    const { user, loading: authLoading } = useFirebase();
    const [permissions, setPermissions] = useState<string[]>([]);
    const [isSuperAdmin, setIsSuperAdmin] = useState(false);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loadingPermissions, setLoadingPermissions] = useState(true);

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            setLoadingPermissions(false);
            setPermissions([]);
            setIsSuperAdmin(false);
            setProfile(null);
            return;
        }

        const checkPermissions = async () => {
            setLoadingPermissions(true);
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
                
                if (isUserSuperAdmin) {
                    currentPermissions = allAdminSections.map(s => s.href);
                } else if (roleId && roleId !== 'customer') {
                    const roleDocRef = doc(firestore, 'roles', roleId);
                    const roleDocSnap = await getDoc(roleDocRef);
                    if (roleDocSnap.exists()) {
                        const roleData = roleDocSnap.data() as Role;
                        if (roleData.isActive) {
                            currentPermissions = roleData.permissions || [];
                        }
                    }
                }
                setPermissions(currentPermissions);
            } catch (error) {
                console.error("Permission check failed:", error);
                setPermissions([]);
            } finally {
                setLoadingPermissions(false);
            }
        };

        checkPermissions();
    }, [user, authLoading]);

  return (
    <AuthWrapper>
      <Suspense fallback={<div>Loading page...</div>}>
         <div className="flex h-screen bg-muted/40">
            <div className="hidden md:block w-[280px] flex-shrink-0 border-r bg-background h-screen">
                <AdminNav permissions={permissions} isSuperAdmin={isSuperAdmin} profile={profile} />
            </div>
            <main className="flex-grow overflow-y-auto h-screen">
                {children}
            </main>
        </div>
      </Suspense>
    </AuthWrapper>
  );
}

