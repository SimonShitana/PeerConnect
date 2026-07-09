import {
  createUserWithEmailAndPassword,
  FacebookAuthProvider,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
import { auth } from "./firebase-init.js";
import { ensureUserProfile } from "./firebase-data.js";

const messageEl = document.getElementById("auth-message");

function setMessage(message, isError = false) {
  if (!messageEl) {
    return;
  }

  messageEl.textContent = message;
  messageEl.style.color = isError ? "#dc2626" : "#0f766e";
}

function redirectToDashboard() {
  window.location.href = "/loading.html";
}

function generateStudentId() {
  const block = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `UNAM-2026-${block}`;
}

const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    try {
      setMessage("Signing you in...");
      await signInWithEmailAndPassword(auth, email, password);
      window.localStorage.setItem("peerconnect-auth", "true");
      redirectToDashboard();
    } catch (error) {
      setMessage(error.message, true);
    }
  });
}

const registerForm = document.getElementById("register-form");
if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const fullName = document.getElementById("register-name").value.trim();
    const course = document.getElementById("register-course").value.trim();
    const year = document.getElementById("register-year").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;

    try {
      setMessage("Creating your account...");
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: fullName });
      await ensureUserProfile(fullName, {
        studentNumber: generateStudentId(),
        course,
        yearOfStudy: year
      });
      window.localStorage.setItem("peerconnect-auth", "true");
      redirectToDashboard();
    } catch (error) {
      setMessage(error.message, true);
    }
  });
}

const googleProvider = new GoogleAuthProvider();
const facebookProvider = new FacebookAuthProvider();

const socialButtons = document.querySelectorAll(".social-btn");
socialButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    const provider = button.dataset.provider === "facebook" ? facebookProvider : googleProvider;
    try {
      setMessage("Opening secure sign-in...");
      await signInWithPopup(auth, provider);
      window.localStorage.setItem("peerconnect-auth", "true");
      redirectToDashboard();
    } catch (error) {
      setMessage(error.message, true);
    }
  });
});

const signOutLinks = document.querySelectorAll("[data-signout]");
signOutLinks.forEach((link) => {
  link.addEventListener("click", async (event) => {
    event.preventDefault();
    try {
      await signOut(auth);
      window.localStorage.removeItem("peerconnect-auth");
      window.location.href = "/index.html";
    } catch (error) {
      console.error(error);
    }
  });
});
