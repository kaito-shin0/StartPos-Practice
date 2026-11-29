import { useReveal } from "../hooks/useReveal";
import { Chip, SectionHeader } from "./ui";

const STAIRCASE = [
  {
    run: "Run 1",
    skip: "Skip 0 (default)",
    count: "5 sessions",
    sessions: ["SP1 → SP2", "SP2 → SP3", "SP3 → SP4", "SP4 → SP5", "SP5 → 100%"],
  },
  {
    run: "Run 2",
    skip: "Skip 1 session",
    count: "4 sessions",
    sessions: ["SP1 → SP3", "SP2 → SP4", "SP3 → SP5", "SP4 → 100%"],
  },
  {
    run: "Run 3",
    skip: "Skip 2 sessions",
    count: "3 sessions",
    sessions: ["SP1 → SP4", "SP2 → SP5", "SP3 → 100%"],
  },
  {
    run: "Run 4",
    skip: "Skip 3 sessions",
    count: "2 sessions",
    sessions: ["SP1 → SP5", "SP2 → 100%"],
  },
  {
    run: "Run 5",
    skip: "Skip 4 sessions",
    count: "1 session",
    sessions: ["SP1 → 100%"],
  },
];

export default function Fixes() {
  const grid = useReveal<HTMLDivElement>();
  const note = useReveal<HTMLDivElement>();

  return (
    <section id="fixes" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6">
      <SectionHeader
        index="03"
        label="clone practice / existing progression"
        title={
          <>
            Clone practice keeps its <span className="text-gold-400">Run Progression</span>
          </>
        }
        blurb={
          <>
            Your StartPos copy keeps the existing practice method. It starts on <strong className="text-ink">Run 1</strong>. When you complete all
            sessions in a Run — or press the <strong className="text-mint">Next Run</strong> button —
            the mod moves to the next Run and skips one more StartPos per session.
            {" "}The linked original uses separate 0%-to-SP targets instead, with no jumps.
          </>
        }
      />

      <div
        ref={grid}
        className="overflow-hidden rounded-xl border-2 border-night-500 bg-night-850 shadow-[0_8px_0_#070b1d]"
      >
        <div className="border-b-2 border-night-700 bg-night-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-base text-ink">
            Example with 5 StartPos objects (SP1 .. SP5)
          </span>
          <Chip tone="cyan">Run R spans R links (StartPos i → i + R)</Chip>
        </div>

        <div className="divide-y-2 divide-night-700/70">
          {STAIRCASE.map((item, idx) => (
            <div
              key={item.run}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3 shrink-0">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-night-950 bg-gold-400 font-display text-base text-night-950 shadow-[0_2px_0_#070b1d]">
                  {idx + 1}
                </span>
                <div>
                  <div className="font-display text-base text-ink">{item.run}</div>
                  <div className="font-mono text-xs text-muted">
                    {item.skip} · {item.count}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {item.sessions.map((s) => (
                  <span
                    key={s}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${
                      s.endsWith("100%")
                        ? "border-gold-400/60 bg-gold-400/15 text-gold-300"
                        : "border-night-500 bg-night-900 text-cyanx"
                    }`}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        ref={note}
        className="mt-6 grid gap-4 md:grid-cols-3"
      >
        <div className="rounded-xl border-2 border-night-600 bg-night-850 p-4">
          <div className="font-display text-sm text-mint">1. Starts on Run 1</div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Entering a level never bumps the Run counter on its own. A brand-new level (or hitting Reset)
            always begins on <strong>Run 1</strong>.
          </p>
        </div>
        <div className="rounded-xl border-2 border-night-600 bg-night-850 p-4">
          <div className="font-display text-sm text-gold-300">2. Two Ways to Advance</div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Beat (or check off) every session in the current Run to auto-advance to <strong>Run + 1</strong>,
            or press <strong>Next Run</strong> / <strong>Prev Run</strong> manually in the pause menu.
          </p>
        </div>
        <div className="rounded-xl border-2 border-night-600 bg-night-850 p-4">
          <div className="font-display text-sm text-cyanx">3. Smart Target Handoff</div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            When advancing from Run 1 (SP5 → 100%) to Run 2, SP5 is skipped — so your respawn target
            automatically shifts to Run 2&apos;s final session (SP4 → 100%).
          </p>
        </div>
      </div>
    </section>
  );
}
