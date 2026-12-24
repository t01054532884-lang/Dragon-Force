// 실시간 성능 측정 드라이버(개발 2팀, 2026-12-03): Chrome을 DevTools 프로토콜로 열어
// CPU 4배 느리게 + 모바일 화면(390×844, DPR 3)을 걸고, 측정 빌드(VITE_PERF=1)의 __perf.run을 부른다.
//   node scripts/perf/run-perf.mjs --url http://localhost:4180/ --out perf-before.json --stages 18,19,20 --minutes 10
// 옵션: --profile(CPU 프로파일 저장) --alloc(할당 샘플링 저장) --headful(창 띄움)
// 챕터 2(2팀 ch2-perf 12/24): --ch2 20 [--diff easy] [--teams red.blue.yellow,gears.red.bahamut] [--flow retry|lobby|mix] [--minutes 12] [--total 30]
//   쉬움 2-20:   node scripts/perf/run-perf.mjs --url http://localhost:4180/ --out ch2-20.json --ch2 20 --minutes 12
//   30분 메모리: node scripts/perf/run-perf.mjs --url http://localhost:4180/ --out ch2-30m.json --ch2 18,19,20 --total 30 --flow mix --teams red.blue.yellow,gears.red.bahamut,blue.yellow.red
//   판정:        node scripts/perf/summarize.mjs ch2-20.json  (평균 57fps 이상 · 33ms 넘는 프레임 1% 이하 · 100ms 넘는 멈춤 0)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i < 0 ? d : process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true;
};
const URL = arg('url', 'http://localhost:4180/');
const OUT = arg('out', 'perf.json');
const STAGES = String(arg('stages', '18,19,20')).split(',').map(Number);
const DRAGONS = String(arg('dragons', 'red,blue,void')).split(',');
const MINUTES = Number(arg('minutes', 10));
const ULT = Number(arg('ult', 40));
const TOTAL = Number(arg('total', 0));
const CPU = Number(arg('cpu', 4));
const PORT = Number(arg('port', 9333));
const CHROME = arg('chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe');

const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'df-perf-'));
const flags = [
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${userDir}`,
  '--no-first-run',
  '--no-default-browser-check',
  '--autoplay-policy=no-user-gesture-required',
  '--enable-precise-memory-info',
  '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows',
  '--window-size=430,932',
  ...(arg('headful') ? [] : ['--headless=new', '--enable-gpu', '--use-angle=d3d11']),
  'about:blank',
];
const chrome = spawn(CHROME, flags, { stdio: 'ignore' });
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
const events = [];

async function main() {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(300);
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      target = list.find((t) => t.type === 'page');
    } catch {
      /* 아직 */
    }
  }
  if (!target) throw new Error('chrome target not found');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  ws.addEventListener('message', (m) => {
    const j = JSON.parse(m.data);
    if (j.id && pending.has(j.id)) {
      const p = pending.get(j.id);
      pending.delete(j.id);
      j.error ? p.rej(new Error(JSON.stringify(j.error))) : p.res(j.result);
    } else if (j.method === 'Runtime.exceptionThrown') events.push({ ev: 'exception', d: j.params.exceptionDetails?.exception?.description?.slice(0, 3000) });
    else if (j.method === 'Runtime.consoleAPICalled' && (j.params.type === 'error' || j.params.type === 'warning'))
      events.push({ ev: j.params.type, d: j.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300) });
  });
  await send('Runtime.enable');
  // --ticks(ch2-perf3): 메인 스레드가 실제로 쓴 CPU 시간(다른 프로그램 부하에 덜 흔들림). 1초마다 페이지 시각과 함께 기록
  await send('Performance.enable', arg('ticks') ? { timeDomain: 'threadTicks' } : {});
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Page.enable');
  await send('Page.navigate', { url: URL });
  // 로비까지(로딩은 느리게 하지 않고 재서 따로 기록)
  const tLoad = Date.now();
  for (let i = 0; i < 400; i++) {
    await sleep(250);
    // 시작 화면은 터치를 기다리므로 게임이 켜지면 로비를 바로 연다
    const r = await send('Runtime.evaluate', {
      expression: `(()=>{const g=window.__game;if(!window.__perf||!g)return false;if(g.scene.isActive('lobby'))return true;if(g.scene.isActive('title')){g.scene.stop('title');g.scene.start('lobby');}return false})()`,
      returnByValue: true,
    });
    if (r.result.value) break;
  }
  const loadMs = Date.now() - tLoad;
  const gl = await send('Runtime.evaluate', {
    expression: `(()=>{const c=document.createElement('canvas').getContext('webgl');const d=c&&c.getExtension('WEBGL_debug_renderer_info');return d?c.getParameter(d.UNMASKED_RENDERER_WEBGL):'?'})()`,
    returnByValue: true,
  });
  console.log('lobby ready', loadMs, 'ms, GPU', gl.result.value);
  await send('Emulation.setCPUThrottlingRate', { rate: CPU });
  if (arg('profile')) {
    await send('Profiler.enable');
    await send('Profiler.setSamplingInterval', { interval: 500 });
    await send('Profiler.start');
  }
  if (arg('alloc')) await send('HeapProfiler.startSampling', { samplingInterval: 32768 });
  const metrics = [];
  const tick = setInterval(async () => {
    try {
      const m = await send('Performance.getMetrics');
      const o = Object.fromEntries(m.metrics.map((x) => [x.name, x.value]));
      metrics.push({ t: Date.now(), heap: o.JSHeapUsedSizeB ?? o.JSHeapUsedSize, total: o.JSHeapTotalSize, nodes: o.Nodes, listeners: o.JSEventListeners, docs: o.Documents });
    } catch {
      /* 무시 */
    }
  }, 5000);
  const ticks = [];
  const tickT = arg('ticks')
    ? setInterval(async () => {
        try {
          const [m, pt] = await Promise.all([send('Performance.getMetrics'), send('Runtime.evaluate', { expression: 'performance.now()', returnByValue: true })]);
          const o = Object.fromEntries(m.metrics.map((x) => [x.name, x.value]));
          ticks.push({ pt: pt.result.value, task: o.TaskDuration, script: o.ScriptDuration, layout: o.LayoutDuration, style: o.RecalcStyleDuration });
        } catch {
          /* 무시 */
        }
      }, 1000)
    : null;
  const ch2 = arg('ch2');
  const ch2Opt = ch2
    ? { stages: String(ch2).split(',').map(Number), diff: arg('diff', 'easy'), minutes: MINUTES, totalMinutes: TOTAL, flow: arg('flow', 'retry'), ultEverySec: ULT, ...(arg('cpmult') ? { cpMult: Number(arg('cpmult')) } : {}), ...(arg('nofail') ? { noFail: true } : {}), ...(arg('seed') ? { seed: Number(arg('seed')) } : {}), ...(arg('teams') ? { teams: String(arg('teams')).split(',').map((t) => t.split('.')) } : {}) }
    : null;
  const r = await send('Runtime.evaluate', {
    expression: arg('job') ? `__perf.runCh2Job(${fs.readFileSync(arg('job'), 'utf8')})` : ch2Opt ? `__perf.runCh2(${JSON.stringify(ch2Opt)})` : `__perf.run(${JSON.stringify({ stages: STAGES, difficulty: arg('difficulty', 'extreme'), dragons: DRAGONS, minutes: MINUTES, ultEverySec: ULT, totalMinutes: TOTAL, ...(arg('seed') ? { seed: Number(arg('seed')) } : {}), ...(arg('build') ? { build: String(arg('build')).split(',') } : {}) })})`,
    awaitPromise: true,
    returnByValue: true,
  });
  clearInterval(tick);
  if (tickT) clearInterval(tickT);
  const out = { url: URL, cpu: CPU, stages: ch2Opt ? ch2Opt.stages.map((n) => `c2-${n}`) : STAGES, ch2: ch2Opt, dragons: DRAGONS, minutes: MINUTES, loadMs, gpu: gl.result.value, metrics, ticks, events, ...r.result.value };
  if (arg('profile')) {
    const { profile } = await send('Profiler.stop');
    fs.writeFileSync(OUT.replace(/\.json$/, '.cpuprofile'), JSON.stringify(profile));
  }
  if (arg('alloc')) {
    const { profile } = await send('HeapProfiler.stopSampling');
    fs.writeFileSync(OUT.replace(/\.json$/, '.heapprofile'), JSON.stringify(profile));
  }
  fs.writeFileSync(OUT, JSON.stringify(out));
  console.log('saved', OUT);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => {
    try {
      ws?.close();
    } catch {
      /* 무시 */
    }
    // 1.1.0: 오류가 나도 멈춰 있지 않게 — Chrome 프로세스 묶음을 통째로 끄고 몇 초 뒤 node도 끝낸다(12/10 밤 측정이 오류 뒤 밤새 멈춘 일)
    try {
      if (process.platform === 'win32') spawn('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' });
      else chrome.kill('SIGKILL');
    } catch {
      chrome.kill();
    }
    setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* Chrome이 아직 잡고 있으면 남김 */ } }, 1500);
    setTimeout(() => process.exit(process.exitCode ?? 0), 4000);
  });
