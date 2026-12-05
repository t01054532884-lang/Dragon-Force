// 광고 실패 처리 확인(측정 빌드 + SDK 흉내 ?ad=모드): 부활 창·결과 화면·상점 루비 광고가 멈추지 않는지
//   node scripts/perf/adcheck.mjs --url http://localhost:4183/
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const URL = arg('url', 'http://localhost:4183/');
const PORT = 9370;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function one(mode) {
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'df-ad-'));
  const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [`--remote-debugging-port=${PORT}`, `--user-data-dir=${userDir}`, '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--headless=new', 'about:blank'], { stdio: 'ignore' });
  let ws, seq = 0; const pending = new Map(); const errs = [];
  const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result.value;
  const out = { mode };
  try {
    let t; for (let i = 0; i < 50 && !t; i++) { await sleep(300); try { t = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} }
    ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
    ws.addEventListener('message', (m) => { const j = JSON.parse(m.data); if (j.id && pending.has(j.id)) { const p = pending.get(j.id); pending.delete(j.id); j.error ? p.rej(new Error(JSON.stringify(j.error))) : p.res(j.result); } else if (j.method === 'Runtime.exceptionThrown') errs.push(j.params.exceptionDetails?.exception?.description?.slice(0, 200)); });
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: `${URL}?ad=${mode}` });
    for (let i = 0; i < 200; i++) { await sleep(250); if (await ev(`!!(window.__game&&window.__game.isBooted&&window.__game.scene.getScenes(true).length)`)) break; }
    await sleep(1500);
    const G = `__game.scene.getScene('game')`;
    await ev(`(()=>{for(const s of __game.scene.getScenes(true))__game.scene.stop(s.scene.key);__game.scene.start('game',{stageId:3,difficulty:'easy',seed:1})})()`);
    for (let i = 0; i < 200; i++) { await sleep(100); if (await ev(`(()=>{const s=${G};return s&&s.sys.settings.status===5&&!!s.player&&s.mode==='play'})()`)) break; }
    await sleep(1000);
    // 쓰러짐
    await ev(`(()=>{const s=${G};s.hp=0;s.onDown()})()`);
    await sleep(2500);
    out.afterDown = await ev(`${G}.mode`);
    if (out.afterDown === 'revive') {
      await ev(`${G}.doRevive()`);
      await sleep(1500);
      out.afterReviveTap = await ev(`(()=>{const s=${G};return s.mode+' hp='+Math.round(s.hp)+'/'+Math.round(s.stats.maxHp)+' busy='+s.reviveBusy})()`);
      out.reviveMsg = await ev(`(()=>{const s=${G};return (s.pauseLayer||[]).filter(o=>o.type==='Text').map(o=>o.text).filter(x=>/광고/.test(x)).join(' / ')})()`);
      if (out.afterReviveTap.startsWith('revive')) {
        await ev(`${G}.giveUpRevive()`);
        await sleep(2000);
        out.afterGiveUp = await ev(`${G}.mode`);
      }
    }
    // 상점 루비 광고
    await ev(`(()=>{for(const s of __game.scene.getScenes(true))__game.scene.stop(s.scene.key);__game.scene.start('shop')})()`);
    for (let i = 0; i < 300; i++) { await sleep(100); if (await ev(`__game.scene.isActive('shop')`)) break; }
    await sleep(1500);
    await ev(`(()=>{const s=__game.scene.getScene('shop');s.dragged=false;s.watchAdRuby()})()`);
    await sleep(1500);
    out.shop = await ev(`(()=>{const s=__game.scene.getScene('shop');const txt=[];const v=o=>{if(o.type==='Text'&&o.visible&&/광고|루비 100|받았/.test(o.text))txt.push(o.text);(o.list||[]).forEach(v)};s.children.list.forEach(v);return 'active='+__game.scene.isActive('shop')+' busy='+s.payBusy+' | '+[...new Set(txt)].slice(0,4).join(' / ')})()`);
    out.adLog = await ev(`(window.__adLog||[]).join(', ')`);
    out.loopAlive = await ev(`new Promise(r=>{const f=__game.loop.frame;setTimeout(()=>r(__game.loop.frame-f),1000)})`);
  } catch (e) { out.error = String(e); }
  out.exceptions = errs;
  ws?.close(); chrome.kill(); await sleep(800);
  return out;
}
for (const m of String(arg('modes', 'loadfail,throw,showfail,ok')).split(',')) console.log(JSON.stringify(await one(m)));
