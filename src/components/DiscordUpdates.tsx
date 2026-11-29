import { useEffect, useRef, useState } from "react";
import exitExample from "../data/webhooks/level-exit.json";
import completionExample from "../data/webhooks/run-completed.json";
import { copyText } from "../lib/download";
import { renderCode } from "../lib/highlight";
import { useReveal } from "../hooks/useReveal";
import { ChunkyButton, IconCheck, IconCopy, SectionHeader, ToggleSwitch } from "./ui";
import DiscordMessage from "./DiscordMessage";

type Trigger = "exit" | "complete";
type DemoState = "idle" | "disabled" | "preparing" | "ready" | "duplicate";
const EXAMPLES = { exit: exitExample, complete: completionExample };

export default function DiscordUpdates() {
  const [trigger, setTrigger] = useState<Trigger>("exit");
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState<DemoState>("idle");
  const [copied, setCopied] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const seen = useRef(new Set<Trigger>());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const content = useReveal<HTMLDivElement>();
  const payload = EXAMPLES[trigger];
  const embed = payload.embeds[0];
  const json = JSON.stringify(payload, null, 2);

  useEffect(() => () => clearTimeout(timer.current), []);

  const select = (next: Trigger) => {
    clearTimeout(timer.current);
    setTrigger(next);
    setState("idle");
    setCopied(false);
  };
  const simulate = () => {
    if (!enabled) { setState("disabled"); return; }
    if (seen.current.has(trigger)) { setState("duplicate"); return; }
    setState("preparing");
    timer.current = setTimeout(() => {
      seen.current.add(trigger);
      setState("ready");
    }, 450);
  };
  const messages: Record<DemoState, string> = {
    idle: "Local preview only. Nothing is sent to Discord.",
    disabled: "Skipped: notifications are disabled. No request created.",
    preparing: "Preparing the example in the background...",
    ready: "Preview ready. No network request was made. Try again to see duplicate protection.",
    duplicate: "Duplicate ignored. This example event was already handled.",
  };

  return (
    <section id="discord" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6">
      <SectionHeader
        index="04"
        label="v1.7.0 / manual Discord recaps"
        title={<>Tap Send recap.<br /><span className="text-violetx">All runs, anytime.</span></>}
        blurb="No broken auto-exit triggers: open the Practice+ pause menu and tap Send recap whenever you want a clean Discord summary of all runs and your biggest flukes."
      />

      <div role="tablist" aria-label="Discord notification trigger" className="mb-5 flex max-w-xl gap-2">
            {([{ key: "exit", label: "Send recap button" }, { key: "complete", label: "Run completed" }] as const).map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`trigger-${key}`}
                aria-selected={trigger === key}
                aria-controls="discord-message-preview"
                onClick={() => select(key)}
                className={`flex-1 cursor-pointer rounded-lg border-2 px-4 py-3 text-sm font-semibold transition-colors ${trigger === key ? "border-violetx bg-violetx/10 text-ink" : "border-night-600 bg-night-900 text-muted hover:border-night-400"}`}
              >
                {label}
              </button>
            ))}
      </div>
      <div ref={content} className="grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="order-2 min-w-0 lg:order-1">
          <h3 className="font-display text-xl text-ink">What gets sent?</h3>
          <p className="mt-3 text-base leading-7 text-muted">
            {trigger === "exit"
              ? "Pause the level, open Practice+, and tap Send recap. It immediately sends an async Discord recap of every tracked run on that online or local level without ending your live attempt."
              : "Finishing every session in a Run still posts automatically once the attempt ends, so any beyond-goal fluke on that attempt is included."}
          </p>
          <div className="mt-6 border-l-2 border-mint pl-4">
            <h4 className="text-base font-bold text-mint">Ranked by % in between</h4>
            <p className="mt-2 text-sm leading-7 text-muted">SP8 (<strong className="text-ink">80% to 100%</strong>) is <strong className="text-ink">20%</strong>. SP7 (<strong className="text-ink">70% to 100%</strong>) is <strong className="text-ink">30%</strong> — the new best fluke! SP1 (<strong className="text-ink">10% to 70%</strong>) is <strong className="text-ink">60%</strong> and beats both.</p>
          </div>

          <div className="my-5 flex items-center justify-between gap-4 border-y border-night-600 py-4">
            <div>
              <span className="text-sm font-semibold text-ink">Enable demo notifications</span>
              <p className="mt-1 text-xs text-faint">Off by default in the actual mod, too.</p>
            </div>
            <ToggleSwitch
              checked={enabled}
              label="Enable demo notifications"
              onChange={(on) => { clearTimeout(timer.current); setEnabled(on); setState("idle"); }}
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <ChunkyButton variant="outline" disabled={state === "preparing"} onClick={simulate}>
              {state === "preparing" ? "Preparing..." : trigger === "exit" ? "Simulate Send recap" : "Simulate run completion"}
            </ChunkyButton>
            <button type="button" onClick={() => { clearTimeout(timer.current); seen.current.clear(); setState("idle"); }} className="cursor-pointer px-1 text-xs font-semibold text-faint underline decoration-night-400 underline-offset-4 hover:text-muted">
              Reset demo
            </button>
          </div>
          <p role="status" className={`mt-4 min-h-12 text-xs leading-relaxed ${state === "ready" ? "text-mint" : state === "duplicate" ? "text-gold-300" : "text-muted"}`}>
            {messages[state]}
          </p>

          <div className="mt-6 border-t border-night-600 pt-6">
            <h3 className="font-display text-lg text-ink">Connect it in Geode</h3>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-muted marker:font-mono marker:text-violetx">
              <li>In Discord, open your server&apos;s <strong className="text-ink">Settings / Integrations / Webhooks</strong>. Create a webhook for your channel and copy its URL.</li>
              <li>In Geode, open <strong className="text-ink">StartPos Practice+ / Settings / Discord progress updates</strong>.</li>
              <li>Paste the URL into <strong className="text-ink">Discord Webhook URL</strong>, then enable notifications. No bot token is needed.</li>
              <li>To test it, pause a level, open <strong className="text-ink">Practice+</strong> and tap <strong className="text-ink">Send recap</strong>. Short status messages appear in game so you can see what happened.</li>
            </ol>
            <p className="mt-4 text-xs leading-relaxed text-gold-300">
              Keep the URL secret. It grants permission to post to your channel. Geode stores it in local settings, not encrypted. This website never asks for it.
            </p>
          </div>
        </div>

        <div className="order-1 min-w-0 lg:order-2">
          <div className="overflow-hidden rounded-xl border-2 border-night-500 bg-[#232428] shadow-[0_8px_0_#070b1d]">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 px-5 py-3">
              <span className="font-semibold text-[#b6bac2]"><span className="mr-2 text-lg text-[#7c8088]">#</span>practice-updates</span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#949ba4]">Sample message</span>
            </div>
            <DiscordMessage embed={embed} trigger={trigger} />
            <div className="flex items-center justify-between border-t border-white/10 px-5 py-3">
              <button type="button" aria-expanded={jsonOpen} onClick={() => setJsonOpen(!jsonOpen)} className="cursor-pointer text-xs font-semibold text-violetx hover:text-white">
                {jsonOpen ? "Hide JSON payload" : "View JSON payload"}
              </button>
              <button type="button" onClick={async () => setCopied(await copyText(json))} className="flex cursor-pointer items-center gap-1.5 text-xs text-[#b5bac1] hover:text-white">
                {copied ? <IconCheck className="h-3.5 w-3.5 text-mint" /> : <IconCopy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy JSON"}
              </button>
            </div>
            {jsonOpen && <pre className="max-h-80 overflow-auto border-t border-white/10 bg-night-950 p-4 font-mono text-[11px] leading-5 text-muted">{renderCode(json, "json")}</pre>}
          </div>
          <p className="mt-4 font-mono text-[11px] leading-relaxed text-faint">
            Example JSON is generated by the same C++ payload builder used in the mod. No credentials, screenshots or save files are uploaded.
          </p>
        </div>
      </div>

      <div className="mt-10 grid gap-6 border-t border-night-600 pt-6 md:grid-cols-3">
        <div><h3 className="text-sm font-bold text-ink">Asynchronous by design</h3><p className="mt-2 text-sm leading-relaxed text-muted">Geode&apos;s async runtime builds the JSON and sends the POST off the gameplay thread. The queue survives leaving the level.</p></div>
        <div><h3 className="text-sm font-bold text-ink">Manual recap, zero guesswork</h3><p className="mt-2 text-sm leading-relaxed text-muted">You decide when to post an all-runs recap via the Practice+ menu button. Run completions still fire once per run, and requests stay queued and rate-limited.</p></div>
        <div><h3 className="text-sm font-bold text-ink">Biggest span wins</h3><p className="mt-2 text-sm leading-relaxed text-muted">Best flukes compare how many % are in between (reached minus StartPos %). 70% to 100% (30%) beats 80% to 100% (20%). Manual checks never invent flukes.</p></div>
      </div>
    </section>
  );
}