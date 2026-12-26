"use client";
import { useStored } from "@/hooks/use-stored";

export default function Settings() {
  const [s, save, error] = useStored("founderos.settings", { name: "", company: "", tone: "Concise", notify: true });
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div><h1 className="text-2xl font-semibold">Settings</h1><p className="text-sm text-muted">Changes save automatically in this browser. {error}</p></div>
      <div className="panel flex flex-col gap-3">
        <label className="flex flex-col gap-1">Your name<input value={s.name} maxLength={80} onChange={(e) => save({ ...s, name: e.target.value })} /></label>
        <label className="flex flex-col gap-1">Company name<input value={s.company} maxLength={80} onChange={(e) => save({ ...s, company: e.target.value })} /></label>
        <label className="flex flex-col gap-1">AI response style<select value={s.tone} onChange={(e) => save({ ...s, tone: e.target.value })}><option>Concise</option><option>Detailed</option></select></label>
        <label className="flex gap-2"><input type="checkbox" checked={s.notify} onChange={(e) => save({ ...s, notify: e.target.checked })} />Notify me about approvals (not active yet)</label>
      </div>
      <div className="panel text-sm text-muted">Team, security and billing need accounts and the backend. Agent permissions are set on each agent’s page.</div>
    </div>
  );
}
