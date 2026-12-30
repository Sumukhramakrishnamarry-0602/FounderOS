"use client";
import { useStored } from "@/hooks/use-stored";

export default function Greeting() {
  const [s] = useStored("founderos.settings", { name: "" });
  return <h1 className="text-3xl font-semibold tracking-tight">Welcome back, {s.name || "founder"}</h1>;
}
