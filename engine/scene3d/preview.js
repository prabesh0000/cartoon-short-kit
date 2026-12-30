// Quick look at places before animating. No story needed:
//   HASH="?k=0.4&places=road:rainNight,village:golden,road:day:hole+traffic" node render.mjs stills/places "0-2" && python3 sheet.py stills/places stills/places.jpg
// One frame per entry: set:look:options that are switched on. Leave the look out to get the set's own.
import { FINISH } from "./finish.js"; export const STYLE = FINISH; // &style=0 shows the place without the film finish
import { person, cam } from "./cast.js"; import { pose, MOODS } from "./manche.js";
const L = (new URLSearchParams(location.search).get("places") || "road:day").split(",").map((s) => { const [set, look, o] = s.split(":"); return { set, look: look || undefined, opts: Object.fromEntries((o || "").split("+").filter(Boolean).map((k) => [k, true])) }; });
export const SCENES = L.map((l, i) => ({ from: i, to: i, ...l })), TOTAL = L.length;
const X = +(new URLSearchParams(location.search).get("x") || 0); // &x=3 looks at another part of a wide set
const at = (f) => X ? [X, 0, 0] : (L[Math.max(0, Math.min(TOTAL - 1, f))].set === "lane" ? [0, 0, 3.6] : [0, 0, 0]);
export const camAt = (f) => cam("wide", at(f));
export const cardsAt = (f, c, look) => [person("manche", () => ({ air: 0, ...pose({ yaw: 14, hd: { y: 16, r: -4 }, f: MOODS.wry }) }), 0, { at: at(f), look })];
