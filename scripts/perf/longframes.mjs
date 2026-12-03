// 긴 프레임(게임 루프 한 번이 오래 걸린 것) 안에서 어떤 함수가 시간을 썼는지:
//   node scripts/perf/longframes.mjs x.cpuprofile [긴 프레임 기준 ms=50]
// 프로파일 샘플을 시간순으로 훑어 Phaser 루프(step) 안에 있는 연속 샘플 묶음 = 한 프레임으로 본다.
import fs from 'node:fs';
const p = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const LONG = Number(process.argv[3] ?? 50);
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const parent = new Map();
for (const n of p.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
const lab = (n) => `${n.callFrame.functionName || '(anon)'}:${n.callFrame.lineNumber + 1}`;
const stackOf = new Map();
const stack = (id) => {
  if (stackOf.has(id)) return stackOf.get(id);
  const out = [];
  let cur = id;
  while (cur != null) {
    out.push(lab(byId.get(cur)));
    cur = parent.get(cur);
  }
  stackOf.set(id, out);
  return out;
};
const isLoop = (st) => st.some((s) => s.startsWith('stepLimitFPS:'));
let t = p.startTime;
const frames = [];
let cur = null;
for (let i = 0; i < p.samples.length; i++) {
  t += p.timeDeltas[i];
  const st = stack(p.samples[i]);
  const gc = st[0] === '(garbage collector):0';
  if (isLoop(st) || (gc && cur)) {
    if (!cur) cur = { start: t, end: t, samples: [] };
    cur.end = t;
    cur.samples.push(st);
  } else if (cur) {
    frames.push(cur);
    cur = null;
  }
}
const durMs = (f) => (f.end - f.start) / 1000;
const long = frames.filter((f) => durMs(f) >= LONG);
console.log('loop frames', frames.length, 'long(>=' + LONG + 'ms)', long.length);
// 긴 프레임별: 시간을 가장 많이 쓴 "관심 함수"
const KEYS = ['drawHud', 'showCards', 'openNext', 'popText', 'updateText', 'createTexture2D', 'ArcWebGLRenderer', 'GraphicsWebGLRenderer', 'TextWebGLRenderer', 'ImageWebGLRenderer', 'TileSpriteWebGLRenderer', 'ParticleEmitterWebGLRenderer', 'collideObjects', 'playSfx', 'killEnemy', 'hitEnemy', 'updateEnemies', '(garbage collector)', 'playUltCutscene', 'ultLand', 'playUltSweep', 'videoToTexture', 'spawnEnemy', 'dropGem', 'collectGem', 'load', 'banner', 'toast', 'deathFx', 'Enemy', 'emit', 'decodeAudioData', 'play', 'flush', 'bufferSubData', 'texImage2D', 'update'];
const agg = new Map();
const perFrame = [];
for (const f of long) {
  const c = new Map();
  for (const st of f.samples) {
    const seen = new Set();
    for (const s of st) {
      const name = s.split(':')[0];
      if (!KEYS.includes(name) || seen.has(s)) continue;
      seen.add(s);
      c.set(s, (c.get(s) ?? 0) + 1);
    }
  }
  const top = [...c].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${Math.round((100 * v) / f.samples.length)}%`);
  perFrame.push([Math.round(durMs(f)), top.join(', ')]);
  for (const [k, v] of c) agg.set(k, (agg.get(k) ?? 0) + v / f.samples.length);
}
console.log('\n긴 프레임에서 함수 비중 합(프레임 수 단위):');
for (const [k, v] of [...agg].sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(v.toFixed(1).padStart(7), k);
console.log('\n가장 긴 프레임 25개:');
for (const [d, s] of perFrame.sort((a, b) => b[0] - a[0]).slice(0, 25)) console.log(String(d).padStart(5), s);
const all = frames.map(durMs).sort((a, b) => a - b);
console.log('\nframe ms p50', all[Math.floor(all.length / 2)]?.toFixed(1), 'p90', all[Math.floor(all.length * 0.9)]?.toFixed(1), 'p99', all[Math.floor(all.length * 0.99)]?.toFixed(1));
