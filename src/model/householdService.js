// MODEL (persistence): households in Firestore. No React or Redux in here.
//   households/{id}                    { code, ownerUid, memberIds: [uid],
//                                        members: { uid: { name, role, color, joined } },
//                                        savings: { "2026-12": { uid: kronor } } }
//   households/{id}/joinRequests/{uid} { uid, name, email, code, status, createdAt }
//                                        status: "pending" | "approved" | "declined"
//   householdCodes/{code}              { householdId }  (to find a household from its code)
import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  increment,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebaseService.js";

const COLORS = ["#2563EB", "#7C3AED", "#0891B2", "#DB2777", "#EA580C"];
export const memberColor = (index) => COLORS[index % COLORS.length];

// A short code that is easy to read out loud, e.g. "ELK-4821".
export const newHouseholdCode = () => `ELK-${Math.floor(1000 + Math.random() * 9000)}`;

const householdRef = (id) => doc(db, "households", id);
const codeRef = (code) => doc(db, "householdCodes", code);
const requestRef = (householdId, uid) => doc(db, "households", householdId, "joinRequests", uid);

// Every user gets an own household (with them as owner) the first time they log in.
// The code is saved in householdCodes too, so that others can find the household.
export async function createHousehold(uid, name) {
  let code = newHouseholdCode();
  for (let tries = 0; tries < 5 && (await getDoc(codeRef(code))).exists(); tries++) code = newHouseholdCode();
  const ref = doc(collection(db, "households"));
  const batch = writeBatch(db);
  batch.set(ref, {
    code,
    ownerUid: uid,
    memberIds: [uid],
    members: { [uid]: { name, role: "owner", color: memberColor(0), joined: Date.now() } },
    createdAt: serverTimestamp(),
  });
  batch.set(codeRef(code), { householdId: ref.id });
  await batch.commit();
  return ref.id;
}

export function listenToHousehold(id, onChange, onError) {
  return onSnapshot(householdRef(id), (snapshot) => onChange(snapshot.exists() ? { id, ...snapshot.data() } : null), onError);
}

// Adds (or with a negative amount removes) what a member saved in a month, e.g. month "2026-12".
export function addHouseholdSaving(householdId, month, uid, amount) {
  return updateDoc(householdRef(householdId), { [`savings.${month}.${uid}`]: increment(amount) });
}

// Takes a member out of a household. If the owner leaves, the member who joined first
// becomes owner. If nobody is left, the household (and its code) is deleted.
export async function leaveHousehold(householdId, uid) {
  const snapshot = await getDoc(householdRef(householdId));
  if (!snapshot.exists()) return;
  const data = snapshot.data();
  const others = Object.entries(data.members ?? {})
    .filter(([id]) => id !== uid)
    .sort((a, b) => (a[1].joined ?? 0) - (b[1].joined ?? 0));
  if (others.length === 0) {
    const batch = writeBatch(db);
    if (data.code) batch.delete(codeRef(data.code));
    batch.delete(householdRef(householdId));
    await batch.commit();
    return;
  }
  const changes = { memberIds: arrayRemove(uid), [`members.${uid}`]: deleteField() };
  if (data.ownerUid === uid) {
    const [newOwner] = others[0];
    changes.ownerUid = newOwner;
    changes[`members.${newOwner}.role`] = "owner";
  }
  await updateDoc(householdRef(householdId), changes);
}

// ---- Joining another household ----

// The household id for a code like "ELK-7730", or null.
export async function findHouseholdByCode(code) {
  const snapshot = await getDoc(codeRef(code));
  return snapshot.exists() ? snapshot.data().householdId : null;
}

// Asks to join: the owner sees the request and approves or declines it.
export function sendJoinRequest(householdId, { uid, name, email, code }) {
  return setDoc(requestRef(householdId, uid), { uid, name, email, code, status: "pending", createdAt: serverTimestamp() });
}

export function deleteJoinRequest(householdId, uid) {
  return deleteDoc(requestRef(householdId, uid));
}

// The user's own request (to see when it is approved or declined).
export function listenToOwnRequest(householdId, uid, onChange, onError) {
  return onSnapshot(
    requestRef(householdId, uid),
    (snapshot) => onChange(snapshot.exists() ? snapshot.data() : null),
    onError
  );
}

// Requests to join the household (for its members).
export function listenToJoinRequests(householdId, onChange, onError) {
  return onSnapshot(
    collection(db, "households", householdId, "joinRequests"),
    (snapshot) =>
      onChange(
        snapshot.docs
          .map((d) => {
            const r = d.data();
            return { uid: d.id, name: r.name, email: r.email, status: r.status, createdAt: r.createdAt?.toMillis?.() ?? Date.now() };
          })
          .filter((r) => r.status === "pending")
          .sort((a, b) => a.createdAt - b.createdAt)
      ),
    onError
  );
}

// Approve: the person becomes a member, and their request is marked approved so that
// their own app can switch household.
export async function approveJoinRequest(householdId, request, memberCount) {
  const batch = writeBatch(db);
  batch.update(householdRef(householdId), {
    memberIds: arrayUnion(request.uid),
    [`members.${request.uid}`]: { name: request.name, role: "member", color: memberColor(memberCount), joined: Date.now() },
  });
  batch.update(requestRef(householdId, request.uid), { status: "approved" });
  await batch.commit();
}

export function declineJoinRequest(householdId, uid) {
  return updateDoc(requestRef(householdId, uid), { status: "declined" });
}

// "Ångra" after approving: the person is taken out of the household again.
// (Their app then gives them an own household again, see storeModel.js.)
export async function undoApprove(householdId, uid) {
  const batch = writeBatch(db);
  batch.update(householdRef(householdId), { memberIds: arrayRemove(uid), [`members.${uid}`]: deleteField() });
  batch.delete(requestRef(householdId, uid));
  await batch.commit();
}
