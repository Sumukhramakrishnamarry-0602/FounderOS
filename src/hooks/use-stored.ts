"use client";
import { useEffect, useState } from "react";

// Browser storage for demo data. Never overwrites data it could not read.
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    try { const raw = localStorage.getItem(key); if (raw) setValue(JSON.parse(raw)); setReady(true); }
    catch { setError("Saved data could not be read."); }
  }, [key]);
  function save(next: T) {
    if (!ready) return;
    try { localStorage.setItem(key, JSON.stringify(next)); setValue(next); setError(""); }
    catch { setError("Could not save in this browser."); }
  }
  return [value, save, error] as const;
}
