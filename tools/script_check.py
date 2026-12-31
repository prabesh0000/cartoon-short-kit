#!/usr/bin/env python3
"""Checks a brief before the voice is recorded:   python3 tools/script_check.py scripts/<slug>.md
The hook (first line catches, no greeting, a first frame with danger in it, a second opening), the line people send to a friend, the goodbye, and words that make Facebook push a reel down.
It can only see whether the parts are there. Whether they are funny is for him to say."""
import re, sys
if len(sys.argv) < 2: sys.exit(__doc__)
bad = 0
BAIT = r'ट्याग|(?:सेयर|शेयर|लाइक|फलो|सब्स्क्राइब)\s*(?:गर|हान|ठोक)|\btag (?:a|your|someone)|\bshare this|\blike if|\bcomment (?:yes|if)'
ASK = r'कमेन्टमा\s*(?:लेख|भन)|in the comments'
HELLO = r'^(?:नमस्ते|नमस्कार|हेलो|हाई|स्वागत|आज म|आज हामी|hello|hi |hey guys|welcome|today (?:i|we))'
for path in sys.argv[1:]:
    T = open(path, encoding='utf-8').read(); m = re.search(r'## Narration.*?```\w*\n(.*?)```', T, re.S); F, L = [], []; print('==', path)
    if not m: print('FIX   no narration block (## Narration, then ```)'); bad += 1; continue
    lines = [q for q in (re.sub(r'\[[^\]]*\]', '', l).strip() for l in m.group(1).split('\n')) if q]; ne = len(re.findall(r'[\u0900-\u097F]', m.group(1))) > 40; W = lambda s: len(re.findall(r"[\w\u0900-\u097F'’]+", s)); n = sum(map(W, lines)); sec = n / (2.1 if ne else 2.5)
    first = re.split(r'(?<=[।!?])\s', lines[0])[0]; field = lambda name: (re.search(r'\*\*' + name + r':?\*\*:?\s*(.+)', T) or [0, ''])[1].strip(); empty = lambda s: not s or s.startswith('<')
    # hook
    if re.search(HELLO, lines[0], re.I): F.append('HOOK  starts with a greeting: start inside the problem')
    if W(first) > 14: F.append(f'HOOK  the first sentence has {W(first)} words, at most 14 (about 5 seconds): people decide in 3')
    if not re.search(r'[?!]|हैन |सबैको|\d|एक|दुई|तीन|सय|हजार|never|nobody|only', first): L.append('HOOK  the first sentence asks nothing, claims nothing and has no number')
    if empty(field('First frame')): F.append('HOOK  no "**First frame:**": what is already going wrong at frame 0, without sound?')
    if empty(field('Big moment')): F.append('HOOK  no "**Big moment (by frame 15):**": what hits him in the first half second?') if not re.search(r'\*\*Big moment[^*]*\*\*\s*[^<\s]', T) else None
    if not re.search(r'\*\*Second opening[^*]*\*\*\s*[^<\s]', T): L.append('HOOK  no "**Second opening:**" to test against the first')
    # the line people send
    bye = [i for i, l in enumerate(lines) if 'Curious Manche' in l]; end = bye[-1] if bye else len(lines); s = field('Send line').strip('"“”'); who = field('Sent to')
    if empty(s): F.append('SEND  no "**Send line:**": the last line before the goodbye describes one person everybody knows')
    else:
        key = re.sub(r'[^\w\u0900-\u097F]', '', re.sub(r'\[[^\]]*\]', '', s)); at = next((i for i, l in enumerate(lines) if key[:24] and key[:24] in re.sub(r'[^\w\u0900-\u097F]', '', l)), None)
        if at is None: F.append('SEND  the send line is not in the narration')
        elif at < end - 2: F.append(f'SEND  the send line is line {at + 1}, it must be one of the last two before the {"goodbye" if bye else "end"}')
        if empty(who): F.append('SEND  no "**Sent to:**": name the friend who gets it (the one who is always late). If you cannot, the line is not specific enough')
    b = re.search(BAIT, ' '.join(lines), re.I)
    if b: F.append(f'BAIT  "{b.group(0)}" is spoken: Facebook pushes down reels that ask for tags, shares or likes, also when it is only said aloud. Describe the friend instead')
    b = re.search(ASK, ' '.join(lines), re.I)
    if b and ne: L.append(f'ASK   "{b.group(0)}" is spoken: the question belongs in the pinned comment, the last words belong to the send line and the goodbye')
    if ne and not bye: L.append('END   no goodbye ("म Curious Manche, अर्को ____मा भेटौँला!")')
    if not re.search(r'\*\*Must be seen[^*]*\*\*\s*[^<\s]', T): L.append('MUST  no "**Must be seen:**": the things the joke does not work without (they become MUST in story.js)')
    if sec > 62: L.append(f'LONG  {n} words, about {sec:.0f} s')
    print(f'      {n} words, about {sec:.0f} s; hook: {first}'); [print('FIX  ', x) for x in F]; [print('LOOK ', x) for x in L]; print('      ready for the voice' if not F else f'      {len(F)} to fix'); bad += len(F)
sys.exit(1 if bad else 0)
