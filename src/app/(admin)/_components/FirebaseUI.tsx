
'use client';
import { useEffect, useRef } from 'react';
import { Auth, GoogleAuthProvider, EmailAuthProvider, UserCredential } from 'firebase/auth';
import * as firebaseui from 'firebaseui';
import { setUserRole } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';

interface FirebaseUIProps {
    auth: Auth;
}

const FirebaseUI = ({ auth }: FirebaseUIProps) => {
  const uiContainerRef = useRef<HTMLDivElement>(null);
  // No need for a separate ref for the instance, as getInstance() handles it.

  useEffect(() => {
    if (!auth || !uiContainerRef.current) {
      return;
    }

    // Get the singleton AuthUI instance, or create it if it doesn't exist.
    // This is the recommended way to prevent the "instance already exists" error.
    const ui = firebaseui.auth.AuthUI.getInstance() || new firebaseui.auth.AuthUI(auth);

    const handleSignInSuccess = async (authResult: UserCredential, redirectUrl?: string | undefined) => {
        // This callback runs after a successful sign-in.
        if (authResult.additionalUserInfo?.isNewUser) {
            try {
                // Call the server action to securely check if this is the first user
                // and assign the 'admin' role if so.
                const isAdmin = await setUserRole(authResult.user.uid);
                if (isAdmin) {
                    toast({
                        title: 'Admin Account Created',
                        description: 'You have been assigned the admin role as the first user.',
                    });
                }
            } catch (error) {
                console.error("Error setting initial admin role:", error);
                 toast({
                    variant: 'destructive',
                    title: 'Error during setup',
                    description: (error as Error).message || 'Could not set initial admin role.',
                });
            }
        }
        // Return false to prevent the FirebaseUI widget from automatically redirecting.
        // The redirect is handled by the onAuthStateChanged listener in the AdminLayout.
        return false; 
    };

    const uiConfig: firebaseui.auth.Config = {
        signInFlow: 'popup',
        signInOptions: [
            GoogleAuthProvider.PROVIDER_ID,
            EmailAuthProvider.PROVIDER_ID,
        ],
        callbacks: {
            signInSuccessWithAuthResult: handleSignInSuccess,
        },
    };
    
    // Start the FirebaseUI widget.
    ui.start(uiContainerRef.current, uiConfig);
    
    // Cleanup function to reset the widget when the component unmounts.
    return () => {
        ui.reset();
    };

  }, [auth]); // The effect should only re-run if the auth object itself changes.

  return <div ref={uiContainerRef} className="w-full min-h-[200px]" />;
};

export default FirebaseUI;
