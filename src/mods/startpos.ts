import manifestText from "../../mods/startpos-practice/mod.json?raw";
import geodeUrl from "../assets/startpos-android64.url.txt?raw";
import buildInfo from "../data/build-info.json";
import type { CodeLang, ModProject } from "./types";

// Import the actual source tree, including headers and tests. New modules
// must never be silently omitted from the downloadable source project.
const sourceTree = import.meta.glob<string>([
  "../../mods/startpos-practice/src/**/*.{hpp,cpp}",
  "../../mods/startpos-practice/tests/**/*.{cpp,sh,txt}",
  "../../mods/startpos-practice/*.{json,md,txt}",
  "../../mods/startpos-practice/.github/workflows/*.yml",
], { query: "?raw", import: "default", eager: true });

const manifest = JSON.parse(manifestText);
const first = ["mod.json", "src/main.cpp", "src/DiscordWebhook.cpp", "src/WebhookPayload.cpp", "src/WebhookPolicy.hpp", "src/Hooks.cpp", "src/Tracker.cpp"];
const descriptions: Record<string, string> = {
  "mod.json": "Geode 6.0.0 / GD 2.2091. Discord is opt-in; the URL is empty by default.",
  "src/main.cpp": "Mod initialization; completion recaps report skips and bad URLs.",
  "src/DiscordWebhook.cpp": "Async POST queue with status toasts, retries and recap dedupe.",
  "src/DiscordWebhook.hpp": "Main-thread entry points for notification delivery.",
  "src/WebhookPayload.cpp": "Compact Discord recaps with \"Fluke from X% to Y%\".",
  "src/WebhookPayload.hpp": "JSON payload builder interface.",
  "src/WebhookPolicy.hpp": "URL validation, delivery rules, duplicate handling and player messages.",
  "src/RunReports.hpp": "Value-only snapshots, totals and the attempt latch.",
  "src/Hooks.cpp": "Read-only original tracking, from-zero safety latch, locked original Jump and existing clone tools.",
  "src/Tracker.cpp": "All-run snapshots, best flukes with exact from-percentages, delayed completions.",
  "src/TrackerStorage.cpp": "Geode save-path adapter; tracker logic is tested without GD.",
  "src/GoalIndicator.cpp": "Existing customizable progress-bar marker.",
  "src/UI/PracticePopup.cpp": "Existing paged menu, checklist, Jump and run controls.",
  "tests/tracker_tests.cpp": "Actual tracker regression tests, migration and delivery policies.",
  "src/OriginalSafety.hpp": "Rejects known assisted attempts without altering clean gameplay.",
  "src/AutoSwitchProfiles.cpp": "Persistent clone checkpoint maps and original-ID bindings.",
  "src/AutoSwitch.cpp": "Load original profiles, single download request, scene-safe handoff.",
  "src/UI/PracticeLayout.hpp": "Non-overlapping mobile hit areas, shared with native tests.",
  "tests/original_tests.cpp": "0%-to-SP targets, profile persistence, read-only guard and layout checks.",
  "tests/fluke_tests.cpp": "SP2-to-100%, SP1-to-91%, local exits, auto-next and persistence regressions.",
  "tests/payload_tests.cpp": "Actual JSON builder tests and website fixture generation.",
  "tests/run-tests.sh": "Runs standalone tracker and policy tests.",
  "tests/CMakeLists.txt": "Builds payload tests with the SDK's matjson library.",
  "README.md": "Build steps, notification semantics and privacy notes.",
};

function language(path: string): CodeLang {
  if (path.endsWith("CMakeLists.txt")) return "cmake";
  if (path.endsWith(".json")) return "json";
  if (path.endsWith(".md")) return "md";
  if (path.endsWith(".yml")) return "yaml";
  if (path.endsWith(".txt")) return "md";
  if (path.endsWith(".sh")) return "sh";
  return "cpp";
}

const files = Object.entries(sourceTree).map(([fullPath, content]) => {
  const path = fullPath.replace("../../mods/startpos-practice/", "");
  return { path, content, lang: language(path), blurb: descriptions[path] ?? "Part of the compiled source project." };
}).sort((a, b) => {
  const rank = (path: string) => first.includes(path) ? first.indexOf(path) : 100;
  return rank(a.path) - rank(b.path) || a.path.localeCompare(b.path);
});

export const MOD: ModProject = {
  id: manifest.id,
  name: manifest.name,
  version: manifest.version,
  developer: manifest.developers[0],
  geode: manifest.geode,
  gd: manifest.gd.android,
  difficulty: "advanced",
  description: "Save your clone's checkpoints and original ID. Track 0% to SP1, SP2 and beyond on the original with Jump locked, separate progress and cleaner Android64 menus.",
  tags: manifest.tags,
  filenameGeode: "waffleworks.startpos-practice.geode",
  filenameSourceZip: "startpos-practice-source.zip",
  geodeUrl,
  build: {
    ...buildInfo,
    abis: ["arm64-v8a"],
    toolchain: "Geode SDK 6.0.0 / Android NDK r29 (Clang 21) / Release",
    androidModsPath: "/storage/emulated/0/Android/media/com.geode.launcher/game/geode/mods/",
  },
  highlights: [
    { title: "Always starts on Run 1", body: "New levels begin at Run 1. Re-entering a level resumes the Run you left off on.", file: "src/Tracker.cpp" },
    { title: "Longer ranges each run", body: "Run 2 spans two links, Run 3 spans three, continuing to the final SP1-to-100% run.", file: "src/Tracker.cpp" },
    { title: "Music-synced Auto-Jump (10->9 or 5->6)", body: "Complete Session 10 and when you die, you automatically teleport to Session 9 (or forward 5->6->7) with the song seeked to the exact StartPos offset.", file: "src/Hooks.cpp" },
    { title: "Original goals start at 0%", body: "Linked originals use checkpoint metadata from the clone. No StartPos objects are injected, and original tracking is separate from clone history.", file: "src/AutoSwitch.cpp" },
    { title: "Best flukes, ranked by % in between", body: "Fluke from 80% to 100% is 20%. Fluke from 70% to 100% is 30% — the new best fluke! Shown in the in-game sidebar, practice menu and Discord.", file: "src/RunReports.hpp" },
  ],
  files,
};
