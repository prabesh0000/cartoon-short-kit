#!/usr/bin/env bash
# New project on the current standard (new character + 3D lane):  bash tools/setup_lane.sh reels/<slug>
# Needs node 22.6+, python3 with numpy + Pillow, ffmpeg, Playwright Chromium. No network.
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd)"; P="${1:?project dir}"; E="$KIT/example/manche-lane"
command -v ffmpeg >/dev/null || { echo "ffmpeg missing"; exit 1; }
[ -e "$P/web/story.js" ] && { echo "$P already has a story.js; not overwriting"; exit 1; }
mkdir -p "$P/web" "$P/work" "$P/stills" "$P/out"
cp -R "$E/web/." "$P/web/"; cp "$KIT/engine/manche.js" "$P/web/"; mkdir -p "$P/web/three"; cp -R "$KIT/vendor/three-0.188/." "$P/web/three/"
cp "$KIT"/tools/*.mjs "$KIT"/tools/*.py "$KIT"/tools/textlayer.js "$KIT"/tools/post.js "$KIT"/tools/finish.sh "$P/"; cp "$E/audio.py" "$P/"
# this engine has its own bloom and motion blur, so the old post layer starts empty
[ -f "$P/work/post.json" ] || echo '{"blur": [], "glow": []}' > "$P/work/post.json"
mkdir -p "$P/node_modules"; [ -e "$P/node_modules/playwright" ] || ln -sf "$(npm root -g)/playwright" "$P/node_modules/playwright"
[ -e "$P/node_modules/playwright/package.json" ] || echo "WARN: playwright not found globally (npm i -g playwright && npx playwright install chromium)"
echo "ready: $P  ->  cd $P && node render.mjs stills/a \"20,75,130,170,190,215\" && python3 sheet.py stills/a stills/a.jpg"
