// MODEL (persistence): the user's profile and settings in Firestore, at users/{uid}.
// { name, email, postcode, municipality, zone, threshold, warnExpensive, theme, language, householdId }
import { collection, doc, getDocs, onSnapshot, setDoc, writeBatch } from "firebase/firestore";
import { db } from "./firebaseService.js";

export function listenToProfile(uid, onChange, onError) {
  return onSnapshot(doc(db, "users", uid), (snapshot) => onChange(snapshot.exists() ? snapshot.data() : null), onError);
}

// Saves only the given fields; the rest of the profile is kept.
export function saveProfile(uid, fields) {
  return setDoc(doc(db, "users", uid), fields, { merge: true });
}

// Deletes everything stored under users/{uid}: appliances, runs and the profile itself.
export async function deleteUserData(uid) {
  const batch = writeBatch(db);
  for (const name of ["appliances", "runs"]) {
    const snapshot = await getDocs(collection(db, "users", uid, name));
    snapshot.forEach((d) => batch.delete(d.ref));
  }
  batch.delete(doc(db, "users", uid));
  await batch.commit();
}
