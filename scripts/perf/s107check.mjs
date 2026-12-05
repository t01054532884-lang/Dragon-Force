// 1.0.7 토스 확인(SDK 흉내 빌드): 블룸 필살기 1회 · 21단계 보스전 잡몹 · 필살기 그림 텍스처 크기
//   node scripts/perf/s107check.mjs --url http://localhost:4188/ --outdir <폴더> [--dragon bloom --stage 21]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const URL = arg('url', 'http://localhost:4188/'); const OUT = arg('outdir', '.'); const DR = arg('dragon', 'bloom'); const ST = Number(arg('stage', 21));
const PORT = 9396; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'df-107-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [`--remote-debugging-port=${PORT}`, `--user-data-dir=${ud}`, '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--headless=new', '--enable-gpu', '--use-angle=d3d11', 'about:blank'], { stdio: 'ignore' });
let ws, seq = 0; const pend = new Map(); const errs = [];
const send = (m, p = {}) => new Promise((res, rej) => { const id = ++seq; pend.set(id, { res, rej }); ws.send(JSON.stringify({ id, method: m, params: p })); });
const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.slice(0, 300)); return r.result.value; };
const shot = async (n) => { const img = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, `${n}.png`), Buffer.from(img.data, 'base64')); };
const G = `__game.scene.getScene('game')`;
try {
  let t; for (let i = 0; i < 50 && !t; i++) { await sleep(300); try { t = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} }
  ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  ws.addEventListener('message', (m) => { const j = JSON.parse(m.data); if (j.id && pend.has(j.id)) { const p = pend.get(j.id); pend.delete(j.id); p.res(j.result); } else if (j.method === 'Runtime.exceptionThrown') errs.push(j.params.exceptionDetails?.exception?.description?.slice(0, 300)); else if (j.method === 'Runtime.consoleAPICalled' && j.params.type === 'error') errs.push('console.error ' + j.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 200)); });
  await send('Runtime.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: URL });
  for (let i = 0; i < 200; i++) { await sleep(250); if (await ev(`!!(window.__game&&window.__game.isBooted&&window.__game.scene.getScenes(true).length)`)) break; }
  await sleep(1500);
  await ev(`(()=>{for(const s of __game.scene.getScenes(true))__game.scene.stop(s.scene.key);__game.scene.start('game',{stageId:${ST},difficulty:'easy',seed:1,dragonId:'${DR}',anyDragon:true})})()`);
  for (let i = 0; i < 300; i++) { await sleep(100); if (await ev(`(()=>{const s=${G};return s&&s.sys.settings.status===5&&!!s.player})()`)) break; }
  for (let k = 0; k < 40; k++) { if (await ev(`(()=>{const s=${G};if(s.mode==='choose')s.pickChoice(0);if(s.mode==='tut')s.tutDone();s.onDown=()=>{s.hp=s.stats.maxHp};return s.mode==='play'&&s.elapsed>4000})()`)) break; await sleep(250); }
  const info = await ev(`(()=>{const s=${G};const keys=Object.keys(__game.textures.list).filter(k=>/${DR}/.test(k)&&/ult|fx/.test(k));return {dragon:s.dragon.id,stage:s.stage.id,ultArt:keys.map(k=>{const src=__game.textures.get(k).source[0];return k+' '+src.width+'x'+src.height})}})()`);
  console.log('출격', JSON.stringify(info));
  const mb = info.ultArt.reduce((a, s) => { const [w, h] = s.split(' ')[1].split('x').map(Number); return a + (w * h * 4) / 1048576; }, 0);
  console.log('필살기 그림 GPU 추정(RGBA)', mb.toFixed(1), 'MB');
  // 필살기 1회
  await ev(`(()=>{const s=${G};s.signature.cd=0;s.castSignature()})()`);
  await sleep(1800); await shot(`s107-${DR}-ult-cut`);
  for (let i = 0; i < 60; i++) { await sleep(200); if (await ev(`${G}.mode==='play'`)) break; }
  await sleep(350); await shot(`s107-${DR}-ult-field`);
  await sleep(1500);
  console.log('필살기 뒤', JSON.stringify(await ev(`(()=>{const s=${G};return {mode:s.mode,sigUses:s.signature.uses,sigDmg:Math.round(s.dmgLog.signature||0),enemies:s.enemies.countActive()}})()`)));
  // 보스전으로 바로
  await ev(`(()=>{const s=${G};const d=s.director;if(d.wave>=0){d.record.waveEndAt[d.wave]=s.elapsed;d.wave=-1}d.startBossWarning(s.elapsed)})()`);
  const samples = [];
  for (let i = 0; i < 12; i++) {
    await sleep(2000);
    samples.push(await ev(`(()=>{const s=${G};if(s.mode==='choose')s.pickChoice(0);const all=s.enemies.getChildren().filter(e=>e.active);return {t:Math.round(s.elapsed/1000),phase:s.director.phase,boss:!!s.director.boss,normal:all.filter(e=>e.rank==='normal').length,elite:all.filter(e=>e.rank==='elite').length}})()`));
    if (i === 8) await shot(`s107-${DR}-boss-swarm`);
  }
  console.log('보스전 잡몹', JSON.stringify(samples));
  console.log('루프', await ev(`new Promise(r=>{const f=__game.loop.frame;setTimeout(()=>r(__game.loop.frame-f),1000)})`), 'fps');
} catch (e) { console.error('ERR', e.message); }
console.log('오류', JSON.stringify(errs.slice(0, 6)));
ws?.close(); chrome.kill();
