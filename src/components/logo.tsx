export default function Logo({ word = true }: { word?: boolean }) {
  return word ? <img src="/logo.png" alt="FounderOS" className="h-6 w-auto" /> : <img src="/mark.png" alt="FounderOS" className="size-7" />;
}
