// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD1DDxJB-KVUk22OkAeP-lhaq7oy1hRH-A",
  authDomain: "wasemeshi-63a42.firebaseapp.com",
  projectId: "wasemeshi-63a42",
  storageBucket: "wasemeshi-63a42.firebasestorage.app",
  messagingSenderId: "523248222483",
  appId: "1:523248222483:web:d4fbe74f807f1a7a939ae6",
  measurementId: "G-Y2WHP4C18M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { app, db };
