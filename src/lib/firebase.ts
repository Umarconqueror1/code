import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, OAuthProvider } from "firebase/auth";

// Frontend-only build: Firebase is disabled
// These exports exist to prevent import errors in UI components
// but should not be used for actual authentication

const firebaseConfig = {
    apiKey: "disabled",
    authDomain: "disabled",
    projectId: "disabled",
    storageBucket: "disabled",
    messagingSenderId: "disabled",
    appId: "disabled",
};

let app: any;
let auth: any;

try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
} catch (error) {
    console.log("Firebase initialization skipped (frontend-only mode)");
}

export { auth };

export const googleProvider = new GoogleAuthProvider();
export const microsoftProvider = new OAuthProvider('microsoft.com');

googleProvider.setCustomParameters({ prompt: 'select_account' });
microsoftProvider.setCustomParameters({ prompt: 'select_account' });
