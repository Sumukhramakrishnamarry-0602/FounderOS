"use client";
import Link from "next/link";
import { useStored } from "@/hooks/use-stored";
import { steps, type Flow } from "@/services/workflows";

export default function LiveWorkflows() {
  const [flows] = useStored<Flow[]>("founderos.workflows", []);
  if (!flows.length) return <p className="border-t border-line py-3 text-sm text-muted">No workflows yet.</p>;
  return <>{flows.slice(0, 3).map((w) => <Link key={w.id} href={`/dashboard/workflows/${w.id}`} className="block border-t border-line py-3 text-sm">{w.objective}
    <progress value={w.done} max={steps.length} aria-label={w.objective} className="h-1 w-full" />
    <span className="text-xs text-accent">{w.state.replaceAll("_", " ")}</span></Link>)}</>;
}
