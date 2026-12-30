import Link from "next/link";
import { agentDefs } from "@/services/agents";
import Logo from "@/components/logo";

const flow = [["1. State your objective", "Say what you want for your business."], ["2. Agents plan the work", "Research, strategy, marketing and sales each take a part."], ["3. You review", "Read the combined report and adjust."], ["4. You approve", "Nothing external happens without your say."]];
const features = [["AI Command Center", "One place to give objectives."], ["Workflows", "Follow every step and log."], ["Growth Hub", "Keep research and plans together."], ["Business Memory", "Context about your company."]];
const cta = "rounded-full bg-ink px-5 py-2 text-sm font-medium text-bg";

export default function Landing() {
  return (
    <div className="glow overflow-x-clip px-4">
      <div className="sticky top-0 z-20 -mx-4 border-b border-line bg-bg/85 px-4 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-5 text-[15px] md:gap-8">
        <Link href="/" className="mr-4"><Logo /></Link>
        {[["features", "Product"], ["agents", "Solutions"], ["roadmap", "Pricing"], ["faq", "Resources"]].map(([id, t]) => <a key={t} href={`#${id}`} className="max-md:hidden">{t}</a>)}
        <Link href="/login" className="ml-auto whitespace-nowrap">Sign In</Link>
        <Link href="/signup" className="whitespace-nowrap rounded-full bg-accent px-5 py-2 font-semibold text-bg">Get Started →</Link>
      </nav>
      </div>
      <header className="relative isolate mx-auto grid min-h-[85vh] max-w-6xl items-center gap-10 py-12 lg:grid-cols-2">
        <svg aria-hidden viewBox="0 0 800 500" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 -z-10 size-full text-accent" fill="none" stroke="currentColor"><path d="M300 330C420 80 640 20 820 60" strokeWidth="2" opacity=".45" /><path d="M-20 300C220 320 380 460 520 520" opacity=".35" /><path d="M360 520C520 340 680 340 820 420" strokeWidth="3" opacity=".3" /></svg>
        <div className="reveal">
          <p className="mb-5 inline-block rounded-full border border-line px-4 py-1.5 text-xs"><span className="text-accent">◆</span> The AI Business Operating System</p>
          <h1 className="text-6xl font-bold leading-[0.95] tracking-tight md:text-8xl">Build beyond <span className="serif block">limits.</span></h1>
          <p className="my-6 max-w-md">FounderOS is the AI operating system for entrepreneurs: research, plan and grow your business with intelligent agents.</p>
          <div className="flex flex-wrap gap-3"><Link href="/signup" className="rounded-full bg-accent px-6 py-3 font-semibold text-bg">Start for Free →</Link><Link href="/dashboard" className="rounded-full border border-line px-6 py-3">▷ View Demo</Link></div>
        </div>
        <div aria-hidden className="reveal relative [perspective:1200px]">
          <p className="absolute -top-8 right-0 z-10 rounded-2xl border border-line bg-surface px-4 py-2 text-xs">✦ Your AI team,<br />working for you.</p>
          <div className="space-y-3 rounded-2xl border border-line bg-surface p-4 text-xs shadow-[0_30px_90px_-30px_rgb(152_194_164/.5)] [transform:rotateY(-18deg)_rotateX(8deg)_rotateZ(-2deg)]">
            <p className="font-semibold">Good morning, founder!</p>
            <div className="grid grid-cols-2 gap-3">{[["$24,780", "Sample revenue"], ["12", "Sample campaigns"]].map(([v, l]) => <div key={l} className="rounded-lg border border-line p-3"><b className="text-lg">{v}</b><span className="block text-muted">{l}</span></div>)}</div>
            <div className="grid grid-cols-[2fr_1fr] gap-3">
              <svg viewBox="0 0 200 90" className="rounded-lg border border-line text-accent"><path d="M0 75C30 60 45 35 70 40S110 20 135 32 170 40 200 10V90H0Z" fill="currentColor" fillOpacity=".15" stroke="currentColor" /></svg>
              <ul className="space-y-2 rounded-lg border border-line p-3">{agentDefs.map((a) => <li key={a.id}><span className="text-accent">●</span> {a.name.split(" ")[0]}</li>)}</ul>
            </div>
          </div>
        </div>
      </header>
      <p className="reveal mx-auto max-w-2xl py-24 text-2xl leading-relaxed">FounderOS is being built to turn one objective into research, strategy and marketing work you can follow. <span className="text-muted">Today it is a demo with simulated agents.</span></p>
      <section id="how" className="scroll-mt-24 mx-auto max-w-5xl py-20">
        <h2 className="reveal text-center text-5xl font-medium md:text-7xl">Upgrade your <span className="serif block">workflow</span></h2>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{flow.map(([t, d], i) => <div key={t} className={`panel reveal ${i % 2 ? "lg:mt-16" : ""}`}><h3 className="mb-2 font-medium">{t}</h3><p className="text-sm text-muted">{d}</p></div>)}</div>
      </section>
      <section id="features" className="scroll-mt-24 mx-auto grid max-w-5xl gap-px overflow-hidden rounded-2xl bg-line md:grid-cols-2">
        {features.map(([t, d]) => <div key={t} className="reveal bg-bg p-10"><h3 className="text-xl">{t}</h3><p className="text-muted">{d}</p></div>)}
      </section>
      <section id="agents" className="mx-auto max-w-5xl scroll-mt-24 py-20">
        <h2 className="reveal text-center text-4xl font-medium md:text-6xl">Meet your <span className="text-accent">AI team</span></h2>
        <p className="mt-3 text-center text-muted">Planned roles. They are simulated in today’s demo.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{agentDefs.map((a) => <Link key={a.id} href={`/dashboard/agents/${a.id}`} className="panel reveal block"><h3 className="font-medium">{a.name}</h3><p className="mt-2 text-sm text-muted">{a.about}</p></Link>)}</div>
      </section>
      <section id="roadmap" className="mx-auto max-w-5xl scroll-mt-24 py-20">
        <h2 className="reveal text-4xl font-medium">Roadmap</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">{[["Now", "Interactive demo of every screen"], ["Next", "Accounts, backend and database"], ["Later", "Real AI agents and integrations"]].map(([t, d]) => <div key={t} className="panel reveal"><h3 className="text-accent">{t}</h3><p>{d}</p></div>)}</div>
      </section>
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 py-20">
        <h2 className="reveal mb-8 text-4xl font-medium">Questions</h2>
        {[["Do the agents really work yet?", "Not yet. This version is a demo with simulated results."], ["Where is my data saved?", "In your own browser only."], ["Will it act without asking me?", "The design requires your approval before any external action."]].map(([q, a]) => <details key={q} className="panel reveal mb-3"><summary className="cursor-pointer">{q}</summary><p className="mt-2 text-muted">{a}</p></details>)}
      </section>
      <section className="reveal mx-auto my-24 grid max-w-5xl gap-8 rounded-2xl bg-gradient-to-br from-raised to-surface p-8 md:grid-cols-2 md:p-12">
        <div><h2 className="text-4xl font-medium">You stay in control</h2><p className="my-4 text-muted">Follow progress and approve important actions.</p><Link href="/dashboard" className={cta}>Explore the demo</Link></div>
        <div className="panel space-y-3 text-sm"><p>Sample workflow</p>{["Research", "Strategy", "Marketing"].map((a, i) => <div key={a}>{a}<progress value={3 - i} max={3} aria-label={a} className="h-1 w-full accent-accent" /></div>)}</div>
      </section>
      <p className="reveal promo py-24 text-center text-[17vw] uppercase leading-none">Founder<span className="text-accent">OS</span></p>
      <p className="promo reveal text-center text-4xl uppercase md:text-6xl">Think bigger. <span className="script">Build smarter.</span></p>
      <footer className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 border-t border-line py-10"><Logo /><Link href="/signup" className={cta}>Get started</Link></footer>
    </div>
  );
}
