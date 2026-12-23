# usage: bash sheet2.sh name frames   -> stills/name_{a,b}.jpg
cat web/toon.base.js web/draco.js web/ganja.js > web/toon.js; for x in toon story world; do node --check web/$x.js || exit 1; done
rm -rf stills/$1; NOPOST=${NOPOST-1} node render.mjs stills/$1 "$2" 2>&1 | grep -v 404 | tail -8; python3 sheet.py stills/$1 stills/$1.jpg 8
python3 -c "
from PIL import Image
im=Image.open('stills/$1.jpg');h=im.size[1]
im.crop((0,0,im.size[0],min(h,1440))).save('stills/$1_a.jpg',quality=90)
if h>1440: im.crop((0,1440,im.size[0],h)).save('stills/$1_b.jpg',quality=90)"
