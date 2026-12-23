// 측정 결과 요약: node scripts/perf/summarize.mjs perf.json [--loaf]
// 프레임 시간 평균·상위 1%(p99)·최대, 50ms 넘는 긴 프레임 수, 힙 처음/끝/최대, 필살기 직후 2초 안 최대 프레임
import fs from 'node:fs';

const file = process.argv[2];
const r = JSON.parse(fs.readFileSync(file, 'utf8'));
const pct = (a, p) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? s[Math.min(s.length - 1, Math.floor((s.length * p) / 100))] : 0;
};
const f = r.frames;
const avg = f.reduce((a, b) => a + b, 0) / (f.length || 1);
const long = f.filter((x) => x > 50).length;
const MB = (b) => +(b / 1048576).toFixed(1);
const hp = r.heap.map((h) => h[1]);
// GC로 보이는 힙 감소(직전 대비 1MB 이상 줄어든 샘플)
let gcDrops = 0;
for (let i = 1; i < hp.length; i++) if (hp[i - 1] - hp[i] > 1048576) gcDrops++;
const ults = r.marks.filter((m) => m.ev === 'ult').map((m) => m.t);
const ultMax = ults.map((t) => {
  let mx = 0;
  for (let i = 0; i < f.length; i++) if (r.frameAt[i] >= t && r.frameAt[i] <= t + 6000) mx = Math.max(mx, f[i]);
  return Math.round(mx);
});
// 필살기·판 시작 직후(6초)를 뺀 "전투 중" 긴 프레임
const starts = r.marks.filter((m) => m.ev.startsWith('ready') || m.ev === 'lobby' || m.ev.startsWith('start')).map((m) => m.t);
const nearEvent = (t) => ults.some((u) => t >= u && t <= u + 6000) || starts.some((u) => t >= u && t <= u + 6000);
const combatLong = f.filter((x, i) => x > 50 && !nearEvent(r.frameAt[i])).length;
const out = {
  file,
  minutes: +((r.frameAt.at(-1) - r.frameAt[0]) / 60000).toFixed(1),
  frames: f.length,
  avgMs: +avg.toFixed(2),
  p99Ms: +pct(f, 99).toFixed(1),
  p999Ms: +pct(f, 99.9).toFixed(1),
  maxMs: Math.round(Math.max(...f)),
  long50: long,
  long50Combat: combatLong,
  long100: f.filter((x) => x > 100).length,
  // 2팀 ch2-perf 12/24 출시 전 기준(관리자팀): 평균 57fps 이상 · 33ms 넘는 프레임 1% 이하 · 100ms 넘는 멈춤 0 — 판 시작 6초(그림 읽기)는 뺌
  fps: +(1000 / avg).toFixed(1),
  over33Pct: +((f.filter((x) => x > 33).length / (f.length || 1)) * 100).toFixed(2),
  combat: (() => {
    const c = f.filter((x, i) => !starts.some((u) => r.frameAt[i] >= u && r.frameAt[i] <= u + 6000));
    const a = c.reduce((s, x) => s + x, 0) / (c.length || 1);
    const fps = 1000 / a;
    const o33 = (c.filter((x) => x > 33).length / (c.length || 1)) * 100;
    const l100 = c.filter((x) => x > 100).length;
    return { fps: +fps.toFixed(1), over33Pct: +o33.toFixed(2), long100: l100, pass: fps >= 57 && o33 <= 1 && l100 === 0 };
  })(),
  // 판마다 결과 화면 · 로비에서 잰 텍스처 수 · GPU 그림 MB(추정) · 소리 캐시 — 30분 동안 계속 늘면 내려가지 않는 것
  mem: (r.lobbyMem ?? []).map((m) => `${m.ev ?? 'lobby'} tex${m.textures} ${m.texMB}MB snd${m.audioCache}${m.video !== undefined ? ` vid${m.video}` : ''}`),
  heapStartMB: MB(hp[0] ?? 0),
  heapEndMB: MB(hp.at(-1) ?? 0),
  heapMaxMB: MB(Math.max(...hp)),
  gcDrops,
  ultCount: ults.length,
  ultMaxFrameMs: ultMax,
  loadMs: r.loadMs,
  marks: r.marks.filter((m) => m.ev !== 'ult').map((m) => m.ev).join(' '),
  errors: (r.events ?? []).slice(0, 8),
};
console.log(JSON.stringify(out, null, 1));
if (process.argv.includes('--loaf')) {
  const agg = new Map();
  for (const l of r.loaf) for (const s of l.scripts) {
    const k = `${s.inv} | ${s.fn} | ${s.src}`;
    const a = agg.get(k) ?? { n: 0, dur: 0, max: 0 };
    a.n++;
    a.dur += s.dur;
    a.max = Math.max(a.max, s.dur);
    agg.set(k, a);
  }
  console.log('LoAF', r.loaf.length, 'entries; top scripts:');
  for (const [k, a] of [...agg].sort((x, y) => y[1].dur - x[1].dur).slice(0, 25)) console.log(a.n, a.dur, a.max, k);
  console.log('worst frames:');
  for (const l of [...r.loaf].sort((a, b) => b.dur - a.dur).slice(0, 15)) console.log(l.t, l.dur, 'block', l.block, 'render', l.render, JSON.stringify(l.scripts.slice(0, 3)));
}
