// 100ms 넘는 프레임의 원인(ch2-perf3): 긴 프레임마다 자기 시간(맨 끝 함수)이 큰 것과 부른 쪽(게임 함수)을 묶어 상위로.
//   node scripts/perf/longself.mjs x.cpuprofile [기준 ms=100]
import fs from 'node:fs';
const p = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const LONG = Number(process.argv[3] ?? 100);
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const parent = new Map();
for (const n of p.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
const lab = (n) => `${n.callFrame.functionName || '(anon)'}@${n.callFrame.url.split('/').pop().split('?')[0]}:${n.callFrame.lineNumber + 1}`;
const stack = (id) => { const o = []; for (let c = id; c != null; c = parent.get(c)) o.push(lab(byId.get(c))); return o; };
const cache = new Map();
const st = (id) => cache.get(id) ?? (cache.set(id, stack(id)), cache.get(id));
const isLoop = (s) => s.some((x) => x.startsWith('stepLimitFPS@') || x.startsWith('step@'));
let t = p.startTime; const frames = []; let cur = null;
for (let i = 0; i < p.samples.length; i++) {
  t += p.timeDeltas[i];
  const s = st(p.samples[i]);
  const gc = s[0].startsWith('(garbage collector)');
  if (isLoop(s) || (gc && cur)) { if (!cur) cur = { start: t, end: t, s: [] }; cur.end = t; cur.s.push({ s, dt: p.timeDeltas[i] }); }
  else if (cur) { frames.push(cur); cur = null; }
}
const ms = (f) => (f.end - f.start) / 1000;
const long = frames.filter((f) => ms(f) >= LONG);
console.log('frames', frames.length, `>=${LONG}ms`, long.length);
// 게임 쪽 첫 함수(엔진 phaser 바깥, 묶음 index 안에서 phaser 내부 이름이 아닌 것): 스택 위로 올라가며 'Scene'/'update' 다음 단계
const agg = new Map(); const per = [];
for (const f of long) {
  const leaf = new Map(); const caller = new Map();
  for (const { s, dt } of f.s) {
    leaf.set(s[0], (leaf.get(s[0]) ?? 0) + dt);
    // 루프 아래 4단계까지의 경로(어떤 게임 함수에서 왔는지)
    const li = s.findIndex((x) => x.startsWith('stepLimitFPS@') || x.startsWith('step@'));
    const path = s.slice(Math.max(0, li - 6), li).reverse().map((x) => x.split('@')[0]).join(' > ');
    caller.set(path, (caller.get(path) ?? 0) + dt);
  }
  const top = (m) => [...m].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ${(v / 1000).toFixed(0)}ms`);
  per.push({ ms: Math.round(ms(f)), at: Math.round((f.start - p.startTime) / 1000), leaf: top(leaf), path: top(caller) });
  for (const [k, v] of leaf) agg.set(k, (agg.get(k) ?? 0) + v / 1000);
}
console.log('\n긴 프레임 안 자기 시간 합(ms):');
for (const [k, v] of [...agg].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(v.toFixed(0).padStart(7), k);
console.log('\n가장 긴 프레임 15개(프로파일 시작 뒤 ms):');
for (const x of per.sort((a, b) => b.ms - a.ms).slice(0, 15)) console.log(x.ms, '@' + x.at, '\n   leaf:', x.leaf.join(' | '), '\n   path:', x.path.join(' | '));
