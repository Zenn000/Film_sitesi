import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAF-eSQlw6WnoACHPnanqFGw0ZUQvOkUw",
  authDomain: "film-puanlama-sitesi.firebaseapp.com",
  projectId: "film-puanlama-sitesi",
  storageBucket: "film-puanlama-sitesi.firebasestorage.app",
  messagingSenderId: "921254939657",
  appId: "1:921254939657:web:9f453d4852ad6183f4bcd8",
  measurementId: "G-PWGJ889RWH"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);