// MODEL (API layer): Firebase Authentication. No React or Redux in here.
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  reauthenticateWithCredential,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "./firebaseService.js";

// Only plain data goes into Redux, not the Firebase user object.
export function toUser(firebaseUser) {
  if (!firebaseUser) return null;
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    name: firebaseUser.displayName || firebaseUser.email.split("@")[0],
  };
}

export async function logIn(email, password) {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return toUser(result.user);
}

// Creates the account and saves the name on it (shown in the sidebar).
export async function signUp(name, email, password) {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(result.user, { displayName: name.trim() });
  return toUser({ ...result.user, displayName: name.trim(), email: result.user.email, uid: result.user.uid });
}

// Firebase only lets you delete an account you logged in to recently, so the user
// confirms with the password first.
export function confirmPassword(password) {
  const user = auth.currentUser;
  return reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
}

// Deletes the signed-in user's login. The saved data is deleted before this (see authModel).
export function deleteAccount() {
  return deleteUser(auth.currentUser);
}

export function logOut() {
  return signOut(auth);
}

export function resetPassword(email) {
  return sendPasswordResetEmail(auth, email.trim());
}

export function listenToAuth(callback) {
  return onAuthStateChanged(auth, (firebaseUser) => callback(toUser(firebaseUser)));
}

// Firebase error codes -> short Swedish messages for the user.
export function authErrorMessage(code) {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Fel e-post eller lösenord.";
    case "auth/email-already-in-use":
      return "Det finns redan ett konto med den e-postadressen.";
    case "auth/weak-password":
      return "Lösenordet måste ha minst 8 tecken.";
    case "auth/requires-recent-login":
      return "Logga in igen innan du raderar kontot.";
    case "auth/invalid-email":
      return "Skriv en giltig e-postadress.";
    case "auth/missing-password":
      return "Skriv ditt lösenord.";
    case "auth/too-many-requests":
      return "För många försök. Vänta en stund och försök igen.";
    case "auth/network-request-failed":
      return "Ingen anslutning. Kontrollera internet och försök igen.";
    case "auth/configuration-not-found":
    case "auth/operation-not-allowed":
      return "Inloggning är inte aktiverad för appen än.";
    default:
      return "Något gick fel. Försök igen.";
  }
}
