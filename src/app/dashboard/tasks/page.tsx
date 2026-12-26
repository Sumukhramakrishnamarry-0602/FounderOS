"use client";
import { useState } from "react";
import { useStored } from "@/hooks/use-stored";

const statuses = ["To Do", "In Progress", "In Review", "Completed", "Failed"];
type Task = { id: string; title: string; about: string; status: string; priority: string; due: string; agent: string; history: string[] };

export default function Tasks() {
  const [tasks, save, error] = useStored<Task[]>("founderos.tasks", []);
  const [board, setBoard] = useState(true);
  function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (!d.title.trim()) return;
    save([...tasks, { id: crypto.randomUUID(), title: d.title.trim(), about: d.about, priority: d.priority, due: d.due, agent: d.agent, status: "To Do", history: [`Created ${new Date().toLocaleString()}`] }]);
    form.reset();
  }
  const card = (t: Task) => (
    <article key={t.id} className="panel space-y-2 text-sm">
      <h3 className="break-words font-medium">{t.title}</h3>
      {t.about && <p className="break-words text-muted">{t.about}</p>}
      <p>{t.priority} priority, {t.agent}{t.due && `, due ${t.due}`}</p>
      <select aria-label={`Status of ${t.title}`} className="w-full" value={t.status} onChange={(e) => save(tasks.map((x) => x.id === t.id ? { ...x, status: e.target.value, history: [...x.history, `${e.target.value} ${new Date().toLocaleString()}`] } : x))}>
        {statuses.map((s) => <option key={s}>{s}</option>)}
      </select>
      <details><summary className="cursor-pointer text-muted">History</summary>{t.history.map((h, i) => <p key={i}>{h}</p>)}</details>
      <button className="text-bad" onClick={() => save(tasks.filter((x) => x.id !== t.id))}>Delete</button>
    </article>
  );
  return (
    <div className="space-y-5">
      <div className="flex justify-between"><h1 className="text-2xl font-semibold">Tasks</h1><button onClick={() => setBoard(!board)} className="text-sm text-accent">{board ? "Show list view" : "Show board view"}</button></div>
      <form onSubmit={add} className="panel flex flex-wrap gap-2">
        <input name="title" aria-label="Title" placeholder="Task title" required className="flex-1" />
        <input name="about" aria-label="Description" placeholder="Description" className="flex-1" />
        <select name="priority" aria-label="Priority" defaultValue="Medium"><option>Low</option><option>Medium</option><option>High</option></select>
        <input name="due" type="date" aria-label="Due date" />
        <select name="agent" aria-label="Assigned agent">{["Unassigned", "Research", "Strategy", "Marketing", "Sales"].map((a) => <option key={a}>{a}</option>)}</select>
        <button className="rounded-md bg-accent px-4 text-bg">Add task</button>
      </form>
      {error && <p className="text-warn">{error}</p>}
      {board ? <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">{statuses.map((s) => <section key={s} className="min-w-0 space-y-3"><h2 className="text-sm text-muted">{s} ({tasks.filter((t) => t.status === s).length})</h2>{tasks.filter((t) => t.status === s).map(card)}</section>)}</div>
        : <div className="space-y-3">{tasks.length ? tasks.map(card) : <p className="text-muted">No tasks yet.</p>}</div>}
    </div>
  );
}
