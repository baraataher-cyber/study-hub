// Firebase web config for the MNU hub — project study-hub-batch (Spark / no-cost plan).
// Public by design: it ships in the page. Access is controlled by Firestore security
// rules, not by hiding these values.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBy6JVRSMCg57Ir1Ldl6Q4cK6WFDfTjXYs",
  authDomain: "study-hub-batch.firebaseapp.com",
  projectId: "study-hub-batch",
  storageBucket: "study-hub-batch.firebasestorage.app",
  messagingSenderId: "998068613964",
  appId: "1:998068613964:web:23ea132452c7efa4d815e9"
};

// The owner's Firebase uid. This only drives what the page shows; the real gate is
// the same uid hard-coded in the Firestore rules.
window.MNU_OWNER_UIDS = ['4r9bIYNgf5b35FXXPMgkfAgJXMI2'];

// reCAPTCHA Enterprise site key used for App Check on this project.
window.MNU_APPCHECK_KEY = '6LeZ1UsuAAAAAJMBDhZv4U7JbjEPwK1-gMtnj_2J';
