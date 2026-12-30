"use client";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

// DEMO DATA
const sources = [{ name: "Direct", value: 150, color: "#98c2a4" }, { name: "Social", value: 90, color: "#4f8a66" }, { name: "Search", value: 48, color: "#c9a86a" }, { name: "Referral", value: 24, color: "#8b9188" }];
const shades = ["bg-raised", "bg-accent/30", "bg-accent/60", "bg-accent"];

export function LeadSources() {
  return (
    <section className="panel min-w-0">
      <h2 className="font-medium">Lead sources</h2>
      <div className="relative h-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart><Pie data={sources} dataKey="value" innerRadius={58} outerRadius={78} paddingAngle={3} stroke="none">{sources.map((s) => <Cell key={s.name} fill={s.color} />)}</Pie><Tooltip /></PieChart>
        </ResponsiveContainer>
        <p className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-2xl font-semibold">312<span className="text-xs font-normal text-muted">demo leads</span></p>
      </div>
      <ul className="space-y-1 text-sm">{sources.map((s) => <li key={s.name} className="flex items-center gap-2"><i className="size-2 rounded-full" style={{ background: s.color }} /><span className="flex-1 text-muted">{s.name}</span>{s.value}</li>)}</ul>
    </section>
  );
}

export function Heatmap() {
  return (
    <section className="panel min-w-0">
      <h2 className="mb-3 font-medium">Activity, last 18 weeks <span className="text-sm text-muted">(demo)</span></h2>
      <div role="img" aria-label="Sample activity heatmap" className="grid grid-flow-col grid-rows-7 gap-1">
        {Array.from({ length: 126 }, (_, i) => <span key={i} className={`aspect-square rounded-[3px] ${shades[(i * 7 + (i % 11) * 3 + (i % 5)) % 4]}`} />)}
      </div>
    </section>
  );
}
