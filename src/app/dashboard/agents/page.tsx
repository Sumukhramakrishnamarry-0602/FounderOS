import Link from "next/link";
import { agentDefs } from "@/services/agents";

export default function Agents() {
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div><h1 className="text-2xl font-semibold">My Agents</h1><p className="text-muted">Demo mode: agents do not run yet.</p></div>
      <div className="grid gap-4 md:grid-cols-2">
        {agentDefs.map((a) => (
          <Link key={a.id} href={`/dashboard/agents/${a.id}`} className="panel block hover:border-accent">
            <h2 className="text-lg font-medium">{a.name}</h2>
            <p className="my-2 text-sm text-muted">{a.about}</p>
            <p className="text-sm">{a.skills.join(", ")}</p>
            <span className="mt-4 block text-sm text-accent">Open workspace</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
