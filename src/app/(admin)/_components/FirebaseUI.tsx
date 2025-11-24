
'use client';
import { useEffect, useRef } from 'react';
import { Auth, GoogleAuthProvider, EmailAuthProvider } from 'firebase/auth';
import * as firebaseui from 'firebaseui';
import 'firebaseui/dist/firebaseui.css'; // Import the CSS

// This component is safe to be a client component because firebaseui is designed for the client.
interface FirebaseUIProps {
    auth: Auth;
}

const FirebaseUI = ({ auth }: FirebaseUIProps) => {
  const uiContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!auth || !uiContainerRef.current) {
      return;
    }

    // Get or create a new FirebaseUI instance
    const ui = firebaseui.auth.AuthUI.getInstance() || new firebaseui.auth.AuthUI(auth);

    const uiConfig: firebaseui.auth.Config = {
        signInFlow: 'popup',
        signInOptions: [
            GoogleAuthProvider.PROVIDER_ID,
            EmailAuthProvider.PROVIDER_ID,
        ],
        signInSuccessUrl: '/admin', // Redirect to admin dashboard on success
    };
    
    // Start the FirebaseUI widget.
    ui.start(uiContainerRef.current, uiConfig);
    
    // Cleanup function to reset the widget when the component unmounts.
    return () => {
        try {
            ui.reset();
        } catch (e) {
            console.error("Error resetting FirebaseUI", e);
        }
    };

  }, [auth]);

  return <div ref={uiContainerRef} className="w-full" />;
};

export default FirebaseUI;
