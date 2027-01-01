"use client";
import { useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useStored } from "@/hooks/use-stored";

type Lead = { date: string; source: string; revenue: number };

function parse(csv: string): Lead[] {
  const [head, ...rows] = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
  if (head?.toLowerCase().replace(/[\s"]/g, "") !== "date,source,revenue") throw new Error("The first line must be: date,source,revenue");
  if (rows.length > 5000) throw new Error("Use at most 5000 rows.");
  return rows.map((row, i) => {
    const cells = row.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    const dmy = cells[0]?.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    const date = dmy ? `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}` : cells[0];
    const revenue = Number(cells[2] || 0);
    if (cells.length !== 3 || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || !Number.isFinite(revenue)) throw new Error(`Check line ${i + 2}. Write amounts without commas.`);
    return { date, source: cells[1] || "Unknown", revenue };
  });
}

export default function Metrics() {
  const [leads, save, loadError] = useStored<Lead[]>("founderos.leads", []);
  const [tasks] = useStored<{ status: string }[]>("founderos.tasks", []);
  const [flows] = useStored<{ state: string }[]>("founderos.workflows", []);
  const [error, setError] = useState("");

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 300_000) throw new Error("Use a CSV under 300 KB.");
      save(parse(await file.text())); setError("");
    } catch (err) { setError((err as Error).message); }
  }
  const months: Record<string, number> = {}, sources: Record<string, number> = {};
  for (const l of leads) {
    months[l.date.slice(0, 7)] = (months[l.date.slice(0, 7)] ?? 0) + 1;
    sources[l.source] = (sources[l.source] ?? 0) + 1;
  }
  const chart = Object.entries(months).sort().map(([month, count]) => ({ month, count }));
  const cards = [
    ["Revenue", leads.reduce((sum, l) => sum + l.revenue, 0).toLocaleString("en-US")],
    ["Leads", leads.length],
    ["Completed workflows", flows.filter((f) => f.state === "COMPLETED").length],
    ["Completed tasks", tasks.filter((t) => t.status === "Completed").length],
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label>Import leads (CSV: date,source,revenue) <input type="file" accept=".csv" onChange={upload} /></label>
        {leads.length > 0 && <button onClick={() => save([])} className="text-bad">Remove imported data</button>}
        <span role="alert" className="text-warn">{error || loadError}</span>
      </div>
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value]) => <div key={label} className="panel"><dd className="text-2xl font-bold">{value}</dd><dt className="text-xs text-muted">{label}</dt></div>)}</dl>
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <section className="panel min-w-0"><h2 className="mb-3 font-semibold">Leads per month</h2>
          {chart.length ? <div className="h-56"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chart}><XAxis dataKey="month" stroke="#9aa49d" fontSize={12} /><YAxis stroke="#9aa49d" fontSize={12} allowDecimals={false} /><Tooltip contentStyle={{ background: "#0c100e", border: "1px solid #232d27" }} /><Area type="monotone" dataKey="count" name="Leads" stroke="#98c2a4" fill="#98c2a4" fillOpacity={0.12} /></AreaChart></ResponsiveContainer></div> : <p className="text-sm text-muted">Import a CSV to see your chart.</p>}
        </section>
        <section className="panel"><h2 className="mb-3 font-semibold">Lead sources</h2>
          {Object.entries(sources).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, n]) => <div key={name} className="mb-2 text-sm"><span className="flex justify-between"><span>{name}</span>{n}</span><progress value={n} max={leads.length} aria-label={name} className="h-1 w-full" /></div>)}
          {!leads.length && <p className="text-sm text-muted">No data yet.</p>}
        </section>
      </div>
    </div>
  );
}
