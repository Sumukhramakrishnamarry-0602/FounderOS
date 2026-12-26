"use client";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { growth } from "@/services/demo";

export default function GrowthChart() {
  const [key, setKey] = useState<"leads" | "revenue">("leads");
  return (
    <section className="panel min-w-0">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-medium">{key === "leads" ? "Leads per month" : "Revenue, $ thousands"}</h2>
        <div className="flex gap-1 text-sm">
          {(["leads", "revenue"] as const).map((k) => (
            <button key={k} aria-pressed={key === k} onClick={() => setKey(k)} className={`rounded-md px-3 py-1 capitalize ${key === k ? "bg-raised text-accent" : "text-muted"}`}>{k}</button>
          ))}
        </div>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={growth} margin={{ left: -20 }}>
            <CartesianGrid stroke="#2a332d" vertical={false} />
            <XAxis dataKey="month" stroke="#929b94" fontSize={12} tickLine={false} />
            <YAxis stroke="#929b94" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ background: "#181e1a", border: "1px solid #2a332d" }} />
            <Area dataKey={key} stroke="#a5c5ac" strokeWidth={2} fill="#a5c5ac" fillOpacity={0.12} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
