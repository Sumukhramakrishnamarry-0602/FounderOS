"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStored } from "@/hooks/use-stored";
import { api } from "@/services/api";
import { external, type AgentDef } from "@/services/agents";

const tabs = ["Overview", "Chat", "Tasks", "Knowledge", "Tools & Permissions", "Execution History"] as const;
type Data = { talk: { q: string; a: string }[]; notes: string[]; off: string[] };
const empty: Data = { talk: [], notes: [], off: [] };

export default function AgentWorkspace({ agent }: { agent: AgentDef }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Overview");
  const [data, setData] = useState<Data>(empty);
  const [text, setText] = useState("");
  const [warning, setWarning] = useState("");
  const key = `founderos.agent.${agent.id}`;
  const [busy, setBusy] = useState(false);
  const [tasks] = useStored<{ id: string; title: string; status: string; agent: string }[]>("founderos.tasks", []);
  const short = agent.name.split(" ")[0];
  const mine = tasks.filter((t) => t.agent === short);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    setBusy(true); setWarning("");
    const context = [localStorage.getItem("founderos.memory")?.slice(0, 5000), ...data.notes, ...data.talk.slice(-4).map((m) => `User: ${m.q}\nYou: ${m.a}`)].join("\n").slice(-11000);
    try {
      const { text: a }: { text: string } = await api("ai/chat", "POST", { agent: short, message: q, context });
      // Read again so notes edited while waiting are kept.
      const latest: Data = { ...empty, ...JSON.parse(localStorage.getItem(key) ?? "{}") };
      update({ ...latest, talk: [...latest.talk, { q, a }].slice(-50) });
      setText("");
    } catch (err) { setWarning((err as Error).message); }
    setBusy(false);
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) setData({ ...empty, ...JSON.parse(saved) });
    } catch { setWarning("Saved data could not be read."); }
  }, [key]);
  function update(next: Data) {
    setData(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { setWarning("Could not save in this browser."); }
  }
  function add(field: "notes", e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    update({ ...data, [field]: [...data[field], text.trim()] });
    setText("");
  }
  const form = (onSubmit: (e: React.FormEvent) => void, label: string, button: string) => (
    <form onSubmit={onSubmit} className="flex gap-2">
      <input aria-label={label} placeholder={label} value={text} maxLength={500} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 rounded-md border border-line bg-bg px-3 py-2" />
      <button disabled={!text.trim() || busy} className="rounded-md bg-accent px-4 py-2 text-bg disabled:opacity-40">{button}</button>
    </form>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link href="/dashboard/agents" className="text-sm text-accent">Back to My Agents</Link>
      <h1 className="text-2xl font-semibold">{agent.name}</h1>
      <div className="flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t) => <button key={t} aria-pressed={tab === t} onClick={() => { setTab(t); setText(""); }} className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm ${tab === t ? "border-accent text-accent" : "border-transparent text-muted"}`}>{t}</button>)}
      </div>
      {warning && <p role="alert" className="text-sm text-warn">{warning}</p>}
      <section className="panel space-y-4">
        {tab === "Overview" && <><p>{agent.about}</p><ul className="list-disc pl-5 text-sm">{agent.skills.map((s) => <li key={s}>{s}</li>)}</ul></>}
        {tab === "Chat" && <>
          <p className="text-sm text-muted">Replies come from your AI provider and may be wrong.</p>
          {data.talk.map((m, i) => <div key={i} className="space-y-2">
            <p className="ml-auto w-fit max-w-[85%] break-words rounded-lg bg-raised px-3 py-2">{m.q}</p>
            <p className="whitespace-pre-wrap break-words text-sm">{m.a}</p>
          </div>)}
          {busy && <p className="text-muted">Thinking…</p>}
          {form(send, `Message the ${agent.name}`, "Send")}
          {data.talk.length > 0 && <button disabled={busy} onClick={() => update({ ...data, talk: [] })} className="text-sm text-muted underline">Clear chat</button>}
        </>}
        {tab === "Tasks" && (mine.length ? <ul className="text-sm">{mine.map((t) => <li key={t.id}>{t.title}, {t.status}</li>)}</ul> : <p className="text-muted">No tasks assigned. Add one on the Tasks page.</p>)}
        {tab === "Knowledge" && <>
          <p className="text-sm text-muted">Notes are saved in this browser for this agent.</p>
          {data.notes.map((n, i) => <div key={i} className="flex justify-between gap-3 text-sm"><span className="min-w-0 break-words">{n}</span><button onClick={() => update({ ...data, notes: data.notes.filter((_, j) => j !== i) })} className="text-bad">Delete</button></div>)}
          {form((e) => add("notes", e), "Add a note about your business", "Add")}
        </>}
        {tab === "Tools & Permissions" && <>
          <p className="text-sm text-muted">Preferences only. Real enforcement must happen in the backend.</p>
          {agent.tools.map((tool) => <label key={tool} className="flex items-center justify-between gap-3 text-sm">
            <span>{tool}{external.includes(tool) && <span className="block text-warn">Always requires your approval</span>}</span>
            <input type="checkbox" className="size-4 accent-accent" checked={!data.off.includes(tool)} onChange={() => update({ ...data, off: data.off.includes(tool) ? data.off.filter((t) => t !== tool) : [...data.off, tool] })} />
          </label>)}
        </>}
        {tab === "Execution History" && <p className="text-muted">No real executions yet.</p>}
      </section>
    </div>
  );
}
