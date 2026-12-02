// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBNi5fBCTBfAkJ7HdcCPYXEw-n8snIPB60",
  authDomain: "sozlar-4c7f9.firebaseapp.com",
  projectId: "sozlar-4c7f9",
  storageBucket: "sozlar-4c7f9.firebasestorage.app",
  messagingSenderId: "555152989804",
  appId: "1:555152989804:web:a82b496830f596d55bc249",
  measurementId: "G-SKGDZQC8VM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Modern offline persistence — Firebase v9+ usuli
// persistentMultipleTabManager: bir vaqtda bir nechta tab ochiq bo'lganda ham ishlaydi
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});
