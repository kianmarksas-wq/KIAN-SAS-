import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

/* ----------------------------------
   FIREBASE CONFIGURATION
---------------------------------- */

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

/* ----------------------------------
   REDIRECT DESTINATION
---------------------------------- */

const LANDING_PAGE = "https://sites.google.com/view/kianmarksas/home";

/* ----------------------------------
   HTML ELEMENTS
---------------------------------- */

const authForm = document.getElementById("authForm");

const signupTab = document.getElementById("signupTab");
const signinTab = document.getElementById("signinTab");

const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");

const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const submitButton = document.getElementById("submitButton");
const submitText = document.getElementById("submitText");

const googleButton = document.getElementById("googleButton");
const googleText = document.getElementById("googleText");

const formHeading = document.getElementById("formHeading");
const formSubtitle = document.getElementById("formSubtitle");
const authKicker = document.getElementById("authKicker");

const messageBox = document.getElementById("message");

/* ----------------------------------
   AUTHENTICATION MODE
---------------------------------- */

let currentMode = "signup";
let isBusy = false;

/* ----------------------------------
   MESSAGE DISPLAY
---------------------------------- */

function showMessage(message, type = "error") {
  messageBox.textContent = message;
  messageBox.className = "message show";

  if (type === "success") {
    messageBox.classList.add("success");
  }
}

function clearMessage() {
  messageBox.textContent = "";
  messageBox.className = "message";
}

/* ----------------------------------
   BUTTON LOADING STATE
---------------------------------- */

function setLoading(loading, action = "form") {
  isBusy = loading;

  submitButton.disabled = loading;
  googleButton.disabled = loading;

  if (loading) {
    if (action === "google") {
      googleText.textContent = "CONNECTING TO GOOGLE...";
    } else {
      submitText.textContent =
        currentMode === "signup"
          ? "CREATING ACCOUNT..."
          : "SIGNING IN...";
    }
  } else {
    googleText.textContent =
      currentMode === "signup"
        ? "CONTINUE WITH GOOGLE"
        : "SIGN IN WITH GOOGLE";

    submitText.textContent =
      currentMode === "signup"
        ? "CREATE ACCOUNT"
        : "SIGN IN";
  }
}

/* ----------------------------------
   SWITCH SIGN UP / SIGN IN
---------------------------------- */

function switchMode(mode) {
  if (isBusy) return;

  currentMode = mode;
  clearMessage();

  const isSignup = mode === "signup";

  signupTab.classList.toggle("active", isSignup);
  signinTab.classList.toggle("active", !isSignup);

  signupTab.setAttribute("aria-selected", String(isSignup));
  signinTab.setAttribute("aria-selected", String(!isSignup));

  nameField.classList.toggle("hidden", !isSignup);
  confirmField.classList.toggle("hidden", !isSignup);

  fullNameInput.required = isSignup;
  confirmPasswordInput.required = isSignup;

  passwordInput.autocomplete = isSignup
    ? "new-password"
    : "current-password";

  confirmPasswordInput.value = "";

  if (isSignup) {
    authKicker.textContent = "YOUR NEXT MOVE STARTS HERE";
    formHeading.innerHTML = 'CREATE<br>YOUR <span>ACCOUNT.</span>';
    formSubtitle.textContent =
      "Step into the STRIDE community. Create your account and be part of what's next.";

    submitText.textContent = "CREATE ACCOUNT";
  } else {
    authKicker.textContent = "WELCOME BACK TO STRIDE";
    formHeading.innerHTML = 'GOOD TO<br><span>HAVE YOU.</span>';
    formSubtitle.textContent =
      "Sign in to continue your STRIDE experience.";

    submitText.textContent = "SIGN IN";
  }

  googleText.textContent = isSignup
    ? "CONTINUE WITH GOOGLE"
    : "SIGN IN WITH GOOGLE";
}

signupTab.addEventListener("click", () => {
  switchMode("signup");
});

signinTab.addEventListener("click", () => {
  switchMode("signin");
});

/* ----------------------------------
   SHOW / HIDE PASSWORD
---------------------------------- */

document.querySelectorAll(".toggle-password").forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.dataset.target;
    const input = document.getElementById(targetId);

    if (!input) return;

    const isPassword = input.type === "password";

    input.type = isPassword ? "text" : "password";
    button.textContent = isPassword ? "HIDE" : "SHOW";
  });
});

/* ----------------------------------
   FRIENDLY FIREBASE ERROR MESSAGES
---------------------------------- */

function getFriendlyError(error) {
  const code = error?.code || "";

  const errors = {
    "auth/email-already-in-use":
      "An account already exists with this email. Switch to SIGN IN and use your existing account.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password is too weak. Please use at least 6 characters.",

    "auth/invalid-credential":
      "The email or password is incorrect. Please check your details and try again.",

    "auth/user-not-found":
      "No account was found with this email. Please create an account first.",

    "auth/wrong-password":
      "The password is incorrect. Please try again.",

    "auth/user-disabled":
      "This account has been disabled. Please contact the site administrator.",

    "auth/popup-closed-by-user":
      "Google sign-in was closed before completion.",

    "auth/popup-blocked":
      "Your browser blocked the Google sign-in window. Allow pop-ups and try again.",

    "auth/cancelled-popup-request":
      "A Google sign-in request is already in progress.",

    "auth/unauthorized-domain":
      "This website domain is not authorized in Firebase. Add your Vercel domain under Firebase Authentication settings.",

    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase Authentication.",

    "auth/network-request-failed":
      "Network connection failed. Check your internet connection and try again.",

    "auth/too-many-requests":
      "Too many attempts. Please wait a while before trying again.",

    "auth/account-exists-with-different-credential":
      "An account already exists with this email using another sign-in method. Try your original sign-in method."
  };

  return errors[code] ||
    "Something went wrong. Please try again.";
}

/* ----------------------------------
   EMAIL SIGN UP / SIGN IN
---------------------------------- */

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isBusy) return;

  clearMessage();

  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  if (!email || !password) {
    showMessage("Please enter your email address and password.");
    return;
  }

  if (currentMode === "signup") {
    if (!fullName) {
      showMessage("Please enter your full name.");
      fullNameInput.focus();
      return;
    }

    if (password.length < 6) {
      showMessage("Your password must contain at least 6 characters.");
      passwordInput.focus();
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Your passwords do not match. Please try again.");
      confirmPasswordInput.focus();
      return;
    }
  }

  try {
    setLoading(true);

    if (currentMode === "signup") {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(userCredential.user, {
        displayName: fullName
      });

      showMessage("Your STRIDE account has been created. Redirecting...", "success");

    } else {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showMessage("Sign-in successful. Welcome back!", "success");
    }

    setTimeout(() => {
      window.location.replace(LANDING_PAGE);
    }, 900);

  } catch (error) {
    console.error("Email authentication error:", error);

    setLoading(false);
    showMessage(getFriendlyError(error));
  }
});

/* ----------------------------------
   GOOGLE SIGN UP / SIGN IN
---------------------------------- */

googleButton.addEventListener("click", async () => {
  if (isBusy) return;

  clearMessage();

  try {
    setLoading(true, "google");

    await signInWithPopup(auth, googleProvider);

    showMessage("Google authentication successful. Redirecting...", "success");

    setTimeout(() => {
      window.location.replace(LANDING_PAGE);
    }, 900);

  } catch (error) {
    console.error("Google authentication error:", error);

    setLoading(false);
    showMessage(getFriendlyError(error));
  }
});

/* ----------------------------------
   INITIAL MODE
---------------------------------- */

switchMode("signup");
