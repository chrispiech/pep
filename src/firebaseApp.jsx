import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "placeholder-key",
  authDomain: "localhost",
  projectId: "pep-standalone",
};

// Initialize app
const app = initializeApp(firebaseConfig);
const firestore = getFirestore(app);
const database = getDatabase(app);
const auth = getAuth(app)
const functions = getFunctions(app, "us-central1");
const storage = getStorage(app);

// Connect emulators if running locally
if (import.meta.env.DEV) {
  connectFirestoreEmulator(firestore, "localhost", 8080);
  connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
}

export { app, firestore, database, auth, functions, storage};
//export default firebase;