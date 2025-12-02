
'use client';

import { Suspense, useEffect, useState } from 'react';
import AdminNav from './_components/AdminNav';
import { useFirebase } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/client';
import { UserProfile, Role } from '@/lib/definitions';
import { mapAndSerialize, saveUserClient } from '@/lib/client-data';
import { allAdminSections } from './_components/AdminNav';
import { Loader } from 'lucide-react';
import { usePathname } from 'next/navigation';
import AuthWrapper from './_components/AuthWrapper';

const SUPER_ADMIN_EMAIL = 'thawas@gmail.com';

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
  const pathname = usePathname();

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
          // If profile doesn't exist, create it.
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
        
        if (isUserSuperAdmin) {
            // Super admin gets all permissions
            currentPermissions = allAdminSections.map(s => s.href);
        } else {
            const roleId = userProfile.roleId;
            if (roleId && roleId !== 'customer') {
                const roleDocRef = doc(firestore, 'roles', roleId);
                const roleDocSnap = await getDoc(roleDocRef);
                if (roleDocSnap.exists()) {
                    const roleData = roleDocSnap.data() as Role;
                    if (roleData.isActive) {
                        currentPermissions = roleData.permissions || [];
                    }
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
      <div className="admin-panel flex h-screen bg-muted/40">
        <div className="hidden md:block w-[280px] flex-shrink-0 border-r bg-background h-screen">
          <AdminNav permissions={permissions} isSuperAdmin={isSuperAdmin} profile={profile} />
        </div>
        <main className="flex-grow overflow-y-auto h-screen">
          {(authLoading || loadingPermissions) && !children ? (
             <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
                <Loader className="h-8 w-8 animate-spin" />
             </div>
          ) : (
             <Suspense fallback={
                <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
                  <Loader className="h-8 w-8 animate-spin" />
                </div>
              }>
                {children}
            </Suspense>
          )}
        </main>
      </div>
    </AuthWrapper>
  );
}
