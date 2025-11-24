
import * as admin from 'firebase-admin';

// This is the correct way to initialize the Firebase Admin SDK in a Next.js server environment.
// It ensures that the SDK is initialized only once, preventing errors and performance issues.

// The `declare` block is used to extend the global namespace, allowing us to store
// the Firebase Admin app instance on a global variable. This is a robust way to
// ensure the instance is a singleton across server-side renders in development.
declare global {
  // We use `var` here because `let` and `const` have block scope, and we need a global variable.
  // eslint-disable-next-line no-var
  var __firebase_admin_app__: admin.app.App | undefined;
}

function getAdminApp(): admin.app.App {
  // If the app is already initialized, return it.
  if (global.__firebase_admin_app__) {
    return global.__firebase_admin_app__;
  }

  // If the app is not initialized, initialize it.
  // This code will only run once per server instance.
  // The `initializeApp` function will automatically use the Application Default Credentials
  // available in the Google Cloud environment (like Firebase Studio).
  const app = admin.initializeApp({
      credential: admin.credential.applicationDefault(),
  });

  // Store the initialized app on the global object for subsequent calls.
  global.__firebase_admin_app__ = app;

  return app;
}

// Initialize the app and export the services.
const adminApp = getAdminApp();
const adminDb = adminApp.firestore();
const adminAuth = adminApp.auth();

export { adminDb, adminAuth };
