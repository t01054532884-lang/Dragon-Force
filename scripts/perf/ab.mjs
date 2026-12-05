// A/B 실험(같은 판 안에서 켜고 끄며 프레임 평균 비교): CPU 4배 느리게 + 모바일 화면
//   node scripts/perf/ab.mjs --url http://localhost:4181/ --stage 19 --win 8000 --rounds 4
// 실험 목록(EXPS)은 페이지에서 실행할 식: on()=끄기/바꾸기, off()=되돌리기
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i < 0 ? d : process.argv[i + 1];
};
const URL = arg('url', 'http://localhost:4181/');
const PORT = Number(arg('port', 9340));
const WIN = Number(arg('win', 8000));
const ROUNDS = Number(arg('rounds', 4));
const STAGE = Number(arg('stage', 19));
const ONLY = arg('only', '');
const S = `window.__game.scene.getScene('game')`;
const EXPS = {
  hudGfxHidden: [`${S}.hud.setVisible(false)`, `${S}.hud.setVisible(true)`],
  arenaGfxHidden: [`${S}.children.list.filter(o=>o.type==='Graphics'&&o.depth===0).forEach(o=>o.setVisible(false))`, `${S}.children.list.filter(o=>o.type==='Graphics'&&o.depth===0).forEach(o=>o.setVisible(true))`],
  arcsHidden: [`${S}.children.list.filter(o=>o.type==='Arc').forEach(o=>{o.__v=o.visible;o.setVisible(false)})`, `${S}.children.list.filter(o=>o.type==='Arc').forEach(o=>o.setVisible(o.__v??true))`],
  textsHidden: [`${S}.children.list.filter(o=>o.type==='Text').forEach(o=>{o.__v=o.visible;o.setVisible(false)})`, `${S}.children.list.filter(o=>o.type==='Text').forEach(o=>o.setVisible(o.__v??true))`],
  drawHudOff: [`(()=>{const s=${S};s.__dh=s.drawHud;s.drawHud=()=>{}})()`, `(()=>{const s=${S};s.drawHud=s.__dh})()`],
  noTree: [`${S}.physics.world.useTree=false`, `${S}.physics.world.useTree=true`],
};

const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'df-ab-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [`--remote-debugging-port=${PORT}`, `--user-data-dir=${userDir}`, '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--headless=new', '--enable-gpu', '--use-angle=d3d11', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
let seq = 0;
const pending = new Map();
const send = (method, params = {}) =>
  new Promise((res, rej) => {
    const id = ++seq;
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;

async function main() {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(300);
    try {
      target = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === 'page');
    } catch {
      /* 아직 */
    }
  }
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  ws.addEventListener('message', (m) => {
    const j = JSON.parse(m.data);
    if (j.id && pending.has(j.id)) {
      const p = pending.get(j.id);
      pending.delete(j.id);
      j.error ? p.rej(new Error(JSON.stringify(j.error))) : p.res(j.result);
    }
  });
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await send('Page.navigate', { url: URL });
  for (let i = 0; i < 200; i++) {
    await sleep(250);
    if (await ev(`!!(window.__perf && window.__game && window.__game.isBooted && window.__game.scene.getScenes(true).length)`)) break;
  }
  await ev(`__perf.startOnly(${STAGE})`);
  await send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await sleep(20000);
  const res = {};
  for (const [name, [on, off]] of Object.entries(EXPS)) {
    if (ONLY && !ONLY.split(',').includes(name)) continue;
    const a = [];
    const b = [];
    for (let r = 0; r < ROUNDS; r++) {
      a.push(await ev(`__perf.windowStats(${WIN})`));
      await ev(`void (${on})`);
      b.push(await ev(`__perf.windowStats(${WIN})`));
      await ev(`void (${off})`);
    }
    const m = (xs, k) => +(xs.reduce((s, x) => s + x[k], 0) / xs.length).toFixed(2);
    res[name] = { baseAvg: m(a, 'avg'), expAvg: m(b, 'avg'), baseP95: m(a, 'p95'), expP95: m(b, 'p95') };
    console.log(name, JSON.stringify(res[name]));
  }
  console.log(JSON.stringify(await ev(`__perf.probe()`)));
}
main()
  .catch((e) => console.error(e))
  .finally(() => {
    ws?.close();
    chrome.kill();
  });
