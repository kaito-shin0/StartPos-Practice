import logo from "../assets/logo.png";
import { MOD } from "../mods/startpos";
import { IconExternal } from "./ui";

const LINKS = [
  { href: "https://geode-sdk.org", label: "Geode" },
  { href: "https://docs.geode-sdk.org", label: "Geode docs" },
  { href: "https://github.com/geode-sdk/geode", label: "Geode SDK on GitHub" },
];

export default function Footer() {
  return (
    <footer className="relative z-10">
      <div className="gd-ground h-9 border-t-4 border-cyanx/50" />
      <div className="border-t-2 border-night-800 bg-night-950">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <img src={logo} alt="" className="h-10 w-10 rounded-lg border-2 border-night-600" />
              <span className="font-display text-xl text-ink">
                StartPos Practice<span className="text-gold-400">+</span>
              </span>
            </div>
            <p className="mt-3 font-mono text-xs text-faint">
              by {MOD.developer} / {MOD.version} / Android64<br />Geode {MOD.geode} / GD {MOD.gd}
            </p>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-faint">
              Not affiliated with RobTop Games. Geometry Dash is © RobTop Games AB.
            </p>
          </div>

          <ul className="space-y-2.5">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition-colors hover:text-gold-300"
                >
                  {l.label}
                  <IconExternal />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
