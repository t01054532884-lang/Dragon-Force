// 디버그: 측정 빌드에서 단계를 시작하고 N초 뒤 식을 평가해 출력
//   node scripts/perf/peek.mjs --url http://localhost:4181/ --stage 20 --after 15 --expr "..."
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const PORT = Number(arg('port', 9350));
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'df-peek-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [`--remote-debugging-port=${PORT}`, `--user-data-dir=${userDir}`, '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--headless=new', '--enable-gpu', '--use-angle=d3d11', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, seq = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result;
try {
  let t; for (let i = 0; i < 50 && !t; i++) { await sleep(300); try { t = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} }
  ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  ws.addEventListener('message', (m) => { const j = JSON.parse(m.data); if (j.id && pending.has(j.id)) { const p = pending.get(j.id); pending.delete(j.id); j.error ? p.rej(new Error(JSON.stringify(j.error))) : p.res(j.result); } else if (j.method === 'Runtime.exceptionThrown') console.log('EXC', j.params.exceptionDetails?.exception?.description?.slice(0, 400)); });
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await send('Page.navigate', { url: arg('url', 'http://localhost:4181/') });
  for (let i = 0; i < 200; i++) { await sleep(250); if ((await ev(`!!(window.__perf&&window.__game&&window.__game.isBooted&&window.__game.scene.getScenes(true).length)`)).value) break; }
  await ev(`__perf.startOnly(${arg('stage', 20)})`);
  await sleep(Number(arg('after', 15)) * 1000);
  const shots = String(arg('shots', '')).split(',').filter(Boolean);
  for (const sh of shots) { const [name, pre, waitMs] = sh.split('|'); if (pre) await ev(pre); await sleep(Number(waitMs || 0)); const img = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(arg('outdir', '.'), name + '.png'), Buffer.from(img.data, 'base64')); console.log('shot', name); }
  console.log(JSON.stringify((await ev(arg('expr', `(()=>{const s=__game.scene.getScene('game');return {mode:s.mode,elapsed:s.elapsed,phase:s.director&&s.director.phase,time:s.time.paused,phys:s.physics.world.isPaused}})()`))).value));
} catch (e) { console.error(e); } finally { ws?.close(); chrome.kill(); }
