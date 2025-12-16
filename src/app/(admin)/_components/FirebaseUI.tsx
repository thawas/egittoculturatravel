
'use client';
import { useEffect, useRef } from 'react';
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

  useEffect(() => {
    if (!auth || !uiContainerRef.current) {
      return;
    }

    let ui: firebaseui.auth.AuthUI;

    const initFirebaseUI = async () => {
      // Dynamically import firebaseui here
      const firebaseuiModule = await import('firebaseui');
      
      // Get or create a new FirebaseUI instance
      ui = firebaseuiModule.auth.AuthUI.getInstance() || new firebaseuiModule.auth.AuthUI(auth);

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
                // If it's a new user, create their profile in Firestore
                if (authResult.additionalUserInfo?.isNewUser) {
                    const user = authResult.user;
                    console.log(`New user signed up: ${user.email}. Creating profile...`);
                    const newUserProfile: UserProfile = {
                        uid: user.uid,
                        email: user.email!,
                        displayName: user.displayName || user.email!,
                        photoURL: user.photoURL || '',
                        roleId: 'customer', // Assign default role
                    };
                    // We save the user but don't wait for it to finish before redirecting
                    saveUserClient(newUserProfile)
                        .then(() => console.log(`Profile created for ${user.email}`))
                        .catch(err => console.error("Failed to create user profile on signup:", err));
                }
                
                // Manually redirect the user to the admin dashboard
                router.push('/admin');

                // Return false to prevent FirebaseUI from trying to redirect.
                return false;
            },
          },
          signInSuccessUrl: '/admin',
      };
      
      // Start the FirebaseUI widget.
      if (uiContainerRef.current) {
        ui.start(uiContainerRef.current, uiConfig);
      }
    };

    initFirebaseUI();

    // Cleanup function
    return () => {
      if (ui) {
        try {
          ui.delete();
        } catch (error) {
            console.error("Error deleting FirebaseUI instance:", error);
        }
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth, router]);

  return <div ref={uiContainerRef} className="w-full" />;
};

export default FirebaseUI;
