"use client";
import { useEffect, useState } from "react";

const ideas = ["Research my competitors", "Create a 30-day growth plan", "Find potential customers", "Build a marketing strategy"];
const KEY = "founderos.drafts";

export default function QuickCommand() {
  const [text, setText] = useState("");
  const [drafts, setDrafts] = useState<string[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) setDrafts(saved.filter((s): s is string => typeof s === "string"));
    } catch { setError("Saved objectives could not be read."); }
  }, []);
  function save(e: React.FormEvent) {
    e.preventDefault();
    if (text.trim().length < 5) return setError("Describe the objective in at least 5 characters.");
    const next = [text.trim(), ...drafts].slice(0, 5);
    setDrafts(next); setError("");
    sessionStorage.setItem("pendingObjective", text.trim());
    location.href = "/dashboard/command";
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { setError("Could not save in this browser."); }
  }
  return (
    <section className="panel">
      <form onSubmit={save}>
        <label htmlFor="cmd" className="sr-only">What would you like to accomplish today?</label>
        <div className="flex gap-2 max-sm:flex-col">
          <input id="cmd" value={text} maxLength={500} onChange={(e) => setText(e.target.value)} placeholder="✦  What would you like to accomplish today?" className="min-w-0 flex-1 !rounded-full !px-5 !py-4" />
          <button className="rounded-full bg-accent px-6 py-3 font-semibold text-bg">Send →</button>
        </div>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {ideas.map((i) => <button key={i} onClick={() => setText(i)} className="rounded-md border border-line px-3 py-1 text-sm text-muted hover:text-ink">{i}</button>)}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-warn">{error}</p>}
      {drafts.length > 0 && (
        <div className="mt-4 text-sm"><p className="text-muted">Recent objectives</p>
          <ul>{drafts.map((d, i) => <li key={i} className="mt-1 break-words">{d}</li>)}</ul></div>
      )}
    </section>
  );
}
