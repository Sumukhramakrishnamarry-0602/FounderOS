"use client";
import { useEffect, useRef, useState } from "react";
import { api, clearLocal, localKeys } from "@/services/api";

// Signed in: loads your data from the server, then saves changes back every second.
const hash = (v: string) => { let h = 0; for (let i = 0; i < v.length; i++) h = (Math.imul(h, 31) + v.charCodeAt(i)) | 0; return `${v.length}:${h}`; };
// Remembers what reached the server, so unsent changes survive a reload.
const synced = (): { owner?: string; keys: Record<string, string> } => { try { return JSON.parse(localStorage.getItem("sync.state") ?? "") ; } catch { return { keys: {} }; } };

export default function Sync({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<"loading" | "user" | "offline">("loading");
  const [error, setError] = useState("");
  const sent = useRef(new Map<string, string>());
  const flush = async () => {
    for (const k of localKeys()) {
      const v = localStorage.getItem(k)!;
      if (sent.current.get(k) === v) continue;
      await api(`data/${k}`, "PUT", { value: v });
      sent.current.set(k, v);
      const state = synced();
      state.keys[k] = hash(v);
      localStorage.setItem("sync.state", JSON.stringify(state));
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
        const before = synced();
        const unsent = before.owner === me.email ? localKeys().filter((k) => hash(localStorage.getItem(k)!) !== before.keys[k]) : [];
        localKeys().filter((k) => !unsent.includes(k)).forEach((k) => localStorage.removeItem(k));
        const keys: Record<string, string> = {};
        Object.entries(data).forEach(([k, v]) => {
          keys[k] = hash(v);
          sent.current.set(k, v);
          if (!unsent.includes(k)) localStorage.setItem(k, v);
        });
        localStorage.setItem("sync.state", JSON.stringify({ owner: me.email, keys }));
        if (!data["founderos.settings"]) localStorage.setItem("founderos.settings", JSON.stringify({ name: me.name, company: me.company, tone: "Concise", notify: true }));
        let busy = false;
        timer = setInterval(async () => {
          if (busy) return;
          busy = true;
          try { await flush(); setError(""); } catch { setError("Changes are not saved to the server yet."); }
          busy = false;
        }, 1000);
        setState("user");
      } catch (e) {
        if ((e as { status?: number }).status === 401) location.href = "/login";
        else if (!stopped) setState("offline");
      }
    })();
    return () => { stopped = true; clearInterval(timer); };
  }, []);
  async function signOut() {
    try { await flush(); await api("auth/logout", "POST"); clearLocal(); localStorage.removeItem("sync.state"); location.href = "/login"; }
    catch { setError("Could not sign out. Check the backend."); }
  }
  if (state === "loading") return <p className="text-muted">Loading your workspace…</p>;
  if (state === "offline") return <p className="text-warn">Cannot reach the server. Start the backend, then refresh.</p>;
  return <>
    <p className="mb-3 text-right text-xs text-muted"><button onClick={signOut} className="underline">Sign out</button> <span className="text-warn">{error}</span></p>
    {children}
  </>;
}
