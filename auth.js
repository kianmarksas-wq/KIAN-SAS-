```javascript
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// ========================================
// STRIDE FIREBASE CONFIGURATION
// ========================================

const firebaseConfig = {
  apiKey: "AIzaSyDIR4sbyU-BqgA3OsOH-hE7mYMwcWNtOFE",
  authDomain: "kian-sas.firebaseapp.com",
  projectId: "kian-sas",
  storageBucket: "kian-sas.firebasestorage.app",
  messagingSenderId: "392085565689",
  appId: "1:392085565689:web:a5d62f37c4129886953228",
  measurementId: "G-LLRVP2V91Z"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

// ========================================
// WEBSITE SETTINGS
// ========================================

const LANDING_PAGE =
  "https://sites.google.com/view/kianmarksas/home";

// ========================================
// PAGE ELEMENTS
// ========================================

const authForm = document.getElementById("authForm");

const signupTab = document.getElementById("signupTab");
const signinTab = document.getElementById("signinTab");

const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");

const submitButton = document.getElementById("submitButton");
const googleButton = document.getElementById("googleButton");

const formHeading = document.getElementById("formHeading");
const formSubtitle = document.getElementById("formSubtitle");
const message = document.getElementById("message");

// ========================================
// AUTHENTICATION MODE
// ========================================

let currentMode = "signup";

function showMessage(text) {
  message.textContent = text;
  message.classList.add("show");
}

function hideMessage() {
  message.textContent = "";
  message.classList.remove("show");
}

function setLoading(isLoading, text = "") {
  submitButton.disabled = isLoading;
  googleButton.disabled = isLoading;

  submitButton.textContent = isLoading
    ? text
    : currentMode === "signup"
      ? "CREATE ACCOUNT →"
      : "SIGN IN →";
}

function switchMode(mode) {
  currentMode = mode;
  hideMessage();

  const isSignup = mode === "signup";

  signupTab.classList.toggle("active", isSignup);
  signinTab.classList.toggle("active", !isSignup);

  nameField.style.display = isSignup ? "block" : "none";
  confirmField.style.display = isSignup ? "block" : "none";

  fullName.required = isSignup;
  confirmPassword.required = isSignup;

  formHeading.innerHTML = isSignup
    ? "JOIN THE<br>MOVEMENT."
    : "WELCOME<br>BACK.";

  formSubtitle.textContent = isSignup
    ? "Create your account. Step beyond the ordinary."
    : "Your next move starts here.";

  setLoading(false);
}

signupTab.addEventListener("click", () => {
  switchMode("signup");
});

signinTab.addEventListener("click", () => {
  switchMode("signin");
});

// ========================================
// PASSWORD SHOW / HIDE
// ========================================

document.querySelectorAll(".toggle").forEach(button => {
  button.addEventListener("click", () => {
    const target = document.getElementById(
      button.dataset.target
    );

    if (!target) return;

    const showing = target.type === "text";

    target.type = showing ? "password" : "text";
    button.textContent = showing ? "SHOW" : "HIDE";
  });
});

// ========================================
// FRIENDLY FIREBASE ERRORS
// ========================================

function getFriendlyError(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "An account already exists with this email. Please sign in instead.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must contain at least 6 characters.";

    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password. Please try again.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in window. Allow pop-ups and try again.";

    case "auth/network-request-failed":
      return "Network error. Check your internet connection.";

    case "auth/unauthorized-domain":
      return "This website domain is not authorized in Firebase Authentication.";

    case "auth/too-many-requests":
      return "Too many attempts. Please wait before trying again.";

    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in Firebase.";

    default:
      console.error("Firebase error:", error);
      return "Something went wrong. Please try again.";
  }
}

// ========================================
// EMAIL SIGN UP / SIGN IN
// ========================================

authForm.addEventListener("submit", async event => {
  event.preventDefault();
  hideMessage();

  const userEmail = email.value.trim();
  const userPassword = password.value;

  try {
    setLoading(
      true,
      currentMode === "signup"
        ? "CREATING ACCOUNT..."
        : "SIGNING IN..."
    );

    if (currentMode === "signup") {

      const name = fullName.value.trim();
      const confirm = confirmPassword.value;

      if (!name) {
        throw new Error("Please enter your full name.");
      }

      if (userPassword.length < 6) {
        throw new Error("Your password must contain at least 6 characters.");
      }

      if (userPassword !== confirm) {
        throw new Error("Your passwords do not match.");
      }

      const result = await createUserWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      await updateProfile(result.user, {
        displayName: name
      });

      showMessage("Account created successfully. Redirecting...");

    } else {

      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
