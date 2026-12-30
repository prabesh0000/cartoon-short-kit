#!/usr/bin/env bash
# One reel, several openings, to see which one keeps people:   bash openings.sh "b c" 123 "Title"
#   "b c" = the extra openings (the finished reel in frames/ is a) · 123 = last frame that differs between them
# Only the opening is rendered again; all later frames are borrowed from frames/. Same voice, same length. The story reads ?hook=b (see example/license-card/web/openings.js), audio.py reads HOOK=b.
# Post them as separate trials to people who do not follow the channel, then compare the skip rate (share gone in the first 3 seconds), not the likes.
set -e; HS="${1:?which openings}"; LAST="${2:?last frame that differs}"; T="${3:-short}"; VOICE="${VOICE:-voice.mp3}"
[ -f "$VOICE" ] || { echo "$VOICE missing"; exit 1; }
N=$(ls frames/f*.jpg | wc -l | tr -d ' ')
for h in $HS; do D="frames_$h"; mkdir -p "$D"
  for ((i=LAST+1;i<N;i++)); do f=$(printf 'f%04d.jpg' $i); [ -e "$D/$f" ] || ln "frames/$f" "$D/$f" 2>/dev/null || cp "frames/$f" "$D/$f"; done
  HASH="?hook=$h${K:+&k=$K}" node render.mjs "$D" "0-$LAST"
  [ -f steps.mjs ] && HOOK=$h node steps.mjs
  HOOK=$h python3 audio.py && python3 mix.py "$VOICE" music.wav sfx.wav | tail -2 && FRAMES="$D" bash finish.sh "$T $h"
done
