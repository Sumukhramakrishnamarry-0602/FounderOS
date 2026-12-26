import { notFound } from "next/navigation";
import AgentWorkspace from "@/components/agent-workspace";
import { agentDefs } from "@/services/agents";

export default async function AgentPage({ params }: { params: Promise<{ agentId: string }> }) {
  const { agentId } = await params;
  const agent = agentDefs.find((a) => a.id === agentId);
  if (!agent) notFound();
  return <AgentWorkspace key={agent.id} agent={agent} />;
}
