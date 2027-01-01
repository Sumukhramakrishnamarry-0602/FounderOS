export const tabs = ["Market Research", "Competitor Analysis", "Growth Strategies", "Marketing Plans", "Campaigns"] as const;
export type Tab = (typeof tabs)[number];
// Which agent's output belongs in each tab. No agent produces campaigns yet.
export const agentFor: Record<Tab, string> = { "Market Research": "Research", "Competitor Analysis": "Research", "Growth Strategies": "Strategy", "Marketing Plans": "Marketing", Campaigns: "" };
