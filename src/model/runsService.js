// MODEL (persistence): logged appliance runs in Firestore, at users/{uid}/runs/{id},
// and the shared statistics per price area and month, at zoneStats/{zone}_{yyyy-mm}.
// No React or Redux in here.
import {
  Timestamp,
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import { db } from "./firebaseService.js";

// Live list of the user's runs, newest first.
export function listenToRuns(uid, onChange, onError) {
  const q = query(collection(db, "users", uid, "runs"), orderBy("date", "desc"));
  return onSnapshot(
    q,
    (snapshot) =>
      onChange(
        snapshot.docs.map((d) => {
          const r = d.data();
          return {
            id: d.id,
            name: r.name,
            applianceId: r.applianceId ?? null,
            date: r.date?.toMillis?.() ?? Date.now(),
            startHour: r.startHour,
            endHour: r.endHour,
            kwh: r.kwh,
            paid: r.paid,
            saved: r.saved,
            inCheapest: !!r.inCheapest,
          };
        })
      ),
    onError
  );
}

// Live average for everyone in a price area during a month: { users, kwh, paid } or null.
export function listenToZoneStats(zone, month, onChange, onError) {
  return onSnapshot(
    doc(db, "zoneStats", `${zone}_${month}`),
    (snapshot) => {
      if (!snapshot.exists()) return onChange(null);
      const data = snapshot.data();
      return onChange({ users: data.uids?.length ?? data.users ?? 0, kwh: data.kwh ?? 0, paid: data.paid ?? 0 });
    },
    onError
  );
}

// The month document in zoneStats that a run counts towards, e.g. "SE3_2026-12".
const statsDoc = (zone, date) =>
  doc(db, "zoneStats", `${zone}_${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`);

// Saves one run and adds it to the shared statistics for the price area. Returns the run's id.
export async function saveRun(uid, zone, run) {
  const date = new Date(run.date);
  const ref = await addDoc(collection(db, "users", uid, "runs"), { ...run, date: Timestamp.fromDate(date) });
  await setDoc(statsDoc(zone, date), { uids: arrayUnion(uid), kwh: increment(run.kwh), paid: increment(run.paid) }, { merge: true });
  return ref.id;
}

// Undo: removes the run again and takes it out of the shared statistics.
export async function deleteRun(uid, zone, run) {
  await deleteDoc(doc(db, "users", uid, "runs", run.id));
  await setDoc(statsDoc(zone, new Date(run.date)), { kwh: increment(-run.kwh), paid: increment(-run.paid) }, { merge: true });
}
