"use client";
import { useEffect, useState } from "react";
import { load, note, shareToSlack, store, type Flow } from "@/services/workflows";

export default function ActivityPage() {
  const [flows, setFlows] = useState<Flow[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { try { setFlows(load()); } catch { setError("Saved workflows could not be read."); } }, []);
  async function decide(id: string, approved: boolean) {
    const flow = flows.find((f) => f.id === id);
    if (approved && flow) {
      try { await shareToSlack(flow); } catch (e) { setError((e as Error).message); return; }
    }
    const next = flows.map((f) => f.id === id ? note(f, "COMPLETED", `Slack share ${approved ? "approved and posted to Slack" : "rejected"}`) : f);
    try { store(next); setFlows(next); } catch { setError("Could not save your decision."); }
  }
  const pending = flows.filter((f) => f.state === "WAITING_FOR_APPROVAL");
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <h1 className="text-2xl font-semibold">Activity &amp; Approvals</h1>
      {error && <p className="text-warn">{error}</p>}
      <h2 className="font-medium">Pending approvals</h2>
      {!pending.length && <p className="text-muted">Nothing needs your approval.</p>}
      {pending.map((f) => <div key={f.id} className="panel space-y-2 text-sm">
        <p><b>Action:</b> post the report for “{f.objective}” to your Slack channel<br /><b>Expected outcome:</b> everyone in that channel can read it</p>
        <div className="flex gap-3"><button className="rounded-md bg-accent px-4 py-2 text-bg" onClick={() => decide(f.id, true)}>Approve</button><button className="text-bad" onClick={() => decide(f.id, false)}>Reject</button></div>
      </div>)}
      <h2 className="font-medium">Timeline</h2>
      {!flows.length && <p className="text-muted">No activity yet. Create a workflow to see it here.</p>}
      {flows.map((f) => <div key={f.id} className="panel text-sm"><h3 className="mb-2 break-words">{f.objective}</h3><ul className="text-muted">{[...f.log].reverse().map((l, i) => <li key={i}>{l}</li>)}</ul></div>)}
    </div>
  );
}
