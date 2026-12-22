// MODEL (API layer): Swedish postcode -> place, from Zippopotam.us (free, no key).
// Returns { place, county } or null if the postcode does not exist.
import { fetchJson } from "./apiService.js";
export async function fetchPostcode(postcode) {
  const digits = String(postcode).replace(/\s/g, "");
  const json = await fetchJson(`https://api.zippopotam.us/se/${digits}`, "Postcode API", null);
  const place = json?.places?.[0];
  return place ? { place: place["place name"], county: place.state } : null;
}
