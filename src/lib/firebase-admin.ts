import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const initializeAdmin = () => {
  const projectId = firebaseConfig.projectId;
  
  // If the default app exists, check its project ID
  if (admin.apps.length > 0) {
    const defaultApp = admin.app();
    if (defaultApp.options.projectId === projectId) {
      return defaultApp;
    }
    // If it's the wrong project, we might need to delete it or use a named app
    // Deleting the default app can be risky, so let's try to use a named app first
    // and then make it the default if possible? No, just use named app.
  }

  const serviceAccountVar = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  
  try {
    // Try initializing with service account if it looks like JSON
    if (serviceAccountVar && serviceAccountVar.trim().startsWith('{')) {
      const serviceAccount = JSON.parse(serviceAccountVar);
      if (serviceAccount.project_id) {
        return admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          projectId: serviceAccount.project_id
        });
      }
    }
  } catch (e) {
    console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON", e);
  }

  // In Cloud Run, initializeApp() with no args uses ADC and picks up PROJECT_ID
  try {
    console.log(`[FIREBASE ADMIN] Initializing default app with project ID: ${projectId}`);
    if (admin.apps.length > 0) {
      const existingApp = admin.app();
      if (existingApp.options.projectId === projectId) return existingApp;
      // If wrong project, we MUST use a named app
      return admin.initializeApp({ projectId }, `pachanova-${Date.now()}`);
    }
    return admin.initializeApp({ projectId });
  } catch (e) {
    console.error("Failed to initialize Firebase Admin with explicit project ID", e);
    // Fallback to no-args if explicit fails
    try {
      if (admin.apps.length > 0) return admin.app();
      return admin.initializeApp();
    } catch (finalError) {
      console.error("Critical: All Firebase Admin initialization attempts failed", finalError);
      return null;
    }
  }
};

const app = initializeAdmin();

// Use getFirestore to specify the databaseId
// If the ID is '(default)' or not provided, use the default database
export const adminDb = app 
  ? (firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
      ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
      : getFirestore(app))
  : null;
export const adminAuth = app ? app.auth() : null;
export default admin;


