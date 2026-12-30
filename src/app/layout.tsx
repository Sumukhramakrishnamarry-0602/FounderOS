import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/jost";
import "@fontsource/lilita-one";
import "@fontsource/great-vibes";
import "./globals.css";
import Reveal from "@/components/reveal";
export const metadata = { title: "FounderOS" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}<Reveal /></body></html>;
}
