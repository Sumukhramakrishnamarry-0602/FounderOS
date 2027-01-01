"use client";
import { useEffect, useRef, useState } from "react";
import { runObjective, steps, type Report } from "@/services/command";

type Status = "running" | "done" | "failed" | "cancelled";
type Turn = { id: string; objective: string; reply: string; step: number; status: Status; report?: Report; saved?: boolean };
type Chat = { id: string; turns: Turn[] };
const KEY = "founderos.chats";

export default function CommandCenter() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [warning, setWarning] = useState("");
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      const raw: Chat[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      // A run interrupted by leaving the page is shown as cancelled.
      setChats(raw.map((c) => ({ ...c, turns: c.turns.filter((t) => !t.report?.title.startsWith("Sample outline")) })).filter((c) => c.turns.length).map((c) => ({ ...c, turns: c.turns.map((t) => (t.status === "running" ? { ...t, status: "cancelled" } : t)) })));
      setActive(raw[0]?.id ?? null);
      setLoaded(true);
      const pending = sessionStorage.getItem("pendingObjective");
      if (pending) { setInput(pending); sessionStorage.removeItem("pendingObjective"); }
    } catch { setWarning("Saved history could not be read, so new changes will not be saved."); }
    return () => abort.current?.abort();
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify(chats)); } catch { setWarning("This browser could not save history."); }
  }, [chats, loaded]);

  const patch = (chatId: string, turnId: string, fn: (t: Turn) => Turn) =>
    setChats((all) => all.map((c) => (c.id === chatId ? { ...c, turns: c.turns.map((t) => (t.id === turnId ? fn(t) : t)) } : c)));

  async function run(objective: string) {
    if (abort.current) return;
    const chatId = active ?? crypto.randomUUID();
    const turn: Turn = { id: crypto.randomUUID(), objective, reply: "", step: 0, status: "running" };
    setChats((all) => all.some((c) => c.id === chatId)
      ? all.map((c) => (c.id === chatId ? { ...c, turns: [...c.turns, turn] } : c))
      : [{ id: chatId, turns: [turn] }, ...all]);
    setActive(chatId); setInput(""); setBusy(true);
    const controller = new AbortController();
    abort.current = controller;
    try {
      for await (const e of runObjective(objective, controller.signal)) {
        patch(chatId, turn.id, (t) => e.type === "step" ? { ...t, step: e.index }
          : e.type === "text" ? { ...t, reply: t.reply + e.chunk }
          : { ...t, report: e.report, status: "done", step: steps.length });
      }
    } catch (err) {
      patch(chatId, turn.id, (t) => ({ ...t, reply: controller.signal.aborted ? t.reply : (err as Error).message, status: controller.signal.aborted ? "cancelled" : "failed" }));
    } finally { abort.current = null; setBusy(false); }
  }

  const chat = chats.find((c) => c.id === active);
  const last = chat?.turns.at(-1);
  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_300px]">
      <section className="min-w-0 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="mr-auto text-2xl font-semibold">AI Command Center</h1>
          <select aria-label="Conversation history" disabled={busy} value={active ?? ""} onChange={(e) => setActive(e.target.value || null)} className="max-w-52 rounded-md border border-line bg-surface px-2 py-2 text-sm">
            <option value="">New conversation</option>
            {chats.map((c) => <option key={c.id} value={c.id}>{c.turns[0]?.objective}</option>)}
          </select>
          <button disabled={busy} onClick={() => setActive(null)} className="rounded-md border border-accent px-3 py-2 text-sm text-accent disabled:opacity-40">New</button>
        </div>
        <p className="text-sm text-warn">Uses your AI provider. Each run makes three requests and may cost money. {warning}</p>
        {!chat && <p className="panel text-muted">Give FounderOS an objective to start.</p>}
        <div aria-live="polite" className="space-y-5">
          {chat?.turns.map((t) => (
            <article key={t.id} className="space-y-3">
              <p className="ml-auto w-fit max-w-[85%] break-words rounded-lg bg-raised px-4 py-2">{t.objective}</p>
              <p>{t.reply || (t.status === "running" ? <span className="text-muted">Working…</span> : null)}</p>
              {(t.status === "failed" || t.status === "cancelled") && (
                <p className="text-sm text-bad">{t.status === "failed" ? "The run failed." : "Run cancelled."} <button disabled={busy} onClick={() => run(t.objective)} className="underline">Retry</button></p>
              )}
              {t.report && (
                <div className="panel space-y-3">
                  <h2 className="break-words font-medium">{t.report.title}</h2>
                  {t.report.sections.map((s) => <div key={s.agent}><h3 className="text-sm text-accent">{s.agent}</h3><div className="text-sm">{s.points.map((p, i) => <p key={i}>{p}</p>)}</div></div>)}
                  <button aria-pressed={!!t.saved} onClick={() => patch(chat.id, t.id, (x) => ({ ...x, saved: !x.saved }))} className="rounded-md border border-line px-3 py-1 text-sm">{t.saved ? "Saved (click to unsave)" : "Save result"}</button>
                </div>
              )}
            </article>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (input.trim().length >= 5) run(input.trim()); }} className="panel">
          <textarea aria-label="Objective" value={input} onChange={(e) => setInput(e.target.value)} rows={3} maxLength={1000} placeholder="Describe your objective (at least 5 characters)" className="w-full resize-none bg-transparent" />
          <div className="flex justify-end gap-2">
            {busy && <button type="button" onClick={() => abort.current?.abort()} className="rounded-md border border-bad px-4 py-2 text-bad">Cancel run</button>}
            <button disabled={busy || input.trim().length < 5} className="rounded-md bg-accent px-4 py-2 font-medium text-bg disabled:opacity-40">Run objective</button>
          </div>
        </form>
      </section>
      <aside className="panel h-fit">
        <h2 className="mb-2 font-medium">Workflow status</h2>
        {!last ? <p className="text-sm text-muted">No run yet.</p> : <>
          <p className="text-sm capitalize text-accent">{last.status}</p>
          <progress aria-label="Run progress" value={last.step} max={steps.length} className="my-2 h-1 w-full accent-accent" />
          <ol className="space-y-3 text-sm">
            {steps.map((s, i) => <li key={s.label}>{s.agent}<span className="block text-muted">{s.label}: {i < last.step ? "done" : i === last.step ? (last.status === "running" ? "in progress" : last.status) : "not started"}</span></li>)}
          </ol>
        </>}
      </aside>
    </div>
  );
}
