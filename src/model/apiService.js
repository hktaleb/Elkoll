// MODEL (API layer): one place that calls a web API and reads the JSON answer.
// Used by pricesService, weatherService and postcodeService so the check is not repeated.
// notFoundValue: what to return when the API answers 404 (e.g. a postcode that does not exist);
// leave it out to treat 404 as an error.
export async function fetchJson(url, apiName, notFoundValue) {
  const response = await fetch(url);
  if (response.status === 404 && notFoundValue !== undefined) return notFoundValue;
  if (!response.ok) throw new Error(`${apiName} answered ${response.status}`);
  return response.json();
}
