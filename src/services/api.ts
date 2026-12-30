export async function api(path: string, method = "GET", body?: unknown) {
  const res = await fetch(`/api/v1/${path}`, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(typeof data?.detail === "string" ? data.detail : res.status === 422 ? "Check your details. Passwords need 8 characters." : "Cannot reach the server. Is the backend running?"), { status: res.status });
  return data;
}
export const localKeys = () => Object.keys(localStorage).filter((k) => k.startsWith("founderos."));
export const clearLocal = () => localKeys().forEach((k) => localStorage.removeItem(k));
