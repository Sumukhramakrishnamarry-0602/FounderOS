"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { advance, load, note, steps, store, type Flow, type State } from "@/services/workflows";

export default function WorkflowDetail() {
  const { id } = useParams<{ id: string }>();
  const [flow, setFlow] = useState<Flow | null | undefined>(undefined);
  const [error, setError] = useState("");

  useEffect(() => {
    try { setFlow(load().find((f) => f.id === id) ?? null); } catch { setError("Saved workflow could not be read."); }
  }, [id]);
  useEffect(() => {
    if (!flow) return;
    try { store(load().map((f) => (f.id === flow.id ? flow : f))); } catch { setError("Could not save progress."); }
    if (flow.state !== "PLANNING" && flow.state !== "RUNNING") return;
    const t = setTimeout(() => setFlow(advance(flow)), 1200);
    return () => clearTimeout(t);
  }, [flow]);

  if (flow === undefined) return <p className="text-muted">{error || "Loading…"}</p>;
  if (!flow) return <p>Workflow not found. <Link href="/dashboard/workflows" className="text-accent">Back to Workflows</Link></p>;

  const button = (label: string, state: State, log: string, primary = false, reset = false) => (
    <button onClick={() => setFlow(note(reset ? { ...flow, done: 0 } : flow, state, log))}
      className={`rounded-md border border-accent px-4 py-2 text-sm ${primary ? "bg-accent text-bg" : "text-accent"}`}>{label}</button>
  );
  const s = flow.state;
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link href="/dashboard/workflows" className="text-sm text-accent">Back to Workflows</Link>
      <h1 className="break-words text-2xl font-semibold">{flow.objective}</h1>
      <p className="text-sm text-warn">Simulation only. Nothing is researched, sent or published. {error}</p>
      <p aria-live="polite">Status: <span className="text-accent">{s.replaceAll("_", " ")}</span></p>
      <progress aria-label="Progress" value={flow.done} max={steps.length} className="h-1 w-full accent-accent" />
      <div className="flex flex-wrap gap-2">
        {s === "CREATED" && button("Start workflow", "PLANNING", "Planning started", true)}
        {(s === "CREATED" || s === "PLANNING" || s === "RUNNING") && button("Cancel", "CANCELLED", "Cancelled by you")}
        {(s === "FAILED" || s === "CANCELLED") && button("Retry from start", "PLANNING", "Retried", true, true)}
      </div>
      <ol className="panel space-y-2 text-sm">
        {steps.map(([agent, label], i) => <li key={label} className="flex justify-between gap-3"><span>{label}<span className="block text-muted">{agent}</span></span><span className={i < flow.done ? "text-accent" : "text-muted"}>{i < flow.done ? "Done" : "Pending"}</span></li>)}
      </ol>
      {(s === "REVIEW" || s === "WAITING_FOR_APPROVAL" || s === "COMPLETED") && (
        <section className="panel space-y-3">
          <h2 className="font-medium">Sample report</h2>
          <p className="text-sm text-muted">Placeholder sections: market overview, competitor comparison, opportunities, marketing plan.</p>
          {s === "REVIEW" && <div className="flex flex-wrap gap-2">
            {button("Accept report", "COMPLETED", "Report accepted, no external action", true)}
            {button("Request publishing", "WAITING_FOR_APPROVAL", "Approval requested to publish the plan")}
          </div>}
          {s === "WAITING_FOR_APPROVAL" && <div className="space-y-2 text-sm">
            <p><b>Action:</b> publish the marketing plan.<br /><b>Requested by:</b> Marketing Agent.<br /><b>Reason:</b> demonstrate the approval step.<br /><b>Expected outcome:</b> nothing is published in this demo.</p>
            <div className="flex gap-2">
              {button("Approve", "COMPLETED", "Publishing approved (simulated, nothing published)", true)}
              {button("Reject", "COMPLETED", "Publishing rejected")}
            </div>
          </div>}
        </section>
      )}
      <section className="panel"><h2 className="mb-2 font-medium">Log</h2><ul className="space-y-1 text-sm text-muted">{flow.log.map((l, i) => <li key={i}>{l}</li>)}</ul></section>
    </div>
  );
}
