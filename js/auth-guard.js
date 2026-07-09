import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
import { auth } from "./firebase-init.js";

// Local development fallback routing.
// When served from 127.0.0.1 / localhost the OAuth authority still resolves to
// the Firebase project (authDomain), but the fallback redirect targets below
// keep the user on the local origin instead of a deployed domain.
const LOCAL_HOSTS = ["127.0.0.1", "localhost"];
const isLocalDev = LOCAL_HOSTS.includes(window.location.hostname);
const LOGIN_ROUTE = "/index.html";
const FALLBACK_LOGIN_ROUTE = isLocalDev ? "/index.html" : "/index.html";

const protectedPaths = [
  "/dashboard/",
  "/events/",
  "/consultations/",
  "/resources/",
  "/reports/",
  "/announcements/",
  "/chat/",
  "/profile/",
  "/contact/"
];

const currentPath = window.location.pathname.replace(/\\/g, "/");
const isProtected = protectedPaths.some((path) => currentPath.includes(path));

if (isProtected) {
  onAuthStateChanged(auth, (user) => {
    if (!user) {
      window.location.replace(isLocalDev ? LOGIN_ROUTE : FALLBACK_LOGIN_ROUTE);
    }
  });
}
