import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MOD } from "../mods/startpos";
import { useReveal } from "../hooks/useReveal";
import { Chip, SectionHeader, ToggleSwitch } from "./ui";

/* Defaults come straight from the compiled mod.json, so the site can't drift. */
const MOD_SETTINGS: Record<string, { default?: unknown }> = (() => {
  try {
    const raw = MOD.files.find((f) => f.path === "mod.json")?.content ?? "{}";
    return JSON.parse(raw).settings ?? {};
  } catch {
    return {};
  }
})();
const DEFAULT_TEXT = String(MOD_SETTINGS["goal-text"]?.default ?? "Goal!");
const DEFAULT_COLOR = String(MOD_SETTINGS["goal-color"]?.default ?? "#FFC828").toLowerCase();
const MAX_TEXT = 24;

/* The 5-StartPos example level used across the site. */
const STARTS = [10, 30, 50, 70, 90];
const RUNS = STARTS.length;

interface Session {
  sp: number;
  from: number;
  to: number;
  target: number | null; // target StartPos number, null = 100%
}

function sessionsForRun(run: number): Session[] {
  const n = STARTS.length;
  const out: Session[] = [];
  for (let i = 0; i + run <= n; i++) {
    const t = i + run;
    out.push({ sp: i + 1, from: STARTS[i], to: t < n ? STARTS[t] : 100, target: t < n ? t + 1 : null });
  }
  return out;
}

const linkLabel = (s: Session) => `SP${s.sp}->${s.target ? `SP${s.target}` : "100%"}`;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

const BAR_H = "clamp(7px, 1.35vw, 12px)";
const HUD_FONT = "clamp(8px, 1.55vw, 14px)";

export default function GoalPreview() {
  const [run, setRun] = useState(1);
  const [sessIdx, setSessIdx] = useState(0);
  const [text, setText] = useState(DEFAULT_TEXT);
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [show, setShow] = useState(true);
  const [bounce, setBounce] = useState(0);
  const [overlayShift, setOverlayShift] = useState(0);

  const reduced = usePrefersReducedMotion();
  const card = useReveal<HTMLDivElement>();
  const fillRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const sessions = sessionsForRun(run);
  const session = sessions[Math.min(sessIdx, sessions.length - 1)];
  const goal = session.to;
  const isDefault = color.toLowerCase() === DEFAULT_COLOR;
  const shownText = text.slice(0, MAX_TEXT);

  const deaths = 2 + ((session.sp * 7 + run * 3) % 11);
  const fluke = goal < 100 ? Math.min(100, goal + 6) : null;
  const time = `${1 + (session.sp % 3)}m ${String(4 + session.sp * 9).padStart(2, "0")}s`;

  /* Fake attempts: the bar runs from the session start to a bit past the
     goal, and the label bounces when the goal is passed, like in game. */
  useEffect(() => {
    const setBar = (p: number) => {
      if (fillRef.current) fillRef.current.style.width = `${p}%`;
      if (pctRef.current) pctRef.current.textContent = `${p.toFixed(2)}%`;
    };
    if (reduced) {
      setBar(Math.max(session.from, goal - 3));
      return;
    }

    const end = Math.min(100, goal + 6);
    const runMs = 2200 + (end - session.from) * 30;
    const holdMs = 900;
    const start = performance.now();
    let cycle = -1;
    let crossed = false;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const c = Math.floor(elapsed / (runMs + holdMs));
      if (c !== cycle) {
        cycle = c;
        crossed = false;
      }
      const t = Math.min(1, (elapsed - c * (runMs + holdMs)) / runMs);
      const p = session.from + (end - session.from) * t;
      if (!crossed && p >= goal) {
        crossed = true;
        setBounce((b) => b + 1);
      }
      setBar(p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [session.from, goal, reduced]);

  /* Same rule as in game: if the info overlay would cover the goal label,
     move the overlay down below it. */
  useLayoutEffect(() => {
    const measure = () => {
      const o = overlayRef.current;
      const l = labelRef.current;
      if (!o || !l || !show) {
        setOverlayShift(0);
        return;
      }
      const or = o.getBoundingClientRect();
      const lr = l.getBoundingClientRect();
      setOverlayShift((cur) => {
        const top = or.top - cur;
        const bottom = or.bottom - cur;
        const overlapX = or.left < lr.right && or.right > lr.left;
        const overlapY = top < lr.bottom && bottom > lr.top;
        return overlapX && overlapY ? Math.ceil(lr.bottom - top + 4) : 0;
      });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [goal, shownText, show, color, run, sessIdx]);

  const pickRun = (r: number) => {
    setRun(r);
    setSessIdx((i) => Math.min(i, sessionsForRun(r).length - 1));
  };

  return (
    <section id="goal" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6">
      <SectionHeader
        index="02"
        label="goal indicator / introduced in v1.3.0"
        title={
          <>
            The <span className="text-gold-400">goal indicator</span>
          </>
        }
        blurb={
          <>
            A marker on the progress bar at the end of the session you are playing. In Session 1
            (10% - 30%) it sits at <strong className="text-ink">30%</strong>, where StartPos 2 is.
            Change the text and the color below; this preview follows the same rules as the mod.
          </>
        }
      />

      <div ref={card} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
        {/* ---------------- game screen mock ---------------- */}
        <div className="rounded-xl border-2 border-night-500 bg-night-950 p-2 shadow-[0_10px_0_#070b1d] sm:p-3">
          <div
            className="relative aspect-video w-full select-none overflow-hidden rounded-lg"
            style={{ background: "linear-gradient(180deg, #2b1c63 0%, #4630a0 58%, #24185a 100%)" }}
          >
            {/* scenery */}
            <div
              aria-hidden
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)",
                backgroundSize: "8% 14.2%",
              }}
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-[20%] border-t-2 border-[#a99bff]/70 bg-[#1b1245]" />
            <div
              aria-hidden
              className="absolute bottom-[20%] left-[24%] aspect-square h-[10%] rounded-[3px] border-2 border-black bg-cyanx"
            />
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                aria-hidden
                className="absolute bottom-[20%] h-0 w-0 border-x-[clamp(5px,1.1vw,10px)] border-b-[clamp(9px,2vw,18px)] border-x-transparent border-b-black/80"
                style={{ left: `${52 + i * 2.6}%` }}
              />
            ))}

            {/* progress bar, positioned like GD's (top centre) */}
            <div className="absolute left-[36%] w-[28%]" style={{ top: "3.2%" }}>
              <div
                className="relative rounded-full border-2 border-black bg-black/45 p-[2px] shadow-[0_0_0_1px_rgba(255,255,255,0.25)]"
                style={{ height: BAR_H, boxSizing: "content-box" }}
              >
                <div className="h-full w-full overflow-hidden rounded-full">
                  <div ref={fillRef} className="h-full bg-[#3bff3b]" style={{ width: `${session.from}%` }} />
                </div>

                {/* goal marker layer = exactly the fill area */}
                <div className="pointer-events-none absolute" style={{ inset: "2px" }}>
                  {show && (
                    <>
                      <span
                        className="absolute w-[3px] -translate-x-1/2 rounded-sm shadow-[0_0_0_1px_rgba(0,0,0,0.9)]"
                        style={{ left: `${goal}%`, top: "-5px", bottom: "-5px", background: color }}
                      />
                      <span
                        className="absolute h-0 w-0 -translate-x-1/2 border-x-[5px] border-b-[7px] border-x-transparent"
                        style={{
                          left: `${goal}%`,
                          top: "calc(100% + 6px)",
                          borderBottomColor: color,
                          filter: "drop-shadow(0 0 1px #000)",
                        }}
                      />
                      {shownText && (
                        <div
                          ref={labelRef}
                          className="absolute -translate-x-1/2 whitespace-nowrap"
                          style={{ left: `${goal}%`, top: "calc(100% + 14px)" }}
                        >
                          <span
                            key={bounce}
                            className={`inline-block origin-top font-display tracking-wide ${
                              bounce > 0 ? "anim-goal-bounce" : ""
                            } ${isDefault ? "gd-gold" : "gd-text-sm"}`}
                            style={{ fontSize: HUD_FONT, ...(isDefault ? {} : { color }) }}
                          >
                            {shownText}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
              <span
                ref={pctRef}
                className="gd-text-sm absolute top-1/2 -translate-y-1/2 whitespace-nowrap font-display text-white"
                style={{ left: "calc(100% + 8px)", fontSize: HUD_FONT }}
              >
                {session.from.toFixed(2)}%
              </span>
            </div>

            {/* info overlay (top-right, goldFont) */}
            <div
              ref={overlayRef}
              className="absolute right-[1.8%] text-right font-display leading-tight tracking-wide transition-[margin] duration-200"
              style={{ top: `calc(3.2% + ${BAR_H} + 8px)`, marginTop: overlayShift, fontSize: HUD_FONT }}
            >
              <div className="gd-gold">
                RUN {run}/{RUNS} | S{session.sp} &nbsp;{session.from}% - {goal}%
              </div>
              <div className="gd-gold">
                DEATHS {deaths} | {time}
              </div>
              <div className="gd-gold">
                BEST FLUKE {fluke === null ? "--" : `FROM ${session.from}% TO ${fluke}% (${fluke - session.from}%)`}
              </div>
            </div>
          </div>
          <p className="mt-2.5 text-center font-mono text-[11px] text-faint">
            Mock-up of the game screen. The sidebar shows your best fluke: where the attempt started,
            and the furthest it got alive.
          </p>
        </div>

        {/* ---------------- controls ---------------- */}
        <div className="space-y-4 rounded-xl border-2 border-night-500 bg-night-850 p-5 shadow-[0_8px_0_#070b1d]">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-faint">
              Session
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Array.from({ length: RUNS }, (_, i) => i + 1).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => pickRun(r)}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                    r === run
                      ? "border-gold-400/70 bg-gold-400/15 font-semibold text-gold-300"
                      : "border-night-600 bg-night-900 text-muted hover:text-ink"
                  }`}
                >
                  Run {r}
                </button>
              ))}
            </div>
            <div className="mt-2 grid gap-1.5">
              {sessions.map((s, i) => (
                <button
                  key={`${run}-${s.sp}`}
                  type="button"
                  onClick={() => setSessIdx(i)}
                  className={`flex cursor-pointer items-center justify-between rounded-md border px-2.5 py-1.5 text-left font-mono text-xs transition-colors ${
                    s === session
                      ? "border-cyanx/60 bg-cyanx/10 text-cyanx"
                      : "border-night-600 bg-night-900 text-muted hover:text-ink"
                  }`}
                >
                  <span>
                    Session {s.sp} · {linkLabel(s)}
                  </span>
                  <span className="text-faint">goal {s.to}%</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="goal-text" className="font-mono text-[11px] font-semibold uppercase tracking-widest text-faint">
              Goal text
            </label>
            <div className="mt-2 flex items-center gap-2">
              <input
                id="goal-text"
                type="text"
                value={text}
                maxLength={MAX_TEXT}
                onChange={(e) => setText(e.target.value)}
                placeholder="empty = marker only"
                className="min-w-0 flex-1 rounded-md border-2 border-night-600 bg-night-900 px-2.5 py-1.5 font-mono text-sm text-ink outline-none placeholder:text-faint focus:border-gold-400/70"
              />
              <span className="font-mono text-[11px] text-faint">
                {shownText.length}/{MAX_TEXT}
              </span>
            </div>
          </div>

          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-faint">
              Goal color
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <input
                type="color"
                aria-label="Goal color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded-md border-2 border-night-600 bg-night-900 p-0.5"
              />
              <code className="font-mono text-sm text-ink">{color.toUpperCase()}</code>
              {isDefault ? (
                <Chip tone="gold">default</Chip>
              ) : (
                <button
                  type="button"
                  onClick={() => setColor(DEFAULT_COLOR)}
                  className="cursor-pointer rounded-md border border-night-500 bg-night-800 px-2 py-1 font-mono text-[11px] text-muted transition-colors hover:text-ink"
                >
                  reset
                </button>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              The default gold draws the label with the same gold font as the info overlay. Any other
              color uses the white font, tinted, so the color comes out exactly as picked.
            </p>
          </div>

          <div className="flex items-center justify-between border-t-2 border-night-700 pt-4">
            <span className="text-sm font-semibold text-ink">Show goal indicator</span>
            <ToggleSwitch checked={show} onChange={setShow} label="Show goal indicator" />
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border-2 border-night-600 bg-night-850 p-4">
          <div className="font-display text-sm text-gold-300">Lines up with the bar</div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            In 2.2 the progress bar can be time based, so a StartPos&apos;s % can differ from its
            position. The first time you pass a StartPos the mod records what the bar showed there
            and uses that from then on.
          </p>
        </div>
        <div className="rounded-xl border-2 border-night-600 bg-night-850 p-4">
          <div className="font-display text-sm text-mint">Follows your session</div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            The goal is always the end of the session you started from: the next StartPos in Run 1,
            further away in later Runs, and 100% for the last session.
          </p>
        </div>
        <div className="rounded-xl border-2 border-night-600 bg-night-850 p-4">
          <div className="font-display text-sm text-cyanx">Stays out of the way</div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            The label sits just under the bar. If the info overlay would cover it, the overlay moves
            down. The marker hides with the bar and in platformer levels.
          </p>
        </div>
      </div>
    </section>
  );
}
