import { useState } from "react";
import { MOD } from "../mods/startpos";
import { useReveal } from "../hooks/useReveal";
import { SectionHeader, IconCheck } from "./ui";

const ROWS = 3;
const FIVE = [4.2, 10.3, 15.8, 24.4, 94];
const EIGHTEEN = [4.2, 10.3, 15.8, 19.4, 24.4, 28, 30.9, 36.1, 42.3, 48.9, 54.6, 67, 72, 77, 82, 87, 91, 94];
type Mode = "original" | "clone";
const button = "min-h-11 cursor-pointer rounded-lg border-2 border-night-950 px-3 py-2 font-display text-xs text-gold-300 shadow-[0_2px_0_#070b1d] [text-shadow:1px_1px_0_#070b1d] transition-colors hover:brightness-110 disabled:cursor-default disabled:opacity-40";

export default function PracticePreview() {
  const [mode, setMode] = useState<Mode>("original");
  const [count, setCount] = useState(5);
  const [run, setRun] = useState(1);
  const [page, setPage] = useState(0);
  const [auto, setAuto] = useState(0);
  const [tracking, setTracking] = useState(true);
  const [assisted, setAssisted] = useState(false);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState("Original mode: Session 1 starts at 0% and targets SP1.");
  const reveal = useReveal<HTMLDivElement>();
  const starts = count === 5 ? FIVE : EIGHTEEN;
  const original = mode === "original";
  const list = original ? starts.map((to, i) => ({ i, from: 0, to, link: `0% -> SP${i + 1}` }))
    : starts.slice(0, starts.length - run + 1).map((from, i) => ({ i, from, to: starts[i + run] ?? 100, link: `SP${i + 1} -> ${i + run < starts.length ? `SP${i + run + 1}` : "100%"}` }));
  const pages = Math.max(1, Math.ceil(list.length / ROWS));
  const currentPage = Math.min(page, pages - 1);
  const keyFor = (i: number) => `${mode}:${count}:${original ? i + 1 : run}:${i}`;
  const checked = list.filter((row) => done[keyFor(row.i)]).length;

  const chooseMode = (next: Mode) => {
    setMode(next); setPage(0); setRun(1); setAssisted(false);
    setMessage(next === "original" ? "Original mode: no teleporting, no injected objects." : "Clone practice: Jump and auto-jump remain available here.");
  };
  const chooseRun = (r: number) => {
    const next = Math.max(1, Math.min(starts.length, r));
    setRun(next);
    setMessage(original ? `Target ${next} selected. Restart from 0% to track it. No teleport occurred.` : `Run ${next} selected.`);
  };
  const complete = () => {
    if (!tracking || assisted) { setMessage("Original guard: this assisted or disabled attempt is not recorded."); return; }
    setDone((old) => ({ ...old, [keyFor(run - 1)]: true }));
    setMessage(`Clean 0% -> SP${run} goal reached. Gameplay continues normally.`);
    if (run < starts.length) setRun(run + 1);
  };

  return (
    <section id="menu" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeader index="01" label={`mobile menu / ${MOD.version}`}
        title={<>Your original level.<br /><span className="text-gold-400">Every goal starts at 0%.</span></>}
        blurb="Import the checkpoints from your StartPos copy once. On the original, track 0% to SP1, SP2 or any saved target without changing the level or your spawn." />
      <div ref={reveal} className="grid items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="min-w-0">
          <div className="mb-4 grid grid-cols-2 gap-2" role="group" aria-label="Practice mode preview">
            {(["original", "clone"] as const).map((m) => <button key={m} aria-pressed={m === mode} onClick={() => chooseMode(m)} className={`min-h-12 cursor-pointer rounded-lg border-2 px-4 text-sm font-semibold ${m === mode ? "border-cyanx bg-cyanx/10 text-ink" : "border-night-600 text-muted"}`}>{m === "original" ? "Original / from 0%" : "Clone / StartPos practice"}</button>)}
          </div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <label htmlFor="preview-count" className="text-sm text-muted">Saved clone checkpoints</label>
            <select id="preview-count" value={count} onChange={(e) => { setCount(Number(e.target.value)); setRun(1); setPage(0); }} className="min-h-11 rounded-lg border border-night-500 bg-night-900 px-3 text-sm text-ink">
              <option value={5}>5 StartPos</option><option value={18}>18 StartPos</option>
            </select>
          </div>
          <div data-testid="practice-popup" className="rounded-xl border-[3px] border-[#bfc6dd] bg-[#373b45] p-3 shadow-[0_8px_0_#070b1d] sm:p-5">
            <h3 className="gd-text-sm text-center font-display text-xl text-gold-400">StartPos Practice</h3>
            <p className="mt-2 text-center text-sm font-bold text-mint">{original ? `ORIGINAL | From 0% | Target ${run}/${starts.length}` : `Run ${run}/${starts.length} | ${checked}/${list.length} done`}</p>
            <p className="mt-1 text-center text-xs leading-relaxed text-gold-300">{original ? "Read-only goals. Jump and auto-jump locked." : "Clone practice. Your original stays separate."}</p>
            <div className="mt-4 space-y-2">
              {list.slice(currentPage * ROWS, currentPage * ROWS + ROWS).map((row) => <div key={`${mode}-${run}-${row.i}`} data-testid="session-row" className={`flex min-h-20 items-center gap-2 rounded-md px-3 py-3 ${original && row.i + 1 === run ? "bg-[#285979]" : "bg-black/25"}`}>
                {original ? <span className="w-5 shrink-0 text-mint">{done[keyFor(row.i)] ? <IconCheck /> : "-"}</span> :
                  <button role="checkbox" aria-label={`Session ${row.i + 1} done`} aria-checked={!!done[keyFor(row.i)]} onClick={() => setDone((old) => ({...old, [keyFor(row.i)]: !old[keyFor(row.i)]}))} className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded border-2 border-[#a5afc7] text-mint">{done[keyFor(row.i)] && <IconCheck />}</button>}
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[13px] leading-relaxed text-gold-300 sm:text-sm">Session {row.i + 1} <span className="block sm:inline">{row.from}% - {row.to}%</span></p>
                  <p className="mt-1 text-xs text-[#c8d0f0]">{row.link}</p>
                  <p className="mt-1 text-xs text-[#c8d0f0]">0 deaths / no fluke yet / 0s</p>
                </div>
                <button aria-label={original ? `Track session ${row.i + 1}` : `Jump to session ${row.i + 1}`} onClick={() => original ? chooseRun(row.i + 1) : setMessage(`Jumped to Session ${row.i + 1} in the clone only.`)} className={`${button} shrink-0 ${original ? "bg-[#278bc5]" : "bg-[#7ade2d]"}`}>{original ? (row.i + 1 === run ? "Selected" : "Track") : "Jump"}</button>
              </div>)}
            </div>
            <div data-testid="page-navigation" className="mt-4 flex min-h-11 items-center justify-center gap-6 border-b border-white/10 pb-3">
              <button aria-label="Previous page" disabled={currentPage === 0} onClick={() => setPage(page - 1)} className="h-11 w-11 cursor-pointer text-xl font-bold text-mint disabled:opacity-30">&lt;</button>
              <span className="text-sm font-bold text-ink">Page {currentPage + 1}/{pages}</span>
              <button aria-label="Next page" disabled={currentPage === pages - 1} onClick={() => setPage(page + 1)} className="h-11 w-11 cursor-pointer text-xl font-bold text-mint disabled:opacity-30">&gt;</button>
            </div>
            <p className="my-3 text-center text-xs font-semibold text-gold-300">Run {run}: 0 deaths / 0s | All runs: 0 deaths / 0s</p>
            <div data-testid="action-navigation" className="grid grid-cols-3 gap-2">
              <button disabled={original} onClick={() => setAuto((a) => (a + 1) % 3)} className={`${button} bg-[#637083]`}>{original ? "Jump locked" : ["Auto: 10->9", "Auto: 5->6", "Auto: Off"][auto]}</button>
              <button onClick={() => document.querySelector("#autoswitch")?.scrollIntoView({behavior:"smooth"})} className={`${button} bg-[#278bc5]`}>Profile</button>
              <button onClick={() => setMessage("Recap queued in this demo only. No Discord request was sent.")} className={`${button} bg-[#278bc5]`}>Send recap</button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button role="switch" aria-checked={tracking} aria-label="Track this level" onClick={() => setTracking(!tracking)} className={`${button} bg-[#637083]`}>Track: {tracking ? "On" : "Off"}</button>
              <button disabled={run <= 1} onClick={() => chooseRun(run - 1)} className={`${button} bg-[#637083]`}>Prev Run</button>
              <button disabled={run >= starts.length} onClick={() => chooseRun(run + 1)} className={`${button} bg-[#7ade2d]`}>Next Run</button>
              <button onClick={() => {setRun(1); setPage(0); setDone({}); setMessage("Demo reset to Run 1.");}} className={`${button} bg-[#bb4c5a]`}>Reset</button>
            </div>
          </div>
          <p role="status" className="mt-4 min-h-12 text-sm leading-relaxed text-cyanx">{message}</p>
          {original && <div className="flex flex-wrap items-center gap-4 border-t border-night-600 pt-4">
            <button onClick={complete} className="min-h-11 cursor-pointer rounded-lg border-2 border-mint/50 px-4 text-sm font-bold text-mint">Simulate clean target</button>
            <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={assisted} onChange={(e) => setAssisted(e.target.checked)} className="h-5 w-5 accent-[#45d8ff]" />Assisted attempt (demo)</label>
          </div>}
          <p className="mt-3 text-xs leading-relaxed text-faint">Browser preview with sample data. No game files, scores or Discord messages are changed.</p>
        </div>
        <div className="space-y-6 border-t border-night-600 pt-6 lg:border-t-0 lg:pt-0">
          <div><h3 className="font-display text-lg text-ink">Checkpoint map, not a teleport</h3><p className="mt-2 text-base leading-7 text-muted">The clone supplies checkpoint percentages. The original reads that saved map even though it has no StartPos objects. Selecting a goal only changes tracking for your next attempt.</p></div>
          <div><h3 className="font-display text-lg text-ink">A footer that fits</h3><p className="mt-2 text-base leading-7 text-muted">Three larger rows per page. Page arrows have their own row, above Profile and Send recap. The native popup scales to the available screen size.</p></div>
          <div className="border-l-2 border-gold-400 pl-4"><h3 className="text-base font-bold text-gold-300">Original guard, not a ban guarantee</h3><p className="mt-2 text-sm leading-7 text-muted">Jump, auto-jump and StartPos switching are locked on linked originals. Known practice, test, replay and ignore-damage attempts are excluded. Other mods and leaderboard policies are outside this mod's control.</p></div>
        </div>
      </div>
    </section>
  );
}
