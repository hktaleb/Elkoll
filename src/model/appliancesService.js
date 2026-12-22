// MODEL (persistence): the user's appliances in Firestore, at users/{uid}/appliances/{id}.
// No React or Redux in here.
import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebaseService.js";

const appliancesOf = (uid) => collection(db, "users", uid, "appliances");

// Live updates: the callback gets the full list every time it changes (also from other devices).
export function listenToAppliances(uid, onChange, onError) {
  const q = query(appliancesOf(uid), orderBy("createdAt"));
  return onSnapshot(
    q,
    (snapshot) =>
      onChange(
        snapshot.docs.map((d) => {
          const a = d.data();
          return { id: d.id, name: a.name, kw: a.kw, hours: a.hours, createdAt: a.createdAt?.toMillis?.() ?? Date.now() };
        })
      ),
    onError
  );
}

// Returns the new appliance's id.
export async function saveAppliance(uid, { name, kw, hours }) {
  const ref = await addDoc(appliancesOf(uid), { name, kw, hours, createdAt: serverTimestamp() });
  return ref.id;
}

// Undo of a removal: puts the appliance back with the same id and place in the list.
export function restoreAppliance(uid, { id, name, kw, hours, createdAt }) {
  return setDoc(doc(db, "users", uid, "appliances", id), { name, kw, hours, createdAt: Timestamp.fromMillis(createdAt) });
}

export function updateAppliance(uid, id, changes) {
  return updateDoc(doc(db, "users", uid, "appliances", id), changes);
}

export function removeAppliance(uid, id) {
  return deleteDoc(doc(db, "users", uid, "appliances", id));
}
