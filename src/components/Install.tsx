import { useState } from "react";
import { useReveal } from "../hooks/useReveal";
import { copyText, useDownloads } from "../lib/download";
import { MOD } from "../mods/startpos";
import { ChunkyButton, IconCheck, IconCopy, IconDownload, SectionHeader, Terminal } from "./ui";

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-night-950 bg-gold-400 font-display text-lg text-night-950 shadow-[0_3px_0_#070b1d]">
        {n}
      </span>
      <div className="min-w-0 flex-1 pt-1">
        <h4 className="font-bold text-ink">{title}</h4>
        <div className="mt-1 text-sm leading-relaxed text-muted">{children}</div>
      </div>
    </li>
  );
}

export default function Install() {
  const { busy, error, downloadGeode, downloadSource } = useDownloads();
  const [copied, setCopied] = useState(false);
  const left = useReveal<HTMLDivElement>();
  const right = useReveal<HTMLDivElement>();
  const path = MOD.build.androidModsPath;

  return (
    <section id="install" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6">
      <SectionHeader
        index="06"
        label="install"
        title={
          <>
            Install on <span className="text-gold-400">Android</span>
          </>
        }
        blurb={
          <>
            The download is a compiled build for 64-bit Android phones. You need Geometry Dash{" "}
            {MOD.gd} and Geode {MOD.geode}.
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div ref={left} className="rounded-xl border-2 border-night-500 bg-night-850 p-6 shadow-[0_8px_0_#070b1d] sm:p-7">
          <ol className="space-y-7">
            <Step n={1} title="Remove the old version">
              Replace the previous{" "}
              <code className="font-mono text-xs text-ink">{MOD.filenameGeode}</code> from the mods
              folder below. If a cached folder named{" "}
              <code className="font-mono text-xs text-ink">geode/unzipped/{MOD.id}</code> exists,
              delete that too, so Geode can&apos;t load the old copy.
              <p className="mt-2 text-gold-300">Keep the mod&apos;s save folder. Your existing runs, checklist and goal settings carry over.</p>
            </Step>

            <Step n={2} title="Download the Android64 update">
              <ChunkyButton size="sm" className="mt-1" onClick={downloadGeode} disabled={busy !== null}>
                <IconDownload />
                {busy === "geode" ? "Preparing..." : "Download Android64 .geode"}
              </ChunkyButton>
              {error && <p className="mt-2 text-coral">Download failed: {error}</p>}
              <p className="mt-2">
                If your browser saves it as <code className="font-mono text-xs">.zip</code>, rename it
                back to <code className="font-mono text-xs">.geode</code>.
              </p>
              <p className="mt-2">
                The message-title split and combined recap are in the source download below and appear
                in-game after a rebuild.
              </p>
            </Step>

            <Step n={3} title="Move it into the mods folder">
              Use any file manager to move the file here:
              <div className="mt-2 flex items-start gap-2 rounded-lg border-2 border-night-600 bg-night-900 p-3">
                <code className="min-w-0 flex-1 break-all font-mono text-[13px] leading-relaxed text-ink">{path}</code>
                <button
                  onClick={async () => {
                    if (await copyText(path)) {
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    }
                  }}
                  className="flex shrink-0 cursor-pointer items-center gap-1 rounded bg-night-800 px-2.5 py-1 font-mono text-xs text-muted transition-colors hover:text-ink"
                >
                  {copied ? <IconCheck className="h-3.5 w-3.5 text-mint" /> : <IconCopy className="h-3.5 w-3.5" />}
                  {copied ? "copied" : "copy"}
                </button>
              </div>
            </Step>

            <Step n={4} title="Save the link once in your StartPos copy">
              Restart through Geode, open the clone and go to <strong className="text-gold-300">Practice+ / Profile</strong>.
              Save the original level ID again to capture its checkpoint map, then tap <strong className="text-ink">Open original</strong>.
              On the original, Session 1 is 0% to SP1 and Jump is locked. Keep your previous saves.
            </Step>
          </ol>
        </div>

        <div ref={right} className="space-y-5">
          <div className="rounded-xl border-2 border-night-500 bg-night-850 p-5 shadow-[0_8px_0_#070b1d]">
            <h3 className="font-display text-lg text-ink">About this build</h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              <li>
                <span className="text-mint">✔</span> Contains the 64-bit Android binary. The download
                button checks for it every time.
              </li>
              <li>
                <span className="text-mint">✔</span> Built with {MOD.build.toolchain}.
              </li>
              <li>
                <span className="text-gold-300">•</span> 32-bit Android, Windows, macOS and iOS are not
                included yet. Source is provided; those platform builds have not been tested here.
              </li>
            </ul>
            <div className="mt-4 rounded-lg border border-night-600 bg-night-900 px-3 py-2">
              <div className="font-mono text-[10px] uppercase tracking-widest text-faint">sha-256</div>
              <code className="mt-1 block break-all font-mono text-[11px] text-muted">{MOD.build.sha256}</code>
            </div>
          </div>

          <div className="rounded-xl border-2 border-night-500 bg-night-850 p-5 shadow-[0_8px_0_#070b1d]">
            <h3 className="font-display text-lg text-ink">Build it yourself</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Needs the Geode CLI, CMake and Android NDK r29.
            </p>
            <Terminal
              className="mt-3"
              lines={[
                { text: "geode sdk install && geode sdk update v6.0.0", kind: "cmd" },
                { text: "geode sdk install-binaries --platform android64", kind: "cmd" },
                { text: "geode build -p android64 --ndk ~/android-ndk-r29 --config Release", kind: "cmd" },
                { text: `✔ ${MOD.filenameGeode}`, kind: "out" },
              ]}
            />
            <ChunkyButton size="sm" variant="outline" className="mt-4" onClick={downloadSource} disabled={busy !== null}>
              <IconDownload />
              {busy === "zip" ? "Zipping…" : MOD.filenameSourceZip}
            </ChunkyButton>
          </div>
        </div>
      </div>
    </section>
  );
}
