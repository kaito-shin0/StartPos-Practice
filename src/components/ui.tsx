import React, { useId, useState } from "react";
import { useReveal } from "../hooks/useReveal";
import { copyText } from "../lib/download";

/* ------------------------------------------------------------------ */
/*  Icons (inline SVG, stroked to match currentColor)                  */
/* ------------------------------------------------------------------ */

export function IconDownload({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <path
        d="M10 3v9m0 0l-3.5-3.5M10 12l3.5-3.5M4 15.5h12"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconCopy({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <rect x="7" y="7" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M13 4.5V4a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function IconCheck({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <path d="M4 10.5l4 4 8-9" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconExternal({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <path
        d="M8 5H5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3M11 3h6v6M17 3L9 11"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconReset({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <path
        d="M4 8a6.5 6.5 0 111.2 5.6M4 8V3.5M4 8h4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Buttons & chips                                                    */
/* ------------------------------------------------------------------ */

type Variant = "gold" | "outline" | "ghost" | "mint";

export function ChunkyButton({
  variant = "gold",
  size = "md",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
}) {
  const base =
    "inline-flex items-center justify-center gap-2 font-display tracking-wide rounded-xl border-2 transition-all duration-150 select-none cursor-pointer " +
    "active:translate-y-[3px] disabled:opacity-60 disabled:pointer-events-none";
  const variants: Record<Variant, string> = {
    gold: "bg-gold-400 text-night-950 border-night-950 shadow-[0_5px_0_#070b1d] hover:bg-gold-300 active:shadow-[0_2px_0_#070b1d]",
    mint: "bg-mint text-night-950 border-night-950 shadow-[0_5px_0_#070b1d] hover:brightness-110 active:shadow-[0_2px_0_#070b1d]",
    outline:
      "bg-night-800 text-ink border-night-500 shadow-[0_5px_0_#070b1d] hover:border-cyanx/70 hover:text-cyanx active:shadow-[0_2px_0_#070b1d]",
    ghost: "bg-transparent text-muted border-transparent hover:text-ink shadow-none active:translate-y-0",
  };
  const sizes = {
    sm: "text-sm px-3.5 py-1.5",
    md: "text-base px-5 py-2.5",
    lg: "text-lg px-7 py-3",
  };
  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />;
}

export function Chip({
  children,
  tone = "muted",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "muted" | "cyan" | "gold" | "mint" | "coral";
  className?: string;
}) {
  const tones = {
    muted: "text-muted border-night-500 bg-night-800",
    cyan: "text-cyanx border-cyanx/40 bg-cyanx/10",
    gold: "text-gold-300 border-gold-400/40 bg-gold-400/10",
    mint: "text-mint border-mint/40 bg-mint/10",
    coral: "text-coral border-coral/40 bg-coral/10",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Section header with scroll reveal                                  */
/* ------------------------------------------------------------------ */

export function SectionHeader({
  index,
  label,
  title,
  blurb,
}: {
  index: string;
  label: string;
  title: React.ReactNode;
  blurb?: React.ReactNode;
}) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className="mb-10 max-w-3xl">
      <div className="mb-3 flex items-center gap-3">
        <span className="shrink-0 whitespace-nowrap font-mono text-sm font-semibold text-cyanx">
          {"//"} {index}
        </span>
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-faint">
          {label}
        </span>
        <span className="h-px flex-1 bg-gradient-to-r from-night-500 to-transparent" />
      </div>
      <h2 className="font-display text-4xl leading-tight text-ink sm:text-5xl">{title}</h2>
      {blurb && <p className="mt-4 text-lg leading-relaxed text-muted">{blurb}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  GD spike strip divider                                             */
/* ------------------------------------------------------------------ */

export function SpikeDivider({ flip = false, className = "" }: { flip?: boolean; className?: string }) {
  const raw = useId();
  const id = `spk-${raw.replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <div aria-hidden className={`relative -my-px ${className}`}>
      <svg
        className={`block h-6 w-full ${flip ? "rotate-180" : ""}`}
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id={id} width="44" height="24" patternUnits="userSpaceOnUse">
            <path d="M0 24 L22 1 L44 24 Z" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="24" fill={`url(#${id})`} />
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Toggle switch                                                      */
/* ------------------------------------------------------------------ */

export function ToggleSwitch({
  checked,
  onChange,
  disabled = false,
  label,
}: {
  checked: boolean;
  onChange?: (v: boolean) => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`relative h-7 w-13 shrink-0 cursor-pointer rounded-lg border-2 transition-colors duration-200 ${
        checked ? "border-night-950 bg-mint" : "border-night-500 bg-night-700"
      } ${disabled ? "cursor-default opacity-80" : ""}`}
      style={{ width: 52 }}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-md border-2 border-night-950 shadow-[0_2px_0_rgba(7,11,29,.5)] transition-all duration-200 ${
          checked ? "left-[26px] bg-night-950" : "left-0.5 bg-muted"
        }`}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Terminal block with copy                                           */
/* ------------------------------------------------------------------ */

export interface TermLine {
  text: string;
  kind?: "cmd" | "out" | "comment";
}

export function Terminal({ lines, className = "" }: { lines: TermLine[]; className?: string }) {
  const [copied, setCopied] = useState(false);
  const full = lines
    .map((l) => (l.kind === "cmd" ? `$ ${l.text}` : l.kind === "comment" ? `  ${l.text}` : l.text))
    .join("\n");

  return (
    <div className={`overflow-hidden rounded-xl border-2 border-night-500 bg-night-950 shadow-[0_6px_0_#070b1d] ${className}`}>
      <div className="flex items-center justify-between border-b-2 border-night-700 bg-night-800 px-4 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-coral/80" />
          <span className="h-3 w-3 rounded-full bg-gold-400/80" />
          <span className="h-3 w-3 rounded-full bg-mint/80" />
          <span className="ml-3 font-mono text-xs text-faint">geode — bash</span>
        </div>
        <button
          onClick={async () => {
            if (await copyText(full)) {
              setCopied(true);
              setTimeout(() => setCopied(false), 1400);
            }
          }}
          className="flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 font-mono text-xs text-muted transition-colors hover:bg-night-700 hover:text-ink"
        >
          {copied ? <IconCheck className="h-3.5 w-3.5 text-mint" /> : <IconCopy className="h-3.5 w-3.5" />}
          {copied ? "copied" : "copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-7">
        {lines.map((l, i) => (
          <div key={i} className="whitespace-pre">
            {l.kind === "cmd" ? (
              <>
                <span className="select-none text-gold-400">❯ </span>
                <span className="text-ink">{l.text}</span>
              </>
            ) : l.kind === "comment" ? (
              <span className="tok-com">{l.text}</span>
            ) : (
              <span className="text-mint">{l.text}</span>
            )}
          </div>
        ))}
      </pre>
    </div>
  );
}
