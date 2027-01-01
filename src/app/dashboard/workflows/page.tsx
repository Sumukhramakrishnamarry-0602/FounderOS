"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { load, note, store, type Flow } from "@/services/workflows";

export default function Workflows() {
  const router = useRouter();
  const [flows, setFlows] = useState<Flow[] | null>(null);
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { try { setFlows(load()); } catch { setError("Saved workflows could not be read."); } }, []);

  function create(e: React.FormEvent) {
    e.preventDefault();
    if (!flows || text.trim().length < 5) return;
    const flow = note({ id: crypto.randomUUID(), objective: text.trim(), state: "CREATED", done: 0, log: [] }, "CREATED", "Workflow created");
    try { store([flow, ...flows]); router.push(`/dashboard/workflows/${flow.id}`); }
    catch { setError("This browser could not save the workflow."); }
  }
  const shown = flows?.filter((f) => f.objective.toLowerCase().includes(query.toLowerCase())) ?? [];
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div><h1 className="text-2xl font-semibold">Workflows</h1><p className="text-muted">Your AI agents work through each objective. You review the result.</p></div>
      <form onSubmit={create} className="panel space-y-3">
        <label htmlFor="obj" className="font-medium">New Business Growth Research</label>
        <div className="flex gap-2 max-sm:flex-col">
          <input id="obj" value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder="Your objective (at least 5 characters)" className="min-w-0 flex-1 rounded-md border border-line bg-bg px-3 py-2" />
          <button disabled={!flows || text.trim().length < 5} className="rounded-md bg-accent px-4 py-2 text-bg disabled:opacity-40">Create workflow</button>
        </div>
      </form>
      {error && <p role="alert" className="text-warn">{error}</p>}
      <input aria-label="Search workflows" placeholder="Search workflows" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full rounded-md border border-line bg-surface px-3 py-2" />
      {!flows ? !error && <p className="text-muted">Loading…</p> : shown.length === 0 ? <p className="text-muted">No workflows found.</p> :
        shown.map((f) => <Link key={f.id} href={`/dashboard/workflows/${f.id}`} className="panel flex flex-wrap justify-between gap-2 hover:border-accent">
          <span className="min-w-0 break-words">{f.objective}</span><span className="text-sm text-accent">{f.state.replaceAll("_", " ")}</span>
        </Link>)}
    </div>
  );
}
