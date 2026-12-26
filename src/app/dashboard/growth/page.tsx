"use client";
import { useEffect, useState } from "react";
import { reports, tabs, type Tab } from "@/services/reports";

const KEY = "founderos.savedReports";

export default function Growth() {
  const [tab, setTab] = useState<Tab>("Market Research");
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(raw)) setSaved(raw.filter((x): x is string => typeof x === "string"));
    } catch { setError("Saved reports could not be read."); }
  }, []);
  function toggle(id: string) {
    const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { setError("Could not save in this browser."); }
  }
  const q = query.trim().toLowerCase();
  const shown = reports.filter((r) => r.tab === tab && (!savedOnly || saved.includes(r.id)) && [r.title, r.summary, ...r.points].join(" ").toLowerCase().includes(q));
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div><h1 className="text-2xl font-semibold">Growth Hub</h1><p className="text-sm text-warn">Demo reports. These are invented examples, not real research. {error}</p></div>
      <div className="flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm ${tab === t ? "border-accent text-accent" : "border-transparent text-muted"}`}>{t}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input aria-label="Search this tab" placeholder="Search this tab" value={query} onChange={(e) => setQuery(e.target.value)} className="min-w-0 flex-1 rounded-md border border-line bg-surface px-3 py-2" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-accent" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} />Saved only</label>
      </div>
      {shown.length === 0 && <p className="text-muted">No reports match.</p>}
      {shown.map((r) => (
        <article key={r.id} className="panel">
          <h2 className="text-lg font-medium">{r.title}</h2>
          <p className="text-muted">{r.summary}</p>
          <details className="my-3 text-sm"><summary className="cursor-pointer text-accent">Read report</summary><ul className="mt-2 list-disc pl-5">{r.points.map((p) => <li key={p}>{p}</li>)}</ul></details>
          <button aria-pressed={saved.includes(r.id)} onClick={() => toggle(r.id)} className="rounded-md border border-line px-3 py-1 text-sm">{saved.includes(r.id) ? "Saved (click to remove)" : "Save report"}</button>
        </article>
      ))}
    </div>
  );
}
