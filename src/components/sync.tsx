"use client";
import { useEffect, useRef, useState } from "react";
import { api, clearLocal, localKeys } from "@/services/api";

// Signed in: loads your data from the server, then saves changes back every second.
export default function Sync({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<"loading" | "user" | "demo">("loading");
  const [error, setError] = useState("");
  const sent = useRef(new Map<string, string>());
  const flush = async () => {
    for (const k of localKeys()) {
      const v = localStorage.getItem(k)!;
      if (sent.current.get(k) === v) continue;
      await api(`data/${k}`, "PUT", { value: v });
      sent.current.set(k, v);
    }
  };
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    let stopped = false;
    (async () => {
      try {
        const me = await api("auth/me");
        const data: Record<string, string> = await api("data");
        if (stopped) return;
        clearLocal();
        Object.entries(data).forEach(([k, v]) => { localStorage.setItem(k, v); sent.current.set(k, v); });
        if (!data["founderos.settings"]) localStorage.setItem("founderos.settings", JSON.stringify({ name: me.name, company: me.company, tone: "Concise", notify: true }));
        let busy = false;
        timer = setInterval(async () => {
          if (busy) return;
          busy = true;
          try { await flush(); setError(""); } catch { setError("Changes are not saved to the server yet."); }
          busy = false;
        }, 1000);
        setState("user");
      } catch { if (!stopped) setState("demo"); }
    })();
    return () => { stopped = true; clearInterval(timer); };
  }, []);
  async function signOut() {
    try { await flush(); await api("auth/logout", "POST"); clearLocal(); location.href = "/login"; }
    catch { setError("Could not sign out. Check the backend."); }
  }
  if (state === "loading") return <p className="text-muted">Loading your workspace…</p>;
  return <>
    <p className="mb-3 text-right text-xs text-muted">{state === "user" ? <button onClick={signOut} className="underline">Sign out</button> : <a href="/login" className="underline">Demo mode (saved in this browser only). Sign in</a>} <span className="text-warn">{error}</span></p>
    {children}
  </>;
}
