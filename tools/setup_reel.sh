#!/usr/bin/env bash
# New reel project:  bash tools/setup_reel.sh reels/<slug> [example]
# Copies the scene engine (every place in engine/scene3d/sets), the character and the tools. The story files come from an example:
#   license-card (a full talking reel: 21 shots, 6 places, other people, props, text) ·
#   animals-angles (13 camera moves in 18 s, an animal in every place) ·
#   places (default: six places in one clip, he walks through them) manche-lane (one place, a finished gag with falling pots) or expressions (faces and body moves).
# Needs node 22.6+, python3 with numpy + Pillow, ffmpeg, Playwright Chromium. No network.
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd)"; P="${1:?project dir}"; E="$KIT/example/${2:-places}"
command -v ffmpeg >/dev/null || { echo "ffmpeg missing"; exit 1; }
[ -d "$E/web" ] || { echo "no example called ${2}"; exit 1; }
[ -e "$P/web/story.js" ] && { echo "$P already has a story.js; not overwriting"; exit 1; }
mkdir -p "$P/web" "$P/work" "$P/stills" "$P/out"
cp -R "$KIT/engine/scene3d/." "$P/web/"; cp -R "$E/web/." "$P/web/"; cp "$KIT"/engine/manche*.js "$KIT"/engine/people.js "$P/web/"; mkdir -p "$P/web/three"; cp -R "$KIT/vendor/three-0.188/." "$P/web/three/"
cp "$KIT"/tools/*.mjs "$KIT"/tools/*.py "$KIT"/tools/textlayer.js "$KIT"/tools/post.js "$KIT"/tools/finish.sh "$KIT"/tools/openings.sh "$P/"; [ -f "$E/audio.py" ] && cp "$E/audio.py" "$P/"; [ -d "$E/work" ] && cp -R "$E/work/." "$P/work/"; true
# this engine has its own bloom and motion blur, so the old post layer starts empty
[ -f "$P/work/post.json" ] || echo '{"blur": [], "glow": []}' > "$P/work/post.json"
mkdir -p "$P/node_modules"; [ -e "$P/node_modules/playwright" ] || ln -sf "$(npm root -g)/playwright" "$P/node_modules/playwright"
[ -e "$P/node_modules/playwright/package.json" ] || echo "WARN: playwright not found globally (npm i -g playwright && npx playwright install chromium)"
echo "ready: $P  ->  pick the places in $P/web/story.js (SCENES), then: cd $P && node render.mjs stills/a \"<frames>\" && python3 sheet.py stills/a stills/a.jpg"
