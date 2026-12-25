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
    setDrafts(next); setText(""); setError("");
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { setError("Could not save in this browser."); }
  }
  return (
    <section className="rounded-xl border border-accent/30 bg-raised p-5 md:p-6">
      <form onSubmit={save}>
        <label htmlFor="cmd" className="text-xl font-medium">What would you like to accomplish today?</label>
        <div className="mt-4 flex gap-2 max-sm:flex-col">
          <input id="cmd" value={text} maxLength={500} onChange={(e) => setText(e.target.value)} placeholder="Grow my agency over the next 30 days" className="min-w-0 flex-1 rounded-md border border-line bg-bg px-4 py-3" />
          <button className="rounded-md bg-accent px-5 py-3 font-medium text-bg">Save objective</button>
        </div>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {ideas.map((i) => <button key={i} onClick={() => setText(i)} className="rounded-md border border-line px-3 py-1 text-sm text-muted hover:text-ink">{i}</button>)}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-warn">{error}</p>}
      {drafts.length > 0 && (
        <div className="mt-4 text-sm"><p className="text-muted">Saved in this browser. Agents have not run these.</p>
          <ul>{drafts.map((d, i) => <li key={i} className="mt-1 break-words">{d}</li>)}</ul></div>
      )}
    </section>
  );
}
