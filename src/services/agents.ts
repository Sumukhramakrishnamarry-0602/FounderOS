// DEMO definitions. Replace with GET /api/v1/agents when the backend exists.
export const agentDefs = [
  { id: "research", name: "Research Agent", about: "Studies your industry, competitors and customers.", skills: ["Industry research", "Competitor research", "Market trends"], tools: ["Web search", "Read business memory"], tasks: ["Compare competitor pricing (In progress)"] },
  { id: "strategy", name: "Strategy Agent", about: "Turns research into prioritised, measurable plans.", skills: ["Opportunity analysis", "Prioritisation", "Growth planning"], tools: ["Read business memory", "Read research reports"], tasks: ["Rank growth opportunities (To do)"] },
  { id: "marketing", name: "Marketing Agent", about: "Plans campaigns and content.", skills: ["Marketing strategy", "Content calendars", "Campaign ideas"], tools: ["Read business memory", "Draft content", "Publish content"], tasks: ["Draft January content plan (In review)"] },
  { id: "sales", name: "Sales Agent", about: "Finds prospects and drafts outreach.", skills: ["Lead research", "Sales strategy", "Outreach drafts"], tools: ["Read business memory", "Draft messages", "Send messages"], tasks: [] },
];
export type AgentDef = (typeof agentDefs)[number];
// External actions always need approval.
export const external = ["Publish content", "Send messages"];
