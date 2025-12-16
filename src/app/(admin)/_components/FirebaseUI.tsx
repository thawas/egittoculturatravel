
'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Auth, GoogleAuthProvider, EmailAuthProvider } from 'firebase/auth';
import 'firebaseui/dist/firebaseui.css'; // Import the CSS
import { saveUserClient } from '@/lib/client-data';
import { UserProfile } from '@/lib/definitions';
import type firebaseui from 'firebaseui';

interface FirebaseUIProps {
    auth: Auth;
}

const FirebaseUI = ({ auth }: FirebaseUIProps) => {
  const uiContainerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [ui, setUi] = useState<firebaseui.auth.AuthUI | null>(null);

  // Initialize FirebaseUI
  useEffect(() => {
    if (!auth) return;

    // Dynamically import firebaseui to ensure it's client-side only
    import('firebaseui').then(firebaseuiModule => {
      // Get or create a new FirebaseUI instance
      const uiInstance = firebaseuiModule.auth.AuthUI.getInstance() || new firebaseuiModule.auth.AuthUI(auth);
      setUi(uiInstance);
    });
  }, [auth]);

  // Start the UI when the instance and container are ready
  useEffect(() => {
    if (!ui || !uiContainerRef.current) return;

    const uiConfig: firebaseui.auth.Config = {
        signInFlow: 'popup',
        signInOptions: [
            GoogleAuthProvider.PROVIDER_ID,
            {
              provider: EmailAuthProvider.PROVIDER_ID,
              requireDisplayName: true,
            }
        ],
        callbacks: {
          signInSuccessWithAuthResult: (authResult: any, redirectUrl?: string) => {
              if (authResult.additionalUserInfo?.isNewUser) {
                  const user = authResult.user;
                  console.log(`New user signed up: ${user.email}. Creating profile...`);
                  const newUserProfile: UserProfile = {
                      uid: user.uid,
                      email: user.email!,
                      displayName: user.displayName || user.email!,
                      photoURL: user.photoURL || '',
                      roleId: 'customer',
                  };
                  saveUserClient(newUserProfile)
                      .then(() => console.log(`Profile created for ${user.email}`))
                      .catch(err => console.error("Failed to create user profile on signup:", err));
              }
              router.push('/admin');
              return false; // Prevent FirebaseUI from redirecting.
          },
        },
        signInSuccessUrl: '/admin',
    };

    // Ensure we render only if the container is available
    if (uiContainerRef.current) {
        ui.start(uiContainerRef.current, uiConfig);
    }
  }, [ui, router]);

  // Cleanup function to delete the UI instance
  useEffect(() => {
    return () => {
      if (ui) {
        try {
          ui.delete();
        } catch (error) {
            console.error("Error deleting FirebaseUI instance:", error);
        }
      }
    };
  }, [ui]);

  return <div ref={uiContainerRef} className="w-full" />;
};

export default FirebaseUI;
