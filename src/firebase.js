import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCFyhX7rYO2rMsJ2YZpqH2PSpLMsgjm7i0",
  authDomain: "bloodlink-8c919.firebaseapp.com",
  projectId: "bloodlink-8c919",
  storageBucket: "bloodlink-8c919.firebasestorage.app",
  messagingSenderId: "838607861529",
  appId: "1:838607861529:web:52a1358f06fd40a6c13788"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
