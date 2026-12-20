
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  onAuthStateChanged,
  type User,
} from "firebase/auth";

import { auth } from "./config";

// Register a new user
export async function registerUser(
  name: string,
  email: string,
  password: string
) {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  await updateProfile(userCredential.user, {
    displayName: name.trim(),
  });

  await sendEmailVerification(userCredential.user);

  return userCredential.user;
}

// Login an existing user
export async function loginUser(email: string, password: string) {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  return userCredential.user;
}

// Logout
export async function logoutUser() {
  await signOut(auth);
}

// Send password reset email
export async function resetUserPassword(email: string) {
  await sendPasswordResetEmail(auth, email.trim());
}

// Resend email verification
export async function resendVerificationEmail(user: User) {
  await sendEmailVerification(user);
}

// Monitor authentication state
export function observeAuthState(
  callback: (user: User | null) => void
) {
  return onAuthStateChanged(auth, callback);
}

// Convert Firebase errors into user-friendly messages
export function getAuthErrorMessage(
  error: unknown,
  fallback: string
): string {
  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error
      ? String(error.code)
      : "";

  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email address already exists.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password is too weak. Please choose a stronger password.";

    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "The email or password you entered is incorrect.";

    case "auth/user-disabled":
      return "This account has been disabled. Please contact support.";

    case "auth/too-many-requests":
      return "Too many attempts. Please wait a while and try again.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    case "auth/requires-recent-login":
      return "Please log in again before performing this action.";

    case "auth/operation-not-allowed":
      return "This authentication method is currently unavailable.";

    case "auth/quota-exceeded":
      return "The email service is temporarily unavailable. Please try again later.";

    default:
      return fallback;
  }
}
