import Link from "next/link";
import { notFound } from "next/navigation";
import { nav } from "@/services/nav";

export default async function Section({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const item = nav.find(([slug]) => slug === section);
  if (!item) notFound();
  return <div className="panel max-w-xl"><h1 className="text-xl font-semibold">{item[1]}</h1><p className="my-3 text-muted">This screen is not built yet.</p><Link href="/dashboard" className="text-accent hover:underline">Back to Overview</Link></div>;
}
