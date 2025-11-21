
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
  console.log('FirebaseUI: Rendering component.');
  const uiContainerRef = useRef<HTMLDivElement>(null);
  const { firestore } = useFirebase();

  useEffect(() => {
    console.log('FirebaseUI: useEffect is running.');
    if (!auth || !firestore) {
      console.error('FirebaseUI: auth or firestore is missing. Cannot start UI.', { hasAuth: !!auth, hasFirestore: !!firestore });
      return;
    }

    if (!uiContainerRef.current) {
        console.error('FirebaseUI: uiContainerRef is not available. Cannot start UI.');
        return;
    }
    
    console.log('FirebaseUI: All conditions met, preparing to start FirebaseUI.');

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
    console.log('FirebaseUI: Calling ui.start() on container.', uiContainerRef.current);
    ui.start(uiContainerRef.current, uiConfig);
    
    return () => {
        console.log('FirebaseUI: Cleanup - calling ui.delete()');
        ui.delete();
    };

  }, [auth, firestore]);

  console.log('FirebaseUI: Returning JSX.');
  return <div ref={uiContainerRef} className="w-full min-h-[200px]" />;
};

export default FirebaseUI;
