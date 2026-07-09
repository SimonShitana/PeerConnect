import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyBN4cfbqmFnemrF4j4ICzeM3Rlt9TorXEY",
  authDomain: "peerconnect-a06f4.firebaseapp.com",
  projectId: "peerconnect-a06f4",
  storageBucket: "peerconnect-a06f4.firebasestorage.app",
  messagingSenderId: "259442977638",
  appId: "1:259442977638:web:db2a479e49929d7e47f6a7",
  measurementId: "G-GK41G62ETT"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

window.firebaseConfig = firebaseConfig;
window.firebaseApp = app;
window.firebaseAuth = auth;
window.firebaseDb = db;
window.firebaseStorage = storage;

export { app, auth, db, storage };
