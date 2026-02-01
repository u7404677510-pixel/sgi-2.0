import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCSA0_OBCbun22r6gYD5rZWvIYWg_J0FTQ",
  authDomain: "joel-sgi-2-0.firebaseapp.com",
  projectId: "joel-sgi-2-0",
  storageBucket: "joel-sgi-2-0.firebasestorage.app",
  messagingSenderId: "918778024628",
  appId: "1:918778024628:web:608b925c6351f34d58bde1",
  measurementId: "G-B3XE0H7847"
};

// Initialize Firebase only if not already initialized
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Firestore
export const db = getFirestore(app);

export default app;
