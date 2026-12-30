"use client";
import Link from "next/link";
import { useState } from "react";
import Logo from "@/components/logo";
import { api } from "@/services/api";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const reg = mode === "register";
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      await api(`auth/${mode}`, "POST", Object.fromEntries(new FormData(e.currentTarget)));
      location.href = "/dashboard";
    } catch (err) { setError((err as Error).message); setBusy(false); }
  }
  return (
    <main className="glow flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="panel flex w-full max-w-sm flex-col gap-4">
        <Link href="/"><Logo /></Link>
        <h1 className="text-2xl font-bold">{reg ? "Create your account" : "Welcome back"}</h1>
        {reg && <><input name="name" required maxLength={80} placeholder="Your name" aria-label="Your name" /><input name="company" required maxLength={80} placeholder="Company" aria-label="Company" /></>}
        <input name="email" type="email" required placeholder="Email" aria-label="Email" autoComplete="email" />
        <input name="password" type="password" required minLength={8} placeholder="Password (8+ characters)" aria-label="Password" autoComplete={reg ? "new-password" : "current-password"} />
        {error && <p role="alert" className="text-sm text-bad">{error}</p>}
        <button disabled={busy} className="rounded-full bg-accent py-3 font-semibold text-bg disabled:opacity-50">{reg ? "Sign up" : "Sign in"}</button>
        <p className="text-center text-sm"><Link href={reg ? "/login" : "/signup"} className="text-accent">{reg ? "I already have an account" : "Create an account"}</Link></p>
      </form>
    </main>
  );
}
