import Link from "next/link";
import { CircleCheck, DollarSign, Handshake, Megaphone, Search, Target, Users } from "lucide-react";
import Greeting from "@/components/greeting";
import GrowthChart from "@/components/growth-chart";
import LiveWorkflows from "@/components/live-workflows";
import QuickCommand from "@/components/quick-command";
import { activity, agents, kpis } from "@/services/demo";

export const dynamic = "force-dynamic";

const head = (title: string, href: string) => <div className="mb-3 flex justify-between gap-2"><h2 className="font-semibold">{title}</h2><Link href={href} className="whitespace-nowrap text-xs text-accent">View All →</Link></div>;

export default function Dashboard() {
  const today = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dubai" }).format(new Date());
  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2"><div><Greeting /><p className="text-muted">Let’s grow your business today.</p></div><p className="text-sm">{today}</p></div>
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k, i) => { const Icon = [DollarSign, Users, Megaphone, CircleCheck][i]; return (
          <div key={k.label} className="panel !p-4">
            <Icon size={18} className="text-accent" />
            <div className="flex items-end justify-between gap-2">
              <div><dd className="text-2xl font-bold">{k.value}</dd><dt className="whitespace-nowrap text-xs">{k.label}</dt></div>
              <div className="w-2/5 text-right text-accent">
                <svg aria-hidden viewBox="0 0 100 34" preserveAspectRatio="none" className="h-10 w-full" stroke="currentColor"><path d="M0 30C14 28 20 18 34 20S54 26 66 15 84 16 100 2V34H0Z" fill="currentColor" fillOpacity=".12" /></svg>
                <span className="text-xs">↑ {k.change}</span>
              </div>
            </div>
          </div>); })}
      </dl>
      <div className="grid gap-4 xl:grid-cols-[2fr_1.3fr_1.3fr]">
        <GrowthChart />
        <section className="panel">{head("Active Agents", "/dashboard/agents")}
          {agents.map((a) => { const I = [Search, Target, Megaphone, Handshake][agents.indexOf(a)]; return (
            <Link key={a.id} href={`/dashboard/agents/${a.id}`} className="flex items-center gap-3 border-t border-line py-3 text-sm">
              <span className="grid size-9 place-items-center rounded-xl bg-raised text-accent"><I size={16} /></span><span className="flex-1">{a.name} Agent</span><span className="text-xs text-muted"><span className={a.status === "Working" ? "text-accent" : ""}>●</span> {a.status}</span>
            </Link>); })}
        </section>
        <section className="panel">{head("Active Workflows", "/dashboard/workflows")}
          <LiveWorkflows />
        </section>
      </div>
      <div className="grid gap-4 xl:grid-cols-[3.3fr_1.3fr]">
        <QuickCommand />
        <section className="panel">{head("Recent Activity", "/dashboard/activity")}
          <ul className="space-y-2 text-xs">{activity.map((a) => <li key={a.text} className="flex justify-between gap-3"><span>{a.text}</span><span className="whitespace-nowrap text-muted">{a.time}</span></li>)}</ul>
        </section>
      </div>
    </div>
  );
}
