import logo from "../assets/logo.png";
import { useDownloads } from "../lib/download";
import { MOD } from "../mods/startpos";
import { Chip, ChunkyButton, IconDownload } from "./ui";

export default function Hero() {
  const { busy, error, downloadGeode, downloadSource } = useDownloads();
  const kb = Math.round(MOD.build.sizeBytes / 1024);

  return (
    <section id="top" className="relative z-10 overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-12 pt-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pb-24 lg:pt-20">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="cyan">Geode {MOD.geode}</Chip>
            <Chip tone="gold">Geometry Dash {MOD.gd}</Chip>
            <Chip tone="mint">Android 64-bit</Chip>
          </div>

          <h1 className="gd-text mt-6 font-display text-[clamp(2.7rem,7.5vw,5.4rem)] leading-[0.98] text-ink">
            StartPos Practice<span className="text-gold-400">+</span>
          </h1>
          <p className="mt-4 font-display text-xl tracking-wide text-cyanx sm:text-2xl">
            Practice the goal. Keep the fluke.
          </p>

          <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg">
            Practice in your clone. Track 0% to every saved checkpoint in the original, with Jump locked.
            Mobile-first menus, built for <strong className="text-ink">Android 64-bit</strong>.
          </p>
          <p className="mt-4 text-sm font-semibold text-muted">by <span className="text-gold-300">{MOD.developer}</span></p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <ChunkyButton size="lg" onClick={downloadGeode} disabled={busy !== null} className="min-h-12 w-full sm:w-auto">
              <IconDownload className="h-5 w-5" />
              {busy === "geode" ? "Preparing..." : "Download for Android64"}
            </ChunkyButton>
            <ChunkyButton size="lg" variant="outline" onClick={downloadSource} disabled={busy !== null} className="min-h-12 w-full sm:w-auto">
              {busy === "zip" ? "Zipping…" : "Source (.zip)"}
            </ChunkyButton>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border-2 border-coral/60 bg-coral/10 px-3 py-2 text-sm text-coral">
              Download failed: {error}
            </div>
          )}

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-faint">
            {MOD.version} / {kb} KB / arm64-v8a<br />
            Replace the package, keep your saves, and restart Geode.
          </p>
        </div>

        {/* mod card */}
        <div className="relative mx-auto hidden w-full max-w-md lg:block">
          <div
            aria-hidden
            className="absolute inset-0 translate-x-3.5 translate-y-3.5 rounded-xl border-2 border-gold-400/30"
          />
          <div className="relative overflow-hidden rounded-xl border-2 border-night-500 bg-night-850 shadow-[0_10px_0_#070b1d]">
            <div className="flex items-center gap-4 border-b-2 border-night-700 bg-night-800 p-5">
              <img src={logo} alt="StartPos Practice+ logo" className="h-16 w-16 rounded-xl border-2 border-night-500" />
              <div className="min-w-0">
                <div className="font-display text-xl text-ink">
                  StartPos Practice<span className="text-gold-400">+</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="font-mono text-xs text-muted">by {MOD.developer}</span>
                  <Chip tone="gold">{MOD.version}</Chip>
                </div>
              </div>
            </div>

            <div className="p-5">
              <p className="text-sm leading-relaxed text-muted">{MOD.description}</p>
              <dl className="mt-5 grid grid-cols-2 gap-2 font-mono text-xs">
                <div className="col-span-2 rounded-lg border border-night-600 bg-night-900 px-3 py-2">
                  <dt className="text-[10px] uppercase tracking-widest text-faint">mod id</dt>
                  <dd className="mt-0.5 truncate text-cyanx">{MOD.id}</dd>
                </div>
                <div className="rounded-lg border border-night-600 bg-night-900 px-3 py-2">
                  <dt className="text-[10px] uppercase tracking-widest text-faint">needs geode</dt>
                  <dd className="mt-0.5 text-ink">{MOD.geode}</dd>
                </div>
                <div className="rounded-lg border border-night-600 bg-night-900 px-3 py-2">
                  <dt className="text-[10px] uppercase tracking-widest text-faint">needs gd</dt>
                  <dd className="mt-0.5 text-ink">{MOD.gd}</dd>
                </div>
              </dl>
            </div>

            <div className="border-t-2 border-night-700 bg-night-800/60 p-5">
              <ChunkyButton className="w-full" onClick={downloadGeode} disabled={busy !== null}>
                <IconDownload />
                {busy === "geode" ? "Preparing…" : "Download for Android"}
              </ChunkyButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
