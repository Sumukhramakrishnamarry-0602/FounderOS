"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { finishStep, load, note, runStep, shareToSlack, steps, store, type Flow, type State } from "@/services/workflows";

export default function WorkflowDetail() {
  const { id } = useParams<{ id: string }>();
  const [flow, setFlow] = useState<Flow | null | undefined>(undefined);
  const [error, setError] = useState("");
  const running = useRef("");

  useEffect(() => {
    try { setFlow(load().find((f) => f.id === id) ?? null); } catch { setError("Saved workflow could not be read."); }
  }, [id]);
  useEffect(() => {
    if (!flow) return;
    try { store(load().map((f) => (f.id === flow.id ? flow : f))); } catch { setError("Could not save progress."); }
    if (flow.state !== "PLANNING" && flow.state !== "RUNNING") return;
    // One request per step, even if React runs this effect twice.
    const step = `${flow.id}:${flow.done}`;
    if (running.current === step || flow.done >= steps.length) return;
    running.current = step;
    const current = (f: Flow | null | undefined) => f && f.id === flow.id && f.done === flow.done && (f.state === "PLANNING" || f.state === "RUNNING");
    runStep(flow)
      .then((out) => setFlow((f) => (current(f) ? finishStep(f!, out) : f)))
      .catch((e: Error) => setFlow((f) => (current(f) ? note(f!, "FAILED", e.message) : f)))
      .finally(() => { running.current = ""; });
  }, [flow]);

  if (flow === undefined) return <p className="text-muted">{error || "Loading…"}</p>;
  if (!flow) return <p>Workflow not found. <Link href="/dashboard/workflows" className="text-accent">Back to Workflows</Link></p>;

  const button = (label: string, state: State, log: string, primary = false) => (
    <button onClick={() => setFlow(note(flow, state, log))}
      className={`rounded-md border border-accent px-4 py-2 text-sm ${primary ? "bg-accent text-bg" : "text-accent"}`}>{label}</button>
  );
  const s = flow.state;
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link href="/dashboard/workflows" className="text-sm text-accent">Back to Workflows</Link>
      <h1 className="break-words text-2xl font-semibold">{flow.objective}</h1>
      <p className="text-sm text-warn">AI drafts without live web research. Each run makes three AI requests. Stay on this page while it runs. {error}</p>
      {s === "FAILED" && <p role="alert" className="text-bad">{flow.log.at(-1)}</p>}
      <p aria-live="polite">Status: <span className="text-accent">{s.replaceAll("_", " ")}</span></p>
      <progress aria-label="Progress" value={flow.done} max={steps.length} className="h-1 w-full accent-accent" />
      <div className="flex flex-wrap gap-2">
        {s === "CREATED" && button("Start workflow", "PLANNING", "Planning started", true)}
        {(s === "CREATED" || s === "PLANNING" || s === "RUNNING") && button("Cancel", "CANCELLED", "Cancelled by you")}
        {(s === "FAILED" || s === "CANCELLED") && button("Resume", "PLANNING", "Resumed", true)}
      </div>
      <ol className="panel space-y-2 text-sm">
        {steps.map(([agent, label], i) => <li key={label} className="flex justify-between gap-3"><span>{label}<span className="block text-muted">{agent}</span></span><span className={i < flow.done ? "text-accent" : "text-muted"}>{i < flow.done ? "Done" : "Pending"}</span></li>)}
      </ol>
      {(s === "REVIEW" || s === "WAITING_FOR_APPROVAL" || s === "COMPLETED") && (
        <section className="panel space-y-3">
          <h2 className="font-medium">Report</h2>
          {!flow.outputs?.length && <p className="text-sm text-muted">This older simulated workflow has no AI report.</p>}
          {flow.outputs?.map((o) => <div key={o.agent}><h3 className="text-sm text-accent">{o.agent} Agent</h3><p className="whitespace-pre-wrap break-words text-sm">{o.text}</p></div>)}
          {s === "REVIEW" && <div className="flex flex-wrap gap-2">
            {button("Accept report", "COMPLETED", "Report accepted, no external action", true)}
            {button("Request Slack share", "WAITING_FOR_APPROVAL", "Approval requested to share on Slack")}
          </div>}
          {s === "WAITING_FOR_APPROVAL" && <div className="space-y-2 text-sm">
            <p><b>Action:</b> post this report to your Slack channel (long reports are shortened).<br /><b>Requested by:</b> you.<br /><b>Expected outcome:</b> everyone in that channel can read it.</p>
            <div className="flex gap-2">
              <button className="rounded-md bg-accent px-4 py-2 text-bg" onClick={() => shareToSlack(flow).then(() => { setError(""); setFlow(note(flow, "COMPLETED", "Approved and posted to Slack")); }).catch((e: Error) => setError(e.message))}>Approve and post</button>
              {button("Reject", "COMPLETED", "Slack share rejected")}
            </div>
          </div>}
        </section>
      )}
      <section className="panel"><h2 className="mb-2 font-medium">Log</h2><ul className="space-y-1 text-sm text-muted">{flow.log.map((l, i) => <li key={i}>{l}</li>)}</ul></section>
    </div>
  );
}
