// 챕터 2 화면 번역 확인 촬영(녹화팀 12/24): 카드 고르기 · 결과 · 편대 · 요새 · 패스 · 상점 확률 + 새 바닥 위 원거리 적 탄 — en · ja · zh-TW
//   1) 개발 서버를 따로 띄움(제작자 탭 · 5173과 다른 포트): npx vite --port 5191 --strictPort
//   2) node scripts/shots/i18nScreens.mjs --url http://localhost:5191/ --outdir <폴더> [--langs en,ja,zh-TW] [--stage 36] [--port 9361]
// - 크롬은 headless 1개만 새 임시 프로필로 띄우고 끝나면 이 스크립트가 띄운 것만 닫는다(PID).
// - 임시 프로필이라 제작자 저장에 손대지 않는다. 체력 · 공격력 같은 조작 값은 넣지 않는다.
//   결과 화면만 화면 확인용으로 end(true)를 불러 띄운다(홍보 영상용 아님).
// - 화면마다 <언어>-<이름>.png + report-<언어>.json(한글이 남은 글자 · 화면 밖/줄 폭을 넘은 글자 목록).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const URL0 = arg('url', 'http://localhost:5191/');
const OUT = arg('outdir', '.');
const LANGS = String(arg('langs', 'en,ja,zh-TW')).split(',');
const STAGE = Number(arg('stage', 36)); // 새 바닥(31 · 32 · 34~40) + 원거리 적이 나오는 단계
const PORT = Number(arg('port', 9361));
const DRY = process.argv.includes('--dry'); // 크롬을 띄우지 않고 순서만 출력
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const START = () => `${URL0}${URL0.includes('?') ? '&' : '?'}dev=1&seed=7`;

/** 화면에 그려진 글자 검사: 한글 남음 · 화면(720×1280) 밖 · 줄 폭(wordWrapWidth)보다 넓음 */
const SCAN = `(() => {
  const out = { ko: [], offscreen: [], overflow: [] };
  const visit = (o) => {
    if (!o || o.visible === false) return;
    if (o.type === 'Text') {
      const t = o.text || '';
      if (/[가-힣]/.test(t)) out.ko.push(t.slice(0, 120));
      try {
        const b = o.getBounds();
        if (t.trim() && (b.left < -2 || b.right > 722 || b.top < -2 || b.bottom > 1282)) out.offscreen.push({ t: t.slice(0, 80), l: Math.round(b.left), r: Math.round(b.right), y: Math.round(b.top) });
        const ww = o.style && o.style.wordWrapWidth;
        if (ww && o.width > ww * (o.scaleX || 1) + 4) out.overflow.push({ t: t.slice(0, 80), w: Math.round(o.width), ww });
      } catch {}
    }
    const kids = o.list || (o.getChildren && o.getChildren());
    if (kids) for (const k of kids) visit(k);
  };
  for (const sc of __game.scene.getScenes(true)) for (const o of sc.children.list) visit(o);
  return out;
})()`;

/** 찍을 화면: [이름, 준비 식(페이지 안에서 await), 기다림 ms] */
const SHOTS = [
  ['formation', `__game.scene.getScenes(true).forEach(s=>__game.scene.stop(s.scene.key)); __game.scene.start('formation', { stage: ${STAGE - 20}, diff: 'easy' })`, 2500],
  ['fortress', `__game.scene.getScenes(true).forEach(s=>__game.scene.stop(s.scene.key)); __game.scene.start('fortress', { from: 'lobby' })`, 2500],
  ['c2pass', `__game.scene.getScenes(true).forEach(s=>__game.scene.stop(s.scene.key)); __game.scene.start('c2pass')`, 2500],
  ['shop', `__game.scene.getScenes(true).forEach(s=>__game.scene.stop(s.scene.key)); __game.scene.start('shop')`, 2500],
  ['shop-odds', `__game.scene.getScene('shop').showRates()`, 1200],
  // 전투: 시작 25초 뒤 원거리 적 탄(새 바닥 위) → 레벨업 카드 3장 → 결과 화면
  ['battle-ranged', `(async () => { const m = await import('/src/dev/defense.ts'); window.__shotDef = m.startDefense(__game, ['red', 'blue', 'white'], { stage: ${STAGE - 20}, diff: 'easy' }); })()`, 25000],
  ['cards', `window.__shotDef.levelUp(2)`, 1500],
  ['result', `window.__shotDef.end(true)`, 4000],
];

if (DRY) {
  for (const l of LANGS) for (const [n] of SHOTS) console.log(`${l}-${n}.png`);
  process.exit(0);
}

const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'df-i18nshots-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [`--remote-debugging-port=${PORT}`, `--user-data-dir=${userDir}`, '--no-first-run', '--mute-audio', '--headless=new', '--enable-gpu', '--use-angle=d3d11', 'about:blank'], { stdio: 'ignore' });
console.log('chrome pid', chrome.pid);
let ws, seq = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result;
const errors = [];
try {
  let t; for (let i = 0; i < 50 && !t; i++) { await sleep(300); try { t = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} }
  ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  ws.addEventListener('message', (m) => { const j = JSON.parse(m.data); if (j.id && pending.has(j.id)) { const p = pending.get(j.id); pending.delete(j.id); j.error ? p.rej(new Error(JSON.stringify(j.error))) : p.res(j.result); } else if (j.method === 'Runtime.exceptionThrown') errors.push(j.params.exceptionDetails?.exception?.description?.slice(0, 300)); });
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  for (const lang of LANGS) {
    const boot = async () => { for (let i = 0; i < 200; i++) { await sleep(250); if ((await ev(`!!(window.__game&&window.__game.isBooted&&window.__game.scene.getScenes(true).length)`)).value) return; } };
    await send('Page.navigate', { url: START(lang) });
    await boot();
    // 언어: 설정에 저장한 뒤 다시 열기(언어별 그림 · 글꼴도 시작할 때 고름). 임시 프로필이라 제작자 설정과 무관
    await ev(`(async () => { const S = await import('/src/systems/Settings.ts'); S.saveSettings({ ...S.loadSettings(), lang: '${lang}' }); })()`);
    await send('Page.navigate', { url: START(lang) });
    await boot();
    await sleep(1500);
    const report = {};
    for (const [name, pre, wait] of SHOTS) {
      try { const r = await ev(`(async () => { ${/;\s*\S/.test(pre) ? pre : `await (${pre})`}; return 0; })()`); /* 장면 객체 같은 큰 값은 돌려받지 않음 */ if (r?.subtype === 'error') throw new Error(r.description); } catch (e) { report[name] = { error: String(e).slice(0, 300) }; console.log(lang, name, 'ERR', String(e).slice(0, 160)); continue; }
      await sleep(wait);
      const img = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(OUT, `${lang}-${name}.png`), Buffer.from(img.data, 'base64'));
      report[name] = (await ev(SCAN)).value;
      const r = report[name];
      console.log(lang, name, `한글 ${r?.ko?.length ?? '?'} · 화면 밖 ${r?.offscreen?.length ?? '?'} · 줄 폭 넘침 ${r?.overflow?.length ?? '?'}`);
    }
    report.errors = errors.splice(0);
    fs.writeFileSync(path.join(OUT, `report-${lang}.json`), JSON.stringify(report, null, 1));
  }
} catch (e) { console.error(e); } finally { ws?.close(); chrome.kill(); console.log('chrome closed', chrome.pid); }
