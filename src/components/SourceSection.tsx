import { useState } from "react";
import { useReveal } from "../hooks/useReveal";
import { copyText, useDownloads } from "../lib/download";
import { lineCount, renderCode } from "../lib/highlight";
import { MOD } from "../mods/startpos";
import { ChunkyButton, IconCheck, IconCopy, IconDownload, SectionHeader } from "./ui";

const LANG_LABEL: Record<string, string> = {
  json: "JSON",
  cpp: "C++",
  cmake: "CMake",
  md: "Markdown",
  yaml: "YAML",
  sh: "Shell",
};

export default function SourceSection() {
  const [active, setActive] = useState(1);
  const [copied, setCopied] = useState(false);
  const { busy, downloadSource } = useDownloads();
  const grid = useReveal<HTMLDivElement>();
  const file = MOD.files[active] ?? MOD.files[0];

  return (
    <section id="source" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6">
      <SectionHeader
        index="07"
        label="source"
        title={
          <>
            The full source, <span className="text-cyanx">as compiled</span>
          </>
        }
        blurb="These are the files the download was built from, read straight from the project folder."
      />

      <div ref={grid} className="grid gap-5 lg:grid-cols-[270px_1fr]">
        <div className="flex gap-2 overflow-x-auto pb-1 lg:max-h-[640px] lg:flex-col lg:overflow-y-auto lg:overflow-x-visible lg:pb-0 lg:pr-1">
          {MOD.files.map((f, i) => (
            <button
              key={f.path}
              onClick={() => setActive(i)}
              className={`min-w-52 shrink-0 cursor-pointer rounded-xl border-2 px-3.5 py-2.5 text-left transition-colors lg:min-w-0 ${
                i === active
                  ? "border-gold-400/70 bg-night-700"
                  : "border-night-600 bg-night-850 hover:border-cyanx/50 hover:bg-night-800"
              }`}
            >
              <span className={`block truncate font-mono text-[13px] font-semibold ${i === active ? "text-gold-300" : "text-ink"}`}>
                {f.path}
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-muted">{f.blurb}</span>
            </button>
          ))}
        </div>

        <div className="min-w-0 overflow-hidden rounded-xl border-2 border-night-500 bg-night-950 shadow-[0_8px_0_#070b1d]">
          <div className="flex flex-wrap items-center gap-3 border-b-2 border-night-700 bg-night-800 px-4 py-2.5">
            <span className="font-mono text-sm font-semibold text-ink">{file.path}</span>
            <span className="rounded border border-night-500 bg-night-900 px-1.5 py-px font-mono text-[10px] uppercase tracking-wider text-cyanx">
              {LANG_LABEL[file.lang] ?? file.lang}
            </span>
            <span className="font-mono text-xs text-faint">{lineCount(file.content)} lines</span>
            <button
              onClick={async () => {
                if (await copyText(file.content)) {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1400);
                }
              }}
              className="ml-auto flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 font-mono text-xs text-muted transition-colors hover:bg-night-700 hover:text-ink"
            >
              {copied ? <IconCheck className="h-3.5 w-3.5 text-mint" /> : <IconCopy className="h-3.5 w-3.5" />}
              {copied ? "copied" : "copy"}
            </button>
          </div>
          <pre
            key={file.path}
            className="max-h-[590px] overflow-auto whitespace-pre p-5 font-mono text-[13px] leading-6 text-ink/90"
          >
            {renderCode(file.content, file.lang)}
          </pre>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border-2 border-night-500 bg-night-850 p-5 sm:flex-row sm:items-center">
        <p className="text-sm leading-relaxed text-muted">
          The zip holds all {MOD.files.length} files plus the logo, ready for{" "}
          <code className="font-mono text-xs text-ink">geode build</code>.
        </p>
        <ChunkyButton variant="outline" onClick={downloadSource} disabled={busy !== null} className="shrink-0">
          <IconDownload />
          {busy === "zip" ? "Zipping…" : MOD.filenameSourceZip}
        </ChunkyButton>
      </div>
    </section>
  );
}
