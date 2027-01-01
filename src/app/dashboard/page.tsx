import Link from "next/link";
import Greeting from "@/components/greeting";
import LiveWorkflows from "@/components/live-workflows";
import Metrics from "@/components/metrics";
import QuickCommand from "@/components/quick-command";
import { agentDefs } from "@/services/agents";

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <div><Greeting /><p className="text-muted">Let’s grow your business today.</p></div>
      <QuickCommand />
      <Metrics />
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="panel"><h2 className="mb-3 font-semibold">Your Agents</h2>
          {agentDefs.map((a) => <Link key={a.id} href={`/dashboard/agents/${a.id}`} className="flex justify-between border-t border-line py-3 text-sm">{a.name}<span className="text-accent">Open</span></Link>)}
        </section>
        <section className="panel"><h2 className="mb-3 font-semibold">Workflows</h2><LiveWorkflows /></section>
      </div>
    </div>
  );
}
