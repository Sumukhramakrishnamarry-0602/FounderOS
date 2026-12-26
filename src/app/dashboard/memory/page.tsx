"use client";
import { useState } from "react";
import { useStored } from "@/hooks/use-stored";

const kinds = ["Company profile", "Business goals", "Target audience", "Products and services", "Brand guidelines", "Competitors", "Previous strategies", "Documents", "Other context"];
type Item = { id: string; kind: string; text: string };

export default function Memory() {
  const [items, save, error] = useStored<Item[]>("founderos.memory", []);
  const [kind, setKind] = useState(kinds[0]);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [fileError, setFileError] = useState("");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    save(editing ? items.map((i) => i.id === editing ? { ...i, kind, text } : i) : [...items, { id: crypto.randomUUID(), kind, text }]);
    setText(""); setEditing(null);
  }
  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/\.(txt|md)$/i.test(file.name) || file.size > 100_000) return setFileError("Use a .txt or .md file under 100 KB.");
    setFileError("");
    save([...items, { id: crypto.randomUUID(), kind: "Documents", text: `${file.name}\n${await file.text()}` }]);
  }
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div><h1 className="text-2xl font-semibold">Business Memory</h1><p className="text-sm text-warn">Stored only in this browser. Do not add secrets. {error} {fileError}</p></div>
      <form onSubmit={submit} className="panel flex flex-col gap-2">
        <select aria-label="Category" value={kind} onChange={(e) => setKind(e.target.value)}>{kinds.map((k) => <option key={k}>{k}</option>)}</select>
        <textarea aria-label="Information" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="What should FounderOS remember?" />
        <button className="self-end rounded-md bg-accent px-4 py-2 text-bg">{editing ? "Save changes" : "Add"}</button>
        <label className="text-sm text-muted">Upload a text document <input type="file" accept=".txt,.md" onChange={upload} className="w-full" /></label>
      </form>
      {!items.length && <p className="text-muted">Nothing stored yet.</p>}
      {items.map((i) => <article key={i.id} className="panel text-sm"><h2 className="text-accent">{i.kind}</h2><p className="max-h-40 overflow-auto whitespace-pre-wrap break-words">{i.text}</p>
        <div className="mt-2 flex gap-4"><button onClick={() => { setEditing(i.id); setKind(i.kind); setText(i.text); }}>Edit</button><button className="text-bad" onClick={() => { save(items.filter((x) => x.id !== i.id)); if (editing === i.id) { setEditing(null); setText(""); } }}>Delete</button></div></article>)}
    </div>
  );
}
