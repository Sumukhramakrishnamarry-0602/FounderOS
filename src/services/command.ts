import { api } from "@/services/api";
// Calls the backend agents one after another.
export type Report = { title: string; sections: { agent: string; points: string[] }[] };
export type RunEvent = { type: "step"; index: number } | { type: "text"; chunk: string } | { type: "report"; report: Report };

export const steps = [
  { agent: "Orchestrator", label: "Plan the work" },
  { agent: "Research", label: "Research market and competitors" },
  { agent: "Strategy", label: "Identify opportunities" },
  { agent: "Marketing", label: "Draft a marketing plan" },
];

export async function* runObjective(objective: string, signal: AbortSignal): AsyncGenerator<RunEvent> {
  let context = (localStorage.getItem("founderos.memory") ?? "").slice(0, 5000);
  const sections: Report["sections"] = [];
  for (let index = 1; index < steps.length; index++) {
    yield { type: "step", index };
    const { agent } = steps[index];
    const { text }: { text: string } = await api("ai/run", "POST", { agent, objective, context });
    // Cancel stops later agents; a request already sent may still be billed.
    if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
    sections.push({ agent, points: text.split("\n").map((l) => l.trim()).filter(Boolean) });
    context = `${context}\n${agent}: ${text}`.slice(-11000);
  }
  yield { type: "text", chunk: "Done. These are AI-generated drafts without live web research, so check facts before using them." };
  yield { type: "report", report: { title: objective, sections } };
}
