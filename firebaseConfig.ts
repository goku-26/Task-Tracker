import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC9ZpYPIHFL8oV_6-2mVJei0Fzcjf-P8FA",
  authDomain: "task-flow-d1868.firebaseapp.com",
  projectId: "task-flow-d1868",
  storageBucket: "task-flow-d1868.appspot.com",
  messagingSenderId: "228797480585",
  appId: "1:228797480585:web:241262bfc745c20f041058",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
