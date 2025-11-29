
'use client';

import { useEffect, useState } from 'react';
import { errorEmitter } from '@/lib/error-emitter';
import { FirestorePermissionError } from '@/lib/errors';
import { getAuth } from 'firebase/auth';
import { auth } from '@/firebase/client';
import { NextRequest } from 'next/server';

function isRunningInNode() {
  return typeof window === 'undefined';
}

function getRequestPath(request: NextRequest) {
  return request.nextUrl.pathname;
}

export default function FirebaseErrorListener() {
  const [error, setError] = useState<FirestorePermissionError | null>(null);

  useEffect(() => {
    const handleError = (e: FirestorePermissionError) => {
      setError(e);
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, []);

  if (error) {
    const contextualError = new Error(
      `Firestore Security Rules Denied Request
      
      --------------------------------------------------
      
      An operation was blocked by your security rules. Below is the context of the failed request, which you can use to debug your 'firestore.rules' file.
      
      Rule evaluation context:
      ${JSON.stringify(
        {
          auth: auth.currentUser
            ? {
                uid: auth.currentUser.uid,
                token: {
                  name: auth.currentUser.displayName,
                  email: auth.currentUser.email,
                  email_verified: auth.currentUser.emailVerified,
                },
              }
            : null,
          method: error.context.operation,
          path: error.context.path,
          request: {
            resource: {
              data: error.context.requestResourceData,
            },
          },
        },
        null,
        2
      )}`
    );

    contextualError.name = 'FirestorePermissionError';
    throw contextualError;
  }

  return null;
}
