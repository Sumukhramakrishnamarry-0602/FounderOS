import { api } from "@/services/api";
// Workflow state saved per user. Agent steps call the backend AI.
export type State = "CREATED" | "PLANNING" | "RUNNING" | "REVIEW" | "WAITING_FOR_APPROVAL" | "COMPLETED" | "FAILED" | "CANCELLED";
export type Flow = { id: string; objective: string; state: State; done: number; log: string[]; outputs?: { agent: string; text: string }[] };

export const steps = [
  ["Orchestrator", "Create the task plan"], ["Research", "Research market and competitors"],
  ["Strategy", "Identify opportunities"], ["Marketing", "Prepare a marketing plan"], ["Orchestrator", "Combine results"],
] as const;

const KEY = "founderos.workflows";
export function load(): Flow[] {
  const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
  if (!Array.isArray(raw)) throw new Error("Bad workflow data");
  return raw as Flow[];
}
export const store = (flows: Flow[]) => localStorage.setItem(KEY, JSON.stringify(flows));

export const note = (f: Flow, state: State, text: string): Flow =>
  ({ ...f, state, log: [...f.log, `${new Date().toLocaleTimeString()}: ${text}`] });

export async function runStep(f: Flow): Promise<{ agent: string; text: string } | null> {
  const [agent] = steps[f.done];
  if (agent === "Orchestrator") return null;
  const memory = (localStorage.getItem("founderos.memory") ?? "").slice(0, 5000);
  const context = [memory, ...(f.outputs ?? []).map((o) => `${o.agent}: ${o.text}`)].join("\n").slice(-11000);
  const { text }: { text: string } = await api("ai/run", "POST", { agent, objective: f.objective, context });
  return { agent, text };
}

export function finishStep(f: Flow, output: { agent: string; text: string } | null): Flow {
  const done = f.done + 1;
  return note({ ...f, done, outputs: output ? [...(f.outputs ?? []), output] : f.outputs }, done >= steps.length ? "REVIEW" : "RUNNING", `${steps[f.done][0]}: ${steps[f.done][1]} finished`);
}

// The only external action: posting the report to Slack, after approval.
export const shareToSlack = (f: Flow) =>
  api("slack/send", "POST", { text: [f.objective, ...(f.outputs ?? []).map((o) => `${o.agent}:\n${o.text}`)].join("\n\n").slice(0, 3000), approved: true });
