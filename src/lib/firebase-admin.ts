import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const initializeAdmin = () => {
  const projectId = firebaseConfig.projectId;
  
  if (admin.apps.length === 0) {
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    let credential;
    
    if (serviceAccount) {
      try {
        const sa = JSON.parse(serviceAccount);
        credential = admin.credential.cert(sa);
        console.log(`[FIREBASE ADMIN] Initializing with Service Account for project: ${sa.project_id || projectId}`);
      } catch (e) {
        console.warn(`[FIREBASE ADMIN] Failed to parse service account JSON, falling back to applicationDefault. Error: ${e instanceof Error ? e.message : String(e)}`);
        credential = admin.credential.applicationDefault();
      }
    } else {
      console.log(`[FIREBASE ADMIN] No service account found in env, using applicationDefault for project: ${projectId}`);
      credential = admin.credential.applicationDefault();
    }

    return admin.initializeApp({
      projectId: projectId,
      credential: credential
    });
  }
  
  return admin.app();
};

const app = initializeAdmin();

// Use getFirestore to specify the databaseId
export const adminDb = (firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)')
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

export const adminAuth = admin.auth(app);
export default admin;


