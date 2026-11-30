#!/usr/bin/env bash
# Applies the StartPos Practice+ webhook-title update to a git clone.
#
#   bash apply-startpos-update.sh [path-to-repo]
#
# Without an argument it finds the repo from the current folder, so both
# layouts work:
#   * extracted inside the repo root, run:  bash apply-startpos-update.sh
#   * extracted next to the repo, run:      bash startpos-update/apply-startpos-update.sh .
#
# Only files whose folder already exists in the repo are written, so a
# mod-only clone never gets stray site or test files.
# node_modules is never touched.
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

is_repo() { [ -d "$1/mods/startpos-practice" ]; }

if [ "$#" -ge 1 ]; then
    ROOT="$1"
elif is_repo "$PWD"; then
    ROOT="$PWD"
elif is_repo "$(dirname "$SRC")"; then
    ROOT="$(dirname "$SRC")"
else
    echo "error: could not find the StartPos-Practice repo." >&2
    echo "Run this from inside the clone, or pass its path:" >&2
    echo "  bash apply-startpos-update.sh ~/StartPos-Practice" >&2
    exit 1
fi
ROOT="$(cd "$ROOT" && pwd)"

if [ ! -d "$ROOT/mods/startpos-practice" ]; then
    echo "error: $ROOT does not contain mods/startpos-practice." >&2
    echo "Pass the root of your StartPos-Practice clone:" >&2
    echo "  bash apply-startpos-update.sh ~/StartPos-Practice" >&2
    exit 1
fi

if [ ! -d "$ROOT/.git" ]; then
    echo "warning: $ROOT has no .git folder; files will be copied but git commands will fail." >&2
fi
echo "Repo: $ROOT"
echo

FILES=(
    "mods/startpos-practice/README.md"
    "mods/startpos-practice/changelog.md"
    "mods/startpos-practice/src/AutoSwitch.cpp"
    "mods/startpos-practice/src/AutoSwitchProfiles.cpp"
    "mods/startpos-practice/src/AutoSwitchProfiles.hpp"
    "mods/startpos-practice/src/Hooks.cpp"
    "mods/startpos-practice/src/RunReports.hpp"
    "mods/startpos-practice/src/Tracker.cpp"
    "mods/startpos-practice/src/Tracker.hpp"
    "mods/startpos-practice/src/WebhookPayload.cpp"
    "mods/startpos-practice/src/WebhookPolicy.hpp"
    "mods/startpos-practice/tests/payload_tests.cpp"
    "src/components/Install.tsx"
    "src/data/webhooks/level-exit.json"
    "src/data/webhooks/run-completed.json"
    "src/mods/startpos.ts"
    "tests/site.spec.ts"
)

# --- make sure the download is complete and really is the new version --------
missing=0
for f in "${FILES[@]}"; do
    [ -f "$SRC/$f" ] || { echo "missing in download: $f" >&2; missing=1; }
done
if [ "$missing" -ne 0 ]; then
    echo >&2
    echo "Extract the whole zip first, then run this script." >&2
    exit 1
fi

grep -q "All-runs recap - StartPos + from 0%" "$SRC/mods/startpos-practice/src/WebhookPayload.cpp" \
    || { echo "error: WebhookPayload.cpp in the download is not the updated version" >&2; exit 1; }
grep -q "linkedRuns" "$SRC/mods/startpos-practice/src/RunReports.hpp" \
    || { echo "error: RunReports.hpp in the download is not the updated version" >&2; exit 1; }
grep -q "savedRunReports" "$SRC/mods/startpos-practice/src/Tracker.hpp" \
    || { echo "error: Tracker.hpp in the download is not the updated version" >&2; exit 1; }
echo "Download checks passed."
echo

# --- copy -------------------------------------------------------------------
copied=()
for f in "${FILES[@]}"; do
    dest="$ROOT/$f"
    if [ ! -f "$dest" ] && [ ! -d "$(dirname "$dest")" ]; then
        printf '  skipped  %s (not in this repo)\n' "$f"
        continue
    fi
    mkdir -p "$(dirname "$dest")"
    cp "$SRC/$f" "$dest"
    copied+=("$f")
    printf '  updated  %s\n' "$f"
done

echo
echo "Updated ${#copied[@]} file(s)."
if [ -d "$ROOT/.git" ]; then
    echo
    echo "Changed according to git:"
    git -C "$ROOT" status --short -- "${copied[@]}" | sed 's/^/  /'
fi

echo
echo "Next:"
printf '  git add --'; printf ' %q' "${copied[@]}"; echo
echo '  git commit -m "Separate StartPos / from-0% webhook titles, merge all-runs recap"'
echo "  git push origin main"
echo
echo "The in-game change needs a rebuild: push, then let the GitHub Actions"
echo "workflow build the Android64 .geode."
