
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
  const { firestore } = useFirebase();

  useEffect(() => {
    if (!auth || !firestore) {
      return;
    }

    if (!uiContainerRef.current) {
        return;
    }

    const handleSignInSuccess = async (authResult: UserCredential) => {
        if (authResult.additionalUserInfo?.isNewUser) {
            try {
                const usersCollection = collection(firestore, 'users');
                const snapshot = await getCountFromServer(usersCollection);
                const userCount = snapshot.data().count;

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
        return false; // Prevent redirect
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
    let ui = firebaseui.auth.AuthUI.getInstance();
    if (!ui) {
      ui = new firebaseui.auth.AuthUI(auth);
    }
    
    // Start the UI
    if (uiContainerRef.current) {
        ui.start(uiContainerRef.current, uiConfig);
    }
    
    return () => {
        ui?.delete();
    };

  }, [auth, firestore]); // Depend only on auth and firestore

  return <div ref={uiContainerRef} className="w-full min-h-[200px]" />;
};

export default FirebaseUI;
