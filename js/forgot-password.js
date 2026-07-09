import { sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
import { auth } from "./firebase-init.js";

const messageEl = document.getElementById("auth-message");

function setMessage(message, isError = false) {
  if (!messageEl) {
    return;
  }
  messageEl.textContent = message;
  messageEl.style.color = isError ? "#dc2626" : "#0f766e";
}

const resetForm = document.getElementById("reset-form");
if (resetForm) {
  resetForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("reset-email").value.trim();
    if (!email) {
      setMessage("Please enter your email address.", true);
      return;
    }

    try {
      setMessage("Sending recovery link...");
      await sendPasswordResetEmail(auth, email);
      setMessage("Recovery instructions sent. Check your inbox.");
      resetForm.reset();
    } catch (error) {
      setMessage(error.message, true);
    }
  });
}
