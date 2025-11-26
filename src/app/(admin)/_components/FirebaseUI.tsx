
'use client';
import { useEffect, useRef } from 'react';
import { Auth, GoogleAuthProvider, EmailAuthProvider } from 'firebase/auth';
import 'firebaseui/dist/firebaseui.css'; // Import the CSS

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
                // Do not allow new users to register.
                requireDisplayName: true,
                disableSignUp: {
                  status: true
                }
              }
          ],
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
