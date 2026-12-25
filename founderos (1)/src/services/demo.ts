// DEMO DATA. Replace these exports with API calls when the backend exists.
export const kpis = [
  { label: "Revenue", value: "$48,200", change: "+12%" },
  { label: "Leads generated", value: "312", change: "+8%" },
  { label: "Active campaigns", value: "4", change: "+1" },
  { label: "Tasks completed", value: "67", change: "+15" },
];
export const growth = [
  { month: "Jul", leads: 140, revenue: 29 }, { month: "Aug", leads: 176, revenue: 32 },
  { month: "Sep", leads: 205, revenue: 37 }, { month: "Oct", leads: 238, revenue: 39 },
  { month: "Nov", leads: 289, revenue: 43 }, { month: "Dec", leads: 312, revenue: 48 },
];
export const agents = [
  { id: "research", name: "Research", status: "Working", task: "Comparing competitor pricing" },
  { id: "strategy", name: "Strategy", status: "Waiting", task: "Needs research findings" },
  { id: "marketing", name: "Marketing", status: "Idle", task: "No task assigned" },
  { id: "sales", name: "Sales", status: "Idle", task: "No task assigned" },
];
export const workflows = [
  { name: "Business Growth Research", status: "Running", progress: 45, agents: "Research, Strategy" },
  { name: "January content plan", status: "Waiting for approval", progress: 80, agents: "Marketing" },
];
export const activity = [
  { text: "Research Agent started competitor analysis", time: "12 min ago" },
  { text: "Marketing Agent requested approval for a content plan", time: "1 h ago" },
  { text: "Workflow “Business Growth Research” created", time: "3 h ago" },
];
