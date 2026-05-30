import { App, cert, getApps, initializeApp } from "firebase-admin/app";
import { Auth, getAuth } from "firebase-admin/auth";
import { Firestore, getFirestore } from "firebase-admin/firestore";
import { env } from "../config/env.js";

let firebaseApp: App | null = null;
let firestore: Firestore | null = null;
let auth: Auth | null = null;

const hasFirebaseCredentials =
  Boolean(env.firebaseProjectId) &&
  Boolean(env.firebaseClientEmail) &&
  Boolean(env.firebasePrivateKey);

if (hasFirebaseCredentials) {
  firebaseApp =
    getApps()[0] ??
    initializeApp({
      credential: cert({
        projectId: env.firebaseProjectId,
        clientEmail: env.firebaseClientEmail,
        privateKey: env.firebasePrivateKey
      })
    });

  firestore = getFirestore(firebaseApp, "default");
  auth = getAuth(firebaseApp);
}

export const firebase = {
  app: firebaseApp,
  db: firestore,
  auth,
  configured: hasFirebaseCredentials
};

