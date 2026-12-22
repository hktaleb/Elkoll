// MODEL (persistence): Firebase setup for the project elkoll-73ca6.
// The web config is public by design (it only identifies the project);
// access is controlled by Firebase Auth and the security rules.
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBE1qLnNnRXLJkgNVFiYKVsP_KdM-lEkQs",
  authDomain: "elkoll-73ca6.firebaseapp.com",
  projectId: "elkoll-73ca6",
  storageBucket: "elkoll-73ca6.firebasestorage.app",
  messagingSenderId: "496725622807",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
