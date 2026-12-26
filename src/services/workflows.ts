// SIMULATED workflow engine stored in the browser. The backend will own this later.
export type State = "CREATED" | "PLANNING" | "RUNNING" | "REVIEW" | "WAITING_FOR_APPROVAL" | "COMPLETED" | "FAILED" | "CANCELLED";
export type Flow = { id: string; objective: string; state: State; done: number; log: string[] };

export const steps = [
  ["Orchestrator", "Create the task plan"], ["Research", "Research the market"], ["Research", "Analyse competitors"],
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

export function advance(f: Flow): Flow {
  if (f.state !== "PLANNING" && f.state !== "RUNNING") return f;
  if (f.done === 1 && f.objective.toLowerCase().includes("simulate error")) return note(f, "FAILED", "Simulated failure in market research");
  const done = f.done + 1;
  const next = done === steps.length ? "REVIEW" : "RUNNING";
  return note({ ...f, done }, next, `${steps[f.done][0]}: ${steps[f.done][1]} (simulated)`);
}
