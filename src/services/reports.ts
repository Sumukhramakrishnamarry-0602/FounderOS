// DEMO reports: invented examples, not real research.
export const tabs = ["Market Research", "Competitor Analysis", "Growth Strategies", "Marketing Plans", "Campaigns"] as const;
export type Tab = (typeof tabs)[number];
export const reports: { id: string; tab: Tab; title: string; summary: string; points: string[] }[] = [
  { id: "m1", tab: "Market Research", title: "Small business demand for digital marketing", summary: "Sample view of who buys and why.", points: ["Owners want leads they can count", "Short contracts lower the barrier to buy", "Referrals are a common first channel"] },
  { id: "c1", tab: "Competitor Analysis", title: "Three sample agency competitors", summary: "Invented comparison of positioning.", points: ["Agency A: low price, templated work", "Agency B: premium, one industry", "Agency C: ads only, no content"] },
  { id: "g1", tab: "Growth Strategies", title: "Focus on one niche", summary: "Narrow the offer before scaling.", points: ["Pick one industry", "Package a fixed-scope offer", "Measure leads and close rate monthly"] },
  { id: "p1", tab: "Marketing Plans", title: "30-day content plan", summary: "A simple four-week outline.", points: ["Week 1: define audience and offer", "Week 2: publish two case studies", "Week 3: outreach to past contacts", "Week 4: review results"] },
  { id: "a1", tab: "Campaigns", title: "Free audit campaign", summary: "Lead magnet idea. Not launched.", points: ["Offer a 20-minute website audit", "Follow up within two days"] },
];
