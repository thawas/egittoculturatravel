
'use client';
import { useEffect, useRef } from 'react';
import { Auth, GoogleAuthProvider, EmailAuthProvider, UserCredential } from 'firebase/auth';
import * as firebaseui from 'firebaseui';
import { setUserRole } from '@/lib/actions';
import { getCountFromServer, collection } from 'firebase/firestore';
import { useFirebase } from '@/firebase/provider';
import { toast } from '@/hooks/use-toast';

interface FirebaseUIProps {
    auth: Auth;
}

const FirebaseUI = ({ auth }: FirebaseUIProps) => {
  const uiContainerRef = useRef<HTMLDivElement>(null);
  const { firestore, user } = useFirebase();

  useEffect(() => {
    // Do not run the effect if a user is already signed in (they will be redirected)
    // or if the necessary Firebase services aren't ready.
    if (user || !auth || !firestore) {
      return;
    }

    if (!uiContainerRef.current) {
        return;
    }
    
    const handleSignInSuccess = async (authResult: UserCredential, redirectUrl?: string) => {
        // We only care about new users.
        if (authResult.additionalUserInfo?.isNewUser) {
            try {
                const usersCollection = collection(firestore, 'users');
                const snapshot = await getCountFromServer(usersCollection);
                const userCount = snapshot.data().count;

                // If this is the very first user (or the only one so far)
                if (userCount <= 1) {
                    await setUserRole(authResult.user.uid, 'admin');
                    toast({
                        title: 'Admin Account Created',
                        description: 'You have been assigned the admin role.',
                    });
                }
            } catch (error) {
                console.error("Error checking user count or setting role:", error);
                 toast({
                    variant: 'destructive',
                    title: 'Error during setup',
                    description: 'Could not set initial admin role.',
                });
            }
        }
        // Do not redirect. The parent component will handle redirection.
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

    // Get or create a new FirebaseUI instance
    const ui = firebaseui.auth.AuthUI.getInstance() || new firebaseui.auth.AuthUI(auth);
    
    // Start the UI
    if (uiContainerRef.current) {
        ui.start(uiContainerRef.current, uiConfig);
    }
    
    return () => {
        ui.delete();
    };

  }, [auth, firestore, user]);

  return <div ref={uiContainerRef} className="w-full min-h-[200px]" />;
};

export default FirebaseUI;
