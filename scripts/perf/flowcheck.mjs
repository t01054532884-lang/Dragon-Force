// 토스 흉내 빌드 흐름 확인: 단계 클리어 → 해금·최초 클리어 루비·단계 상자 진행(reach)·저장 → 새로고침 뒤 불러오기
//   node scripts/perf/flowcheck.mjs --url http://localhost:4186/ --outdir <스크린샷 폴더>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const URL = `${arg('url', 'http://localhost:4186/')}?persist=1`;
const OUT = arg('outdir', '.');
const PORT = 9390;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'df-flow-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [`--remote-debugging-port=${PORT}`, `--user-data-dir=${userDir}`, '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--headless=new', '--enable-gpu', '--use-angle=d3d11', 'about:blank'], { stdio: 'ignore' });
let ws, seq = 0; const pending = new Map(); const errs = [];
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.slice(0, 300)); return r.result.value; };
const shot = async (name) => { const img = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(img.data, 'base64')); };
const P = `JSON.parse(localStorage.getItem('tossmock:dragon-force:progress')||'null')`;
const summary = (d) => `(()=>{const p=${P};if(!p)return null;const x=p.difficulty['${d}'];return {rubies:p.rubies,unlockedMax:Math.max(0,...x.unlocked),cleared:x.cleared.filter(n=>n>=19).sort((a,b)=>a-b),reach:Object.fromEntries(Object.entries(x.reach||{}).filter(([k])=>+k>=20)),chests:(x.chests||[]).filter(n=>n>=200)}})()`;
async function boot() {
  await send('Page.navigate', { url: URL });
  for (let i = 0; i < 200; i++) { await sleep(250); if (await ev(`!!(window.__game&&window.__game.isBooted&&window.__game.scene.getScenes(true).length)`)) break; }
  await sleep(1500);
}
async function clearStage(stage, d) {
  const G = `__game.scene.getScene('game')`;
  await ev(`(()=>{for(const s of __game.scene.getScenes(true))__game.scene.stop(s.scene.key);__game.scene.start('game',{stageId:${stage},difficulty:'${d}',seed:1})})()`);
  for (let i = 0; i < 300; i++) { await sleep(100); if (await ev(`(()=>{const s=${G};return s&&s.sys.settings.status===5&&!!s.player&&(s.mode==='play'||s.mode==='choose')})()`)) break; }
  await sleep(1500);
  await ev(`(()=>{const s=${G};if(s.mode==='tut')s.tutDone();if(s.mode==='choose')s.pickChoice(0);s.onDown=()=>{s.hp=s.stats.maxHp}})()`);
  for (let k = 0; k < 40; k++) { if (await ev(`(()=>{const s=${G};if(s.mode==='choose')s.pickChoice(0);if(s.mode==='tut')s.tutDone();return s.mode==='play'&&s.elapsed>3000})()`)) break; await sleep(250); }
  const ran = await ev(`Math.round(${G}.elapsed)`);
  await ev(`${G}.clearSequence()`);
  for (let i = 0; i < 150; i++) { await ev(`(()=>{const s=${G};if(s.mode==='tut')s.tutDone();if(s.mode==='choose')s.pickChoice(0)})()`); await sleep(200); if (await ev(`${G}.mode==='result'`)) break; }
  await sleep(1500);
  return { mode: await ev(`${G}.mode`), elapsedMs: ran };
}
try {
  let t; for (let i = 0; i < 50 && !t; i++) { await sleep(300); try { t = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} }
  ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  ws.addEventListener('message', (m) => { const j = JSON.parse(m.data); if (j.id && pending.has(j.id)) { const p = pending.get(j.id); pending.delete(j.id); j.error ? p.rej(new Error(JSON.stringify(j.error))) : p.res(j.result); } else if (j.method === 'Runtime.exceptionThrown') errs.push(j.params.exceptionDetails?.exception?.description?.slice(0, 300)); });
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await boot();
  console.log('처음 저장', JSON.stringify(await ev(summary('easy'))));
  console.log('1단계 클리어(저장 만들기)', JSON.stringify(await clearStage(2, 'easy')), JSON.stringify(await ev(summary('easy'))));
  // 쉬움 1~20을 깬 계정 흉내: 20단계까지 해금하고 19까지 클리어로(저장소에 직접) → 새로고침
  await ev(`(()=>{const p=${P};const e=p.difficulty.easy;e.unlocked=[...Array(20)].map((_,i)=>i+1);e.cleared=[...Array(19)].map((_,i)=>i+1);localStorage.setItem('tossmock:dragon-force:progress',JSON.stringify(p))})()`);
  await boot();
  console.log('쉬움 1~19 클리어 계정', JSON.stringify(await ev(summary('easy'))));
  console.log('20단계 클리어', JSON.stringify(await clearStage(20, 'easy')), JSON.stringify(await ev(summary('easy'))));
  console.log('21단계 첫 클리어', JSON.stringify(await clearStage(21, 'easy')), JSON.stringify(await ev(summary('easy'))));
  console.log('21단계 다시 클리어', JSON.stringify(await clearStage(21, 'easy')), JSON.stringify(await ev(summary('easy'))));
  await shot('flow-result-21');
  await ev(`(()=>{const p=${P};p.difficulty.hard.unlocked=[...Array(21)].map((_,i)=>i+1);p.difficulty.hard.cleared=[...Array(20)].map((_,i)=>i+1);localStorage.setItem('tossmock:dragon-force:progress',JSON.stringify(p))})()`);
  await boot();
  const r0 = (await ev(summary('hard'))).rubies;
  console.log('어려움 21단계 첫 클리어', JSON.stringify(await clearStage(21, 'hard')), JSON.stringify(await ev(summary('hard'))), '루비 +', (await ev(summary('hard'))).rubies - r0);
  const r1 = (await ev(summary('hard'))).rubies;
  console.log('어려움 21단계 다시 클리어 루비 +', (await clearStage(21, 'hard'), (await ev(summary('hard'))).rubies - r1));
  // 로비(단계 선택)
  await ev(`(()=>{for(const s of __game.scene.getScenes(true))__game.scene.stop(s.scene.key);__game.scene.start('lobby')})()`);
  for (let i = 0; i < 300; i++) { await sleep(100); if (await ev(`__game.scene.isActive('lobby')`)) break; }
  await sleep(2500); await shot('flow-lobby');
  // 어려움 25·매우 어려움 30 전투가 도는지(5초)
  for (const [st, d] of [[25, 'hard'], [30, 'extreme']]) {
    const G = `__game.scene.getScene('game')`;
    await ev(`(()=>{for(const s of __game.scene.getScenes(true))__game.scene.stop(s.scene.key);__game.scene.start('game',{stageId:${st},difficulty:'${d}',seed:1})})()`);
    for (let i = 0; i < 300; i++) { await sleep(100); if (await ev(`(()=>{const s=${G};return s&&s.sys.settings.status===5&&!!s.player})()`)) break; }
    for (let k = 0; k < 40; k++) { await ev(`(()=>{const s=${G};if(s.mode==='choose')s.pickChoice(0);if(s.mode==='tut')s.tutDone()})()`); await sleep(250); }
    console.log(`${d} ${st}단계 전투`, JSON.stringify(await ev(`(()=>{const s=${G};return {mode:s.mode,elapsed:Math.round(s.elapsed),enemies:s.enemies.countActive()}})()`)));
    await shot(`flow-battle-${d}-${st}`);
  }
  // 상점(토스: 현금 결제 숨김 확인용 화면)
  await ev(`(()=>{for(const s of __game.scene.getScenes(true))__game.scene.stop(s.scene.key);__game.scene.start('shop')})()`);
  for (let i = 0; i < 300; i++) { await sleep(100); if (await ev(`__game.scene.isActive('shop')`)) break; }
  await sleep(2500); await shot('flow-shop');
  console.log('상점 글자(원·App Store·결제)', JSON.stringify(await ev(`(()=>{const s=__game.scene.getScene('shop');const t=[];const v=o=>{if(o.type==='Text'&&o.visible&&/₩|원$|App Store|결제|구매/.test(o.text))t.push(o.text);(o.list||[]).forEach(v)};s.children.list.forEach(v);return [...new Set(t)].slice(0,12)})()`)));
  // 새로고침 뒤 불러오기
  const before = await ev(summary('easy'));
  await boot();
  const after = await ev(summary('easy'));
  console.log('새로고침 뒤', JSON.stringify(after), '같음:', JSON.stringify(before) === JSON.stringify(after));
} catch (e) { console.error('ERR', e.message); }
console.log('예외', JSON.stringify(errs));
ws?.close(); chrome.kill();
