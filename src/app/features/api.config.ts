// Change the port to the one shown when you run the API (Properties/launchSettings.json)
// export const API_URL = 'https://localhost:7126/api';
export const API_URL = 'http://localhost:5081/api';

/** Turns any HTTP error into a readable message for toastr */
export function errMsg(err: any): string {
  if (err?.status === 0) return 'Cannot reach the server. Is the API running?';
  const e = err?.error;
  if (typeof e === 'string' && e) return e;
  if (e?.message) return e.message;
  if (e?.errors) {
    const first = Object.values(e.errors as Record<string, string[]>)[0];
    if (first?.length) return first[0];
  }
  return 'Something went wrong. Please try again.';
}