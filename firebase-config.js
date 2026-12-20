// Firebase web config for project study-hub-batch (Spark / no-cost plan).
// Created 19 Dec 2026. This config is public by design (it ships in the page);
// access is controlled by Firestore security rules, not by hiding these values.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBy6JVRSMCg57Ir1Ldl6Q4cK6WFDfTjXYs",
  authDomain: "study-hub-batch.firebaseapp.com",
  projectId: "study-hub-batch",
  storageBucket: "study-hub-batch.firebasestorage.app",
  messagingSenderId: "998068613964",
  appId: "1:998068613964:web:23ea132452c7efa4d815e9"
};

// Owner access: the owner's Firebase uid(s). Fill this after the owner signs in
// once (the console shows the uid under Authentication -> Users).
// This only hides the UI; the real gate is the Firestore rule on /users list.
window.STUDYHUB_OWNER_UIDS = ['4r9bIYNgf5b35FXXPMgkfAgJXMI2'];
