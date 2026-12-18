#!/usr/bin/env node
// node scripts/body-check.cjs <page.html>[?query] [part of a shot name]
// Opens the page in a headless browser, reads window.bodyJoints(t) 60 times per second over the whole film and lists every joint, bone and movement a human body could not make.
// Exit code: 0 = nothing impossible, 1 = faults found, 2 = the page cannot be checked (no joints, no duration, page error, no browser).
// Options (environment): JSON=file.json writes the raw list, STEP=.1 changes the step of window.bodyFaults(t), HZ=60 changes the reading rate.
// Needs Playwright: npm i -D playwright && npx playwright install chromium   (or playwright-core with Google Chrome installed). Page format: references/wiring.md
const path = require("path"), fs = require("fs"), http = require("http");
const pw = (() => { for (const name of ["playwright", "playwright-core"]) { for (const from of [process.cwd(), __dirname]) { try { return require(require.resolve(name, { paths: [from] })); } catch { } } try { return require(name); } catch { } } return null; })();
const [arg, only] = process.argv.slice(2), T = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".wasm": "application/wasm" };
const say = (code, text) => { console.log(text); process.exit(code); };
if (!arg) say(2, "usage: node scripts/body-check.cjs <page.html>[?query] [part of a shot name]");
if (!pw) say(2, "Playwright is missing. Install it in your project: npm i -D playwright && npx playwright install chromium");
const [rel, ...q] = arg.split("?"), file = path.resolve(rel), probe = path.join(__dirname, "body-probe.js");
if (!fs.existsSync(file)) say(2, `page not found: ${file}`);
// the server shows the smallest folder that holds both the page and this checker, so that the page can import anatomy.js and the checker can load its probe
const root = (() => { const a = path.dirname(file).split(path.sep), b = path.dirname(probe).split(path.sep); let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(0, i).join(path.sep) || path.sep; })(), url = f => "/" + path.relative(root, f).split(path.sep).map(encodeURIComponent).join("/");
(async () => {
  const srv = http.createServer((req, res) => { const f = path.join(root, decodeURIComponent(req.url.split("?")[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { "Content-Type": T[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-store" }); fs.createReadStream(f).pipe(res); }).listen(0, "127.0.0.1");
  let browser; for (const o of [{}, { channel: "chrome" }]) { try { browser = await pw.chromium.launch(o); break; } catch (e) { if (o.channel) say(2, `no browser could start: ${String(e.message || e).split("\n")[0]}\nRun: npx playwright install chromium`); } }
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } }), stop = async (code, text) => { if (text) console.log(text); await Promise.race([browser.close(), new Promise(r => setTimeout(r, 4000))]); srv.close(); process.exit(code); }; let broken = 0;
  page.setDefaultTimeout(0); page.on("pageerror", e => { broken = 1; console.log("page error:", String(e.stack || e).slice(0, 600)); });
  try { await page.goto(`http://127.0.0.1:${srv.address().port}${url(file)}${q.length ? "?" + q.join("?") : ""}`); } catch (e) { return stop(2, `${rel}: the page does not open (${String(e.message || e).split("\n")[0]})`); }
  try { await page.waitForFunction(() => window.__ready !== false && typeof window.bodyJoints === "function", null, { timeout: 90000 }); } catch { return stop(2, `${rel}: the page does not give window.bodyJoints(t), see references/wiring.md`); }
  const t0 = Date.now(); let R; try { R = await page.evaluate(async ([src, o]) => { await import(src); return await window.__body.scan(o); }, [url(probe), { only, step: +(process.env.STEP || .1), hz: +(process.env.HZ || 60) }]); } catch (e) { return stop(2, `${rel}: ${String(e.message || e).split("\n")[0]}`); }
  const n = x => Math.abs(x) >= 100 ? x.toFixed(0) : x.toFixed(Math.abs(x) < 10 ? 2 : 1), F = R.faults.sort((x, y) => x.shot - y.shot || x.from - y.from); let last = -1;
  for (const f of F) { if (f.shot !== last) { const [name, a, z] = R.shots[last = f.shot]; console.log(`\n${name}  ${a}-${z} s`); } console.log(`  ${f.what}: ${n(f.worst)}${f.lim ? ` (limit ${n(f.lim)})` : ""}${f.note ? `, ${f.note}` : ""}   at ${f.at.toFixed(2)} s${f.n > 1 ? `, from ${f.from.toFixed(2)} to ${f.to.toFixed(2)} (${f.n} times)` : ""}`); }
  if (!R.nRead) return stop(2, only ? `${rel}: no shot name contains "${only}"` : `${rel}: the film has no duration`);
  console.log(`\n${rel}: ${F.length ? F.length + " fault" + (F.length > 1 ? "s" : "") : "nothing impossible"} (${R.nRead} readings, ${R.nDrawn} rig checks, ${Math.round((Date.now() - t0) / 1000)} s)`);
  if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify({ page: rel, ...R }));
  await stop(F.length || broken ? 1 : 0); })();
