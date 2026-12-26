#!/usr/bin/env bash
# One-time download of the recorded sound library into sounds/ (git-ignored, about 470 MB):  bash tools/get_sounds.sh
# sounds/vsco  VSCO 2 Community Edition instruments, CC0          github.com/sgossner/VSCO-2-CE
# sounds/fx    Oculus Audio Pack 01 effects, CC BY 4.0 (credit)   github.com/facebookincubator/Meta-open-sound
set -e; cd "$(dirname "$0")/.."; mkdir -p sounds; cd sounds
get() { # dir url folder...
  local d="$1" u="$2"; shift 2; [ -f "$d/.done" ] && { echo "$d is already here"; return; }
  rm -rf "$d"; git clone -q --depth 1 --filter=blob:none --no-checkout "$u" "$d"
  git -C "$d" sparse-checkout init --no-cone >/dev/null; printf '/%s/\n' "$@" | git -C "$d" sparse-checkout set --no-cone --stdin; git -C "$d" checkout -q
  rm -rf "$d/.git"; touch "$d/.done"; }   # the history would double the size
get vsco https://github.com/sgossner/VSCO-2-CE "Strings/Violin Section/Pizz" "Strings/Violin Section/Spic" "Strings/Violin Section/susVib" "Strings/Violin Section/Trem" "Strings/Cello Section/pizzT" "Strings/Cello Section/spic" "Strings/Cello Section/susvib" "Strings/Solo Contrabass/Pizz" "Strings/Harp" "Percussion/Marimba" "Percussion/Timpani" "Miscellania Raw/Misc 2/NepaleseBells" "VSCO 1 Percussion/drums/other/ethnic" "VSCO 1 Percussion/varMetal/triangle"
get fx https://github.com/facebookincubator/Meta-open-sound "corpora/oculus-audio-pack/ogg"
du -sh vsco fx; echo "ready. Credit line for reels that use the effects: Sound effects: Oculus Audio Pack 01 by Oculus VR, LLC, CC BY 4.0 (edited)"
