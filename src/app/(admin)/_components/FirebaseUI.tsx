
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
  const uiInstanceRef = useRef<firebaseui.auth.AuthUI | null>(null);

  useEffect(() => {
    // Only initialize and start UI if auth is ready and the container is mounted.
    if (!auth || !uiContainerRef.current) {
      return;
    }

    // Get or create a new FirebaseUI instance to prevent re-initialization on re-renders.
    if (!uiInstanceRef.current) {
        uiInstanceRef.current = new firebaseui.auth.AuthUI(auth);
    }
    const ui = uiInstanceRef.current;

    const handleSignInSuccess = async (authResult: UserCredential, redirectUrl?: string | undefined) => {
        // This callback runs after a successful sign-in.
        if (authResult.additionalUserInfo?.isNewUser) {
            try {
                // Call the server action to securely check if this is the first user
                // and assign the 'admin' role if so.
                const isAdmin = await setUserRole(authResult.user.uid, 'admin');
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
    if (uiContainerRef.current) {
      ui.start(uiContainerRef.current, uiConfig);
    }
    
    // Cleanup function to reset the widget when the component unmounts.
    return () => {
        if (uiInstanceRef.current) {
            uiInstanceRef.current.delete();
            uiInstanceRef.current = null;
        }
    };

  }, [auth]); // The effect should only re-run if the auth object itself changes.

  return <div ref={uiContainerRef} className="w-full min-h-[200px]" />;
};

export default FirebaseUI;
