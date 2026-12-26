"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Activity, Bell, Bot, Brain, LayoutDashboard, ListChecks, Menu, PanelLeft, Plug, Settings, Sparkles, TrendingUp, Workflow } from "lucide-react";
import { nav } from "@/services/nav";

const icons = [LayoutDashboard, Sparkles, Bot, Workflow, TrendingUp, ListChecks, Brain, Activity, Plug, Settings];

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [small, setSmall] = useState(false);
  const [notes, setNotes] = useState(false);
  const label = small ? "md:hidden" : "";
  return (
    <div className="flex min-h-screen">
      {open && <button aria-label="Close menu" className="fixed inset-0 z-20 bg-black/60 md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-[250px] shrink-0 flex-col border-r border-line bg-surface p-3 transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0 ${open ? "" : "max-md:-translate-x-full max-md:invisible"} ${small ? "md:w-[68px]" : ""}`}>
        <div className="px-3 py-3 text-lg font-semibold">{small ? "F" : "FounderOS"}</div>
        <div className={`mb-3 rounded-md border border-line px-3 py-2 text-sm text-muted ${label}`}>Demo workspace</div>
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {nav.map(([slug, name], i) => {
            const Icon = icons[i];
            const href = slug ? `/dashboard/${slug}` : "/dashboard";
            const on = slug ? path.startsWith(href) : path === href;
            return (
              <Link key={name} href={href} title={name} aria-label={name} aria-current={on ? "page" : undefined} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm ${on ? "bg-raised text-accent" : "text-muted hover:text-ink"}`}>
                <Icon size={18} className="shrink-0" /><span className={label}>{name}</span>
              </Link>
            );
          })}
        </nav>
        <Link href="/dashboard/settings" className={`border-t border-line px-3 pt-3 text-sm ${label}`}>Founder<span className="block text-muted">Not signed in</span></Link>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-line bg-bg/90 px-4 backdrop-blur md:px-8">
          <button className="md:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={20} /></button>
          <button className="max-md:hidden text-muted" aria-label="Toggle sidebar" onClick={() => setSmall(!small)}><PanelLeft size={18} /></button>
          <span className="flex-1 text-sm text-muted">Demo data. No agents or integrations are connected.</span>
          <button aria-label="Notifications" aria-expanded={notes} onClick={() => setNotes(!notes)}><Bell size={18} /></button>
          {notes && <div className="panel absolute right-4 top-14 w-64 text-sm">No real notifications yet.</div>}
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
