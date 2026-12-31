#!/usr/bin/env bash
# Encode frames + mix -> mp4, then QA.   bash finish.sh "Title Of Short"
# Audio: ONE linear gain to the loudness target (default -14 LUFS, override with LUFS=-16)
# plus a -1 dBFS peak limiter. No loudnorm (it rides the gain and would change the
# voice/music/SFX balance that mix.py locked). The limiter is delay-compensated so
# the picture stays in sync.
set -e; T="${1:-short}"; F="out/${T// /-}.mp4"; TARGET="${LUFS:--14}"
mkdir -p out; FR="${FRAMES:-frames}"   # another picture folder: FRAMES=frames_b bash finish.sh "Title b"
# the check of hook, faces, punchline objects and colours (check.mjs): was it run after the last change?
if [ -f check.mjs ] && [ -f web/story.js ]; then if [ ! -f work/check.json ]; then echo "WARN: node check.mjs was never run"; elif [ -n "$(find web -maxdepth 1 -name '*.js' -newer work/check.json 2>/dev/null | head -1)" ]; then echo "WARN: the story changed after the last node check.mjs"; else python3 -c "import json;n=len(json.load(open('work/check.json'))['fix']);print('WARN: check.mjs still has',n,'to fix') if n else None"; fi; fi
[ -f mix_raw.wav ] || { echo "mix_raw.wav missing: run audio.py then mix.py first"; exit 1; }
I=$(ffmpeg -nostats -i mix_raw.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round($TARGET - ($I), 2))")
echo "mix_raw: $I LUFS -> gain ${G} dB to reach $TARGET LUFS"
ffmpeg -v error -y -i mix_raw.wav -af "volume=${G}dB,alimiter=limit=0.891:attack=5:release=50:level=0:latency=1,apad=pad_dur=0.2" -ar 48000 -ac 2 mix.wav
D=$(python3 -c "import glob;print(round(len(glob.glob('$FR/f*.jpg'))/30,4))")   # the picture sets the length: a voice a few ms short used to drop the last frame
# HD colour (the jpg frames use the old SD matrix; without this strong reds and greens shift on phones) and at most 20 Mbit/s, under Instagram's 25
HD="scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p"
ffmpeg -v error -y -framerate 30 -i "$FR/f%04d.jpg" -i mix.wav -map 0:v:0 -map 1:a:0 -vf "$HD" -c:v libx264 -preset slow -crf 17 -maxrate 20M -bufsize 40M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -t "$D" -movflags +faststart "$F"
ffprobe -v error -show_entries format=duration,bit_rate -show_entries stream=width,height,r_frame_rate,color_space -of compact "$F"
echo "--- QA (empty = no black/frozen spans)"; ffmpeg -i "$F" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
echo -n "loudness "; ffmpeg -nostats -i "$F" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2 | tr -s ' ' | tr '\n' ' '; echo
ffmpeg -v error -y -i "$F" -vf "fps=2,scale=180:-1,tile=10x4" -frames:v 1 out/qa_sheet.jpg; echo "$F"
