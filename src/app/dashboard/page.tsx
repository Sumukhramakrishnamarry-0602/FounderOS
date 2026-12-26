import Link from "next/link";
import GrowthChart from "@/components/growth-chart";
import QuickCommand from "@/components/quick-command";
import { activity, agents, kpis, workflows } from "@/services/demo";

export const dynamic = "force-dynamic";

export default function Dashboard() {
  const today = new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: "Asia/Dubai" }).format(new Date());
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-semibold">Welcome back, founder</h1><p className="text-muted">Demo Company, {today}</p></div>
        <Link href="/dashboard#cmd" className="rounded-md border border-accent px-4 py-2 text-sm text-accent">New objective</Link>
      </div>
      <QuickCommand />
      <dl className="grid grid-cols-2 border-y border-line lg:grid-cols-4">
        {kpis.map((k) => <div key={k.label} className="py-4 pr-4"><dt className="text-sm text-muted">{k.label}</dt><dd className="text-3xl font-semibold tabular-nums">{k.value} <span className="text-sm font-normal text-accent">{k.change}</span></dd></div>)}
      </dl>
      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        <GrowthChart />
        <section className="panel"><h2 className="mb-3 font-medium">Recent activity</h2>
          <ol className="space-y-4 border-l border-line pl-4 text-sm">{activity.map((a) => <li key={a.text}>{a.text}<span className="block text-muted">{a.time}</span></li>)}</ol>
        </section>
      </div>
      <section><h2 className="mb-3 font-medium">Agents</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {agents.map((a) => <div key={a.id} className="panel">
            <div className="flex justify-between"><h3>{a.name}</h3><span className={`text-sm ${a.status === "Working" ? "text-accent" : "text-muted"}`}>{a.status}</span></div>
            <p className="my-3 text-sm text-muted">{a.task}</p>
            <Link href={`/dashboard/agents/${a.id}`} className="text-sm text-accent hover:underline">Open workspace</Link>
          </div>)}
        </div>
      </section>
      <section className="panel"><h2 className="mb-2 font-medium">Active workflows</h2>
        {workflows.map((w) => <Link href="/dashboard/workflows" key={w.name} className="block border-t border-line py-3">
          <div className="flex flex-wrap justify-between gap-2 text-sm"><span>{w.name}<span className="block text-muted">{w.agents}</span></span><span className={w.status === "Running" ? "text-accent" : "text-warn"}>{w.status}, {w.progress}%</span></div>
          <progress value={w.progress} max={100} aria-label={w.name} className="mt-2 h-1 w-full accent-accent" />
        </Link>)}
      </section>
    </div>
  );
}
