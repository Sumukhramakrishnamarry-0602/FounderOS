"use client";
import { useEffect, useState } from "react";
import { api } from "@/services/api";

export default function Integrations() {
  const [status, setStatus] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState<{ path: string; body: Record<string, unknown> } | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api("integrations").then(setStatus).catch((e: Error) => setMessage(e.message)); }, []);
  function review(path: string, e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMessage("");
    setDraft({ path, body: Object.fromEntries(new FormData(e.currentTarget)) });
  }
  async function send() {
    if (!draft) return;
    setBusy(true);
    try { await api(draft.path, "POST", { ...draft.body, approved: true }); setMessage("Sent."); setDraft(null); }
    catch (e) { setMessage((e as Error).message); }
    setBusy(false);
  }
  const state = (k: string) => <span className="text-sm text-muted">{status[k] ? "Configured" : "Not configured"}</span>;
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Integrations</h1>
      <p className="panel">AI provider {state("ai")}</p>
      {message && <p role="status" className="text-warn">{message}</p>}
      <form onSubmit={(e) => review("slack/send", e)} onChange={() => setDraft(null)} className="panel flex flex-col gap-2">
        <h2>Slack {state("slack")}</h2>
        <textarea name="text" required maxLength={3000} placeholder="Message" aria-label="Slack message" />
        <button className="rounded-full border border-accent py-2 text-accent">Review message</button>
      </form>
      <form onSubmit={(e) => review("gmail/send", e)} onChange={() => setDraft(null)} className="panel flex flex-col gap-2">
        <h2>Gmail {state("gmail")}</h2>
        <input name="to" type="email" required placeholder="To" aria-label="To" />
        <input name="subject" required maxLength={150} placeholder="Subject" aria-label="Subject" />
        <textarea name="text" required maxLength={3000} placeholder="Email text" aria-label="Email text" />
        <button className="rounded-full border border-accent py-2 text-accent">Review email</button>
      </form>
      {draft && <div className="panel space-y-2">
        <h2>Approve sending?</h2>
        {Object.entries(draft.body).map(([k, v]) => <p key={k} className="whitespace-pre-wrap break-words text-sm"><b>{k}:</b> {String(v)}</p>)}
        <button disabled={busy} onClick={send} className="rounded-full bg-accent px-5 py-2 text-bg">Approve and send</button>
        <button onClick={() => setDraft(null)} className="px-4 text-bad">Cancel</button>
      </div>}
      <p className="text-sm text-muted">Google Calendar, Notion, HubSpot, LinkedIn and CRMs are not connected yet.</p>
    </div>
  );
}
