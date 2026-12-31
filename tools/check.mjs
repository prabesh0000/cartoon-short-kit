// The check before every long render:   node check.mjs            (whole reel, 1-3 minutes)
//   node check.mjs 0-59                 only these frames          HOOK=b node check.mjs   another opening
// It looks at the real scene and says, shot by shot:
//   HOOK   does something big happen by frame 15, and is a title there on frame 0?
//   FACE   is his face covered by a prop, by somebody else or by the edge of the picture?
//   MUST   is everything the joke needs (export const MUST in story.js) in the picture, big enough, not hidden, long enough?
//   COLOUR does his jacket, or the thing the joke needs, have the same colour as what is right behind it?
// Writes work/check.json and stills/check.jpg (red = fix, yellow = look at it). finish.sh warns when this was not run after the last change.
import { chromium } from "playwright"; import http from "http"; import fs from "fs"; import path from "path"; import { spawnSync } from "child_process";
const K = process.env.K || "0.2", hook = process.env.HOOK && process.env.HOOK !== "a" ? "&hook=" + process.env.HOOK : "", range = process.argv[2];
const root = path.resolve(process.env.WEB || "web"), srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split("?")[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { "Content-Type": /\.m?js$/.test(p) ? "text/javascript" : p.endsWith(".html") ? "text/html" : p.endsWith(".json") ? "application/json" : "application/octet-stream" }); fs.createReadStream(p).pipe(s); }).listen(0, "127.0.0.1"); await new Promise((r) => srv.on("listening", r));
const mac = process.platform === "darwin", b = await chromium.launch(mac ? { channel: "chromium", args: ["--use-angle=metal"] } : { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on("pageerror", (e) => console.log("ERR", e.message)); pg.on("console", (m) => { if (/ERR/.test(m.text())) console.log(m.text()); });
await pg.goto(`http://localhost:${srv.address().port}/index.html?k=${K}${hook}`); await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
if (await pg.evaluate(() => window.err || (window.checkShot ? "" : "this reel has an older engine: copy engine/scene3d/main.js and cast.js into web/"))) { console.log(await pg.evaluate(() => window.err || "older engine, no checkShot")); process.exit(1); }
const info = await pg.evaluate(() => window.checkInfo()), N = info.total, [lo, hi] = range ? range.split("-").map(Number) : [0, N - 1], inR = (f) => f >= lo && f <= hi && f < N;
const ends = info.shots.map((s, i) => [s, (info.shots[i + 1] ?? N) - 1]), F = new Set(), mids = [];
for (const [a, z] of ends) { for (const f of [a + 1, z - 1]) F.add(Math.max(a, Math.min(z, f))); for (let f = a + 6; f < z; f += 6) F.add(f); const m = Math.round((Math.max(a, lo) + Math.min(z, hi)) / 2); if (inR(m) && m >= a && m <= z) mids.push(m); }
for (const m of info.must) { F.add(m.from); F.add(Math.min(m.to, N - 1)); const c = Math.round((m.from + Math.min(m.to, N - 1)) / 2); F.add(c); if (inR(c) && !mids.includes(c)) mids.push(c); }
const t0 = Date.now(), geo = []; for (const f of [...F].filter(inR).sort((x, y) => x - y)) geo.push(await pg.evaluate((g) => window.checkShot(g), f));
// pictures: the middle of every shot with and without people, and the first second for the hook
const dir = "stills/check"; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir + "/on", { recursive: true }); fs.mkdirSync(dir + "/off", { recursive: true }); fs.mkdirSync(dir + "/hook", { recursive: true });
const shot = async (f, sub, how) => { fs.mkdirSync(`${dir}/${sub}`, { recursive: true }); const u = await pg.evaluate(([g, h]) => window.checkPic(g, h), [f, how]); fs.writeFileSync(`${dir}/${sub}/f${String(f).padStart(4, "0")}.jpg`, Buffer.from(u.split(",")[1], "base64")); };
mids.sort((x, y) => x - y); for (const f of mids) { for (const h of ["on", "off", "coat"]) await shot(f, h, h); for (const [i, m] of info.must.entries()) if (m.obj && f >= m.from && f <= m.to) await shot(f, "hide" + i, "hide:" + m.name); if (!geo.some((g) => g.f === f)) geo.push(await pg.evaluate((g) => window.checkShot(g), f)); }
if (lo === 0) for (let f = 0; f <= Math.min(30, N - 1); f += 3) await shot(f, "hook", "on");
await b.close(); srv.close(); geo.sort((x, y) => x.f - y.f); fs.mkdirSync("work", { recursive: true });
fs.writeFileSync("work/check_raw.json", JSON.stringify({ total: N, range: [lo, hi], hook: process.env.HOOK || "a", must: info.must, faceOk: info.faceOk, shots: ends, mids, geo })); console.log(`looked at ${geo.length} frames in ${ends.length} shots, ${Math.round((Date.now() - t0) / 1000)} s`);
const py = ["check.py", new URL("./check.py", import.meta.url).pathname].find((p) => fs.existsSync(p)); process.exit(spawnSync("python3", [py], { stdio: "inherit" }).status ?? 1);
