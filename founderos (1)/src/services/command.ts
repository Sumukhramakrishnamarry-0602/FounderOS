// MOCK service. A real SSE client can replace runObjective with the same signature.
export type Report = { title: string; sections: { agent: string; points: string[] }[] };
export type RunEvent = { type: "step"; index: number } | { type: "text"; chunk: string } | { type: "report"; report: Report };

export const steps = [
  { agent: "Orchestrator", label: "Plan the work" },
  { agent: "Research", label: "Research market and competitors" },
  { agent: "Strategy", label: "Identify opportunities" },
  { agent: "Marketing", label: "Draft a marketing plan" },
];

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException("Cancelled", "AbortError"));
    const stop = () => { clearTimeout(t); reject(new DOMException("Cancelled", "AbortError")); };
    const t = setTimeout(() => { signal.removeEventListener("abort", stop); resolve(); }, ms);
    signal.addEventListener("abort", stop, { once: true });
  });

export async function* runObjective(objective: string, signal: AbortSignal): AsyncGenerator<RunEvent> {
  for (let index = 0; index < steps.length; index++) {
    yield { type: "step", index };
    await wait(700, signal);
    if (index === 1 && objective.toLowerCase().includes("simulate error")) throw new Error("The mock Research step failed.");
  }
  for (const word of "This is a mock response. No research was done and no AI model was called. The outline below shows how a report will be laid out.".split(" ")) {
    await wait(40, signal);
    yield { type: "text", chunk: word + " " };
  }
  yield { type: "report", report: { title: `Sample outline: ${objective}`, sections: [
    { agent: "Research", points: ["Target audience to be defined", "Competitors to be compared"] },
    { agent: "Strategy", points: ["Opportunities ranked by effort and impact"] },
    { agent: "Marketing", points: ["30-day content and campaign calendar"] },
  ] } };
}
