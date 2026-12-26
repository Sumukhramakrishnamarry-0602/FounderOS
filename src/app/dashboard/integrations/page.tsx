const list = ["Google Workspace", "Gmail", "Google Calendar", "Slack", "Notion", "HubSpot", "LinkedIn", "Social media platforms", "CRM systems"];

export default function Integrations() {
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div><h1 className="text-2xl font-semibold">Integrations</h1><p className="text-muted">None are connected. Connecting needs the backend.</p></div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{list.map((n) => <li key={n} className="panel">{n}<span className="block text-sm text-muted">Not connected, planned</span></li>)}</ul>
    </div>
  );
}
