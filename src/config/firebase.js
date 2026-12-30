import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBIg5wg0uNE7yC4ZglWeL2spyU5b71k_e0",
  authDomain: "bazar-d7fc3.firebaseapp.com",
  projectId: "bazar-d7fc3",
  storageBucket: "bazar-d7fc3.firebasestorage.app",
  messagingSenderId: "863684801525",
  appId: "1:863684801525:web:190eb2caa3491895f9a6bc",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
