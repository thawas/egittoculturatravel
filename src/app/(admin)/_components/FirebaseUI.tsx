
'use client';
import { useEffect, useRef } from 'react';
import { Auth, GoogleAuthProvider, EmailAuthProvider, UserCredential } from 'firebase/auth';
import * as firebaseui from 'firebaseui';
import { setUserRole } from '@/lib/actions';
import { getCountFromServer, collection, getFirestore } from 'firebase/firestore';
import { useFirebase } from '@/firebase/provider';
import { toast } from '@/hooks/use-toast';
import { app } from '@/firebase/client';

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
        // Get firestore instance inside the callback
        const firestore = getFirestore(app);
        if (authResult.additionalUserInfo?.isNewUser) {
            try {
                const usersCollection = collection(firestore, 'users');
                const snapshot = await getCountFromServer(usersCollection);
                const userCount = snapshot.data().count;

                if (userCount === 0) { // Only the very first user
                    await setUserRole(authResult.user.uid, 'admin');
                    toast({
                        title: 'Admin Account Created',
                        description: 'You have been assigned the admin role as the first user.',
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
    ui.start(uiContainerRef.current, uiConfig);
    
    // Cleanup function
    return () => {
        // It's better to manage the instance manually to avoid issues
        // ui.delete(); 
    };

  }, [auth]); // Depend only on auth

  return <div ref={uiContainerRef} className="w-full min-h-[200px]" />;
};

export default FirebaseUI;
