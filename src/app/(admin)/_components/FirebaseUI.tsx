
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
    if (!auth || !uiContainerRef.current) {
      return;
    }

    // Get or create a new FirebaseUI instance
    if (!uiInstanceRef.current) {
        uiInstanceRef.current = new firebaseui.auth.AuthUI(auth);
    }
    const ui = uiInstanceRef.current;

    const handleSignInSuccess = async (authResult: UserCredential) => {
        if (authResult.additionalUserInfo?.isNewUser) {
            try {
                const success = await setUserRole(authResult.user.uid, 'admin');
                if (success) {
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
        return false; // Prevent redirect, onAuthStateChanged will handle it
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
    
    // Start the UI
    if (uiContainerRef.current) {
      ui.start(uiContainerRef.current, uiConfig);
    }
    
    // Cleanup function
    return () => {
        // It's better to manage the instance manually to avoid issues
        // ui.delete(); 
    };

  }, [auth]); // Depend only on auth

  return <div ref={uiContainerRef} className="w-full min-h-[200px]" />;
};

export default FirebaseUI;
