
'use client';
import { useEffect, useRef } from 'react';
import { Auth, GoogleAuthProvider, EmailAuthProvider, type UserCredential } from 'firebase/auth';
import 'firebaseui/dist/firebaseui.css'; // Import the CSS
import { saveUserClient } from '@/lib/client-data';
import { UserProfile } from '@/lib/definitions';

interface FirebaseUIProps {
    auth: Auth;
}

const FirebaseUI = ({ auth }: FirebaseUIProps) => {
  const uiContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!auth || !uiContainerRef.current) {
      return;
    }

    const initFirebaseUI = async () => {
      // Dynamically import firebaseui here
      const firebaseui = await import('firebaseui');
      
      // Get or create a new FirebaseUI instance
      const ui = firebaseui.auth.AuthUI.getInstance() || new firebaseui.auth.AuthUI(auth);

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
            signInSuccessWithAuthResult: function(authResult: UserCredential, redirectUrl?: string) {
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
                // Return true to redirect to signInSuccessUrl
                return true;
            },
          },
          signInSuccessUrl: '/admin', // Redirect to admin dashboard on success
      };
      
      // Start the FirebaseUI widget.
      if (uiContainerRef.current) {
        ui.start(uiContainerRef.current, uiConfig);
      }
    };

    initFirebaseUI();
    
    // Cleanup function to reset the widget when the component unmounts.
    return () => {
        try {
            const ui = require('firebaseui').auth.AuthUI.getInstance();
            if (ui) {
                ui.reset();
            }
        } catch (e) {
            console.error("Error resetting FirebaseUI", e);
        }
    };

  }, [auth]);

  return <div ref={uiContainerRef} className="w-full" />;
};

export default FirebaseUI;
