import logo from "../assets/logo.png";
import { useDownloads } from "../lib/download";
import { MOD } from "../mods/startpos";
import { ChunkyButton, IconDownload } from "./ui";

const LINKS = [
  { href: "#menu", label: "Menu" },
  { href: "#goal", label: "Goal" },
  { href: "#discord", label: "Discord" },
  { href: "#autoswitch", label: "Auto-switch" },
  { href: "#install", label: "Install" },
  { href: "#source", label: "Source" },
];

export default function Nav() {
  const { busy, downloadGeode } = useDownloads();

  return (
    <header className="sticky top-0 z-40 border-b-2 border-night-700 bg-night-900/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <a href="#top" className="group flex min-w-0 items-center gap-2.5">
          <img
            src={logo}
            alt=""
            className="h-9 w-9 shrink-0 rounded-lg border-2 border-night-500 transition-transform duration-200 group-hover:-rotate-6"
          />
          <span className="font-display text-sm leading-tight text-ink sm:hidden">StartPos<br />Practice<span className="text-gold-400">+</span></span>
          <span className="hidden truncate font-display text-lg tracking-wide text-ink sm:inline sm:text-xl">
            StartPos Practice<span className="text-gold-400">+</span>
          </span>
          <span className="hidden rounded-full border border-gold-400/40 bg-gold-400/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-gold-300 sm:inline">
            {MOD.version}
          </span>
        </a>

        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-muted transition-colors hover:bg-night-800 hover:text-gold-300"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <ChunkyButton size="sm" onClick={downloadGeode} disabled={busy !== null} className="min-h-11 shrink-0">
          <IconDownload />
          {busy === "geode" ? "Preparing..." : "Android64"}
        </ChunkyButton>
      </div>
    </header>
  );
}
