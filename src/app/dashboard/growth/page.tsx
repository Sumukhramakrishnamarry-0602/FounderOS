"use client";
import Link from "next/link";
import { useState } from "react";
import { useStored } from "@/hooks/use-stored";
import type { Report } from "@/services/command";
import type { Flow } from "@/services/workflows";
import { agentFor, tabs, type Tab } from "@/services/reports";

type Chat = { turns: { id: string; report?: Report }[] };

export default function Growth() {
  const [tab, setTab] = useState<Tab>("Market Research");
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [chats, , chatError] = useStored<Chat[]>("founderos.chats", []);
  const [saved, save, saveError] = useStored<string[]>("founderos.savedReports", []);

  const [flows] = useStored<Flow[]>("founderos.workflows", []);
  const fromFlows = [...flows].reverse().map((f) => ({ id: f.id, report: { title: f.objective, sections: (f.outputs ?? []).map((o) => ({ agent: o.agent, points: o.text.split("\n").filter(Boolean) })) } }));

  const q = query.trim().toLowerCase();
  const shown = chats
    .flatMap((c) => c.turns)
    .concat(fromFlows)
    .flatMap((t) => {
      // Skip the old mock outlines.
      if (!t.report || t.report.title.startsWith("Sample outline")) return [];
      const section = t.report.sections.find((s) => s.agent === agentFor[tab]);
      return section ? [{ id: `${t.id}:${section.agent}`, title: t.report.title, agent: section.agent, points: section.points }] : [];
    })
    .reverse()
    .filter((r) => (!savedOnly || saved.includes(r.id)) && [r.title, ...r.points].join(" ").toLowerCase().includes(q));

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div><h1 className="text-2xl font-semibold">Growth Hub</h1><p className="text-sm text-muted">AI drafts from your Command Center and workflow runs. Check facts before using them. <span className="text-warn">{chatError || saveError}</span></p></div>
      <div className="flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm ${tab === t ? "border-accent text-accent" : "border-transparent text-muted"}`}>{t}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input aria-label="Search this tab" placeholder="Search this tab" value={query} onChange={(e) => setQuery(e.target.value)} className="min-w-0 flex-1" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-accent" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} />Starred only</label>
      </div>
      {shown.length === 0 && <p className="panel text-muted">{tab === "Campaigns" ? "No agent creates campaigns yet." : <>No reports to show. <Link href="/dashboard/command" className="text-accent">Run an objective</Link></>}</p>}
      {shown.map((r) => (
        <article key={r.id} className="panel">
          <h2 className="break-words text-lg font-medium">{r.title}</h2>
          <p className="text-sm text-accent">{r.agent} Agent</p>
          <details className="my-3 text-sm"><summary className="cursor-pointer">Read report</summary><div className="mt-2 space-y-1">{r.points.map((p, i) => <p key={i}>{p}</p>)}</div></details>
          <button aria-pressed={saved.includes(r.id)} onClick={() => save(saved.includes(r.id) ? saved.filter((x) => x !== r.id) : [...saved, r.id])} className="rounded-md border border-line px-3 py-1 text-sm">{saved.includes(r.id) ? "★ Starred" : "☆ Star"}</button>
        </article>
      ))}
    </div>
  );
}
