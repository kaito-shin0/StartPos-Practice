import { useState } from "react";
import { useReveal } from "../hooks/useReveal";
import { SectionHeader } from "./ui";

type Profile = { name: string; input: string; saved: string; targets: number[]; run: number };
const initial: Record<string, Profile> = {
  A: { name: "System Split SP", input: "98765432", saved: "98765432", targets: [4.2, 10.3, 15.8, 24.4], run: 1 },
  B: { name: "Another StartPos copy", input: "", saved: "", targets: [8, 20, 45], run: 1 },
};
const valid = (id: string) => /^\d{1,10}$/.test(id) && Number(id) > 0 && Number(id) <= 2_000_000_000;

export default function AutoSwitchSection() {
  const [profiles, setProfiles] = useState(initial);
  const [active, setActive] = useState("A");
  const [original, setOriginal] = useState(false);
  const [message, setMessage] = useState("Demo profile: checkpoints and the original ID are saved together.");
  const ref = useReveal<HTMLDivElement>();
  const p = profiles[active];
  const update = (patch: Partial<Profile>) => setProfiles((prev) => ({ ...prev, [active]: { ...prev[active], ...patch } }));
  const save = () => {
    if (!valid(p.input)) { setMessage("Enter a valid original ID: 1 to 2,000,000,000."); return; }
    update({ saved: p.input, run: p.saved === p.input ? p.run : 1 });
    setMessage(`Link saved for ${p.name}: ${p.targets.length} virtual checkpoints, original ${p.input}.`);
  };
  const open = () => {
    if (!valid(p.saved)) { setMessage("Save a valid original level ID before opening it."); return; }
    setOriginal(true);
    setMessage(`Original ${p.saved}: Session ${p.run} tracks 0% to SP${p.run}. Jump is locked.`);
  };

  return (
    <section id="autoswitch" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeader index="05" label="v1.10.0 / linked original profiles"
        title={<>Save it in the copy.<br /><span className="text-cyanx">Track it in the original.</span></>}
        blurb="Your original ID and clone checkpoint map stay linked after restarting. Each original gets separate from-zero stats; your clone practice history is preserved." />
      <div ref={ref} className="grid items-start gap-8 lg:grid-cols-2">
        <div className="rounded-xl border-2 border-night-500 bg-night-950 p-4 shadow-[0_8px_0_#070b1d] sm:p-6">
          <div className="mb-5 grid grid-cols-2 gap-2" role="group" aria-label="Saved clone profiles">
            {["A", "B"].map((key) => <button key={key} aria-pressed={active === key} onClick={() => {setActive(key); setOriginal(false); setMessage(`Loaded ${profiles[key].name}. Other profile data is unchanged.`);}} className={`min-h-11 cursor-pointer rounded-lg border-2 text-sm font-bold ${active === key ? "border-cyanx bg-cyanx/10 text-cyanx" : "border-night-600 text-muted"}`}>Clone {key}</button>)}
          </div>
          <h3 className="font-display text-lg text-ink">{original ? `Original #${p.saved}` : p.name}</h3>
          <p className="mt-2 text-sm text-muted">{p.targets.length} saved checkpoints / Session {p.run} / {original ? "Jump locked" : "Clone setup"}</p>
          <label htmlFor="original-id" className="mt-5 block text-sm font-bold text-ink">Original level ID</label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input id="original-id" inputMode="numeric" readOnly={original} value={p.input}
              onChange={(e) => update({ input: e.target.value.replace(/[^0-9]/g, "").slice(0,10) })}
              className="min-h-12 min-w-0 flex-1 rounded-lg border-2 border-night-600 bg-night-900 px-3 font-mono text-base text-ink focus:border-cyanx" placeholder="Rated original's ID" />
            <button onClick={save} disabled={original} className="min-h-12 cursor-pointer rounded-lg border-2 border-cyanx/70 bg-cyanx/10 px-4 text-sm font-bold text-cyanx disabled:cursor-default disabled:opacity-40">Save link</button>
          </div>
          <div className="mt-5 space-y-2" aria-label="Imported original goals">
            {p.targets.map((pct, i) => <button key={i} onClick={() => {update({run:i+1}); setMessage(`Target ${i+1} selected: 0% to ${pct}%. Selection does not teleport the player.`);}} aria-pressed={p.run === i+1} className={`flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 text-left ${p.run === i+1 ? "border-gold-400/70 bg-gold-400/10" : "border-night-600 bg-night-900"}`}>
              <span className="text-sm font-bold text-ink">Session {i+1}<span className="mt-1 block font-normal text-muted">0% - {pct}%</span></span><span className="font-mono text-xs text-gold-300">0% → SP{i+1}</span>
            </button>)}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={() => update({ run: Math.max(1,p.run-1) })} className="min-h-11 cursor-pointer rounded-lg border border-night-500 px-3 text-sm text-muted">Run -1</button>
            <button onClick={() => update({ run: Math.min(p.targets.length,p.run+1) })} className="min-h-11 cursor-pointer rounded-lg border border-night-500 px-3 text-sm text-muted">Run +1</button>
            <button onClick={original ? () => {setOriginal(false); setMessage("Back to clone setup. Original gameplay was not modified.");} : open} className="min-h-11 flex-1 cursor-pointer rounded-lg border-2 border-night-950 bg-mint px-4 text-sm font-bold text-night-950">{original ? "Back to clone setup" : "Preview original mode"}</button>
          </div>
          <p role="status" className="mt-4 min-h-12 text-sm leading-7 text-cyanx">{message}</p>
          <p className="mt-2 text-xs leading-relaxed text-faint">Local website simulation only. Configure the real link in Geode, not here.</p>
        </div>
        <div>
          <h3 className="font-display text-xl text-ink">One-time setup on your phone</h3>
          <ol className="mt-5 list-decimal space-y-4 pl-5 text-base leading-7 text-muted marker:text-cyanx">
            <li>Open your StartPos copy, pause, then choose <strong className="text-ink">Practice+ / Profile</strong>.</li>
            <li>Enter the rated original&apos;s ID and tap <strong className="text-ink">Save link</strong>. This also saves the detected checkpoint map.</li>
            <li>Tap <strong className="text-ink">Open original</strong>, or open that level normally later. The saved ID is recognized automatically.</li>
            <li>Play from 0%. <strong className="text-ink">Session 1 is 0% to SP1</strong>. Use the tracking menu to choose another from-zero goal for your next attempt.</li>
          </ol>
          <div className="mt-7 border-t border-night-600 pt-5">
            <h4 className="text-base font-bold text-mint">Read-only on the rated original</h4>
            <p className="mt-2 text-sm leading-7 text-muted">No StartPos objects are injected. Jump, auto-jump and native StartPos switching are blocked on linked originals. Normal play, music, physics and legitimate completions stay with the game.</p>
          </div>
          <p className="mt-5 border-l-2 border-gold-400 pl-4 text-sm leading-7 text-gold-300">The original guard cannot guarantee leaderboard eligibility or prevent bans. It rejects known assisted attempts and requests native test mode for them. Disable other cheats; unknown mods and server rules are outside its control.</p>
          <p className="mt-4 text-xs leading-relaxed text-faint">Use a copy with the same layout as the original. Imported percentages are estimates unless calibrated in the clone. Moving objects or changing timing can make those targets inaccurate.</p>
        </div>
      </div>
    </section>
  );
}
