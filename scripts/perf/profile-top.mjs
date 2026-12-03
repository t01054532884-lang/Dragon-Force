// CPU 프로파일·할당 샘플 상위 함수: node scripts/perf/profile-top.mjs x.cpuprofile [x.heapprofile]
import fs from 'node:fs';
const p = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const self = new Map();
const dt = p.timeDeltas;
const cnt = new Map();
for (const s of p.samples) cnt.set(s, (cnt.get(s) ?? 0) + 1);
const total = p.samples.length;
const agg = new Map();
for (const [id, c] of cnt) {
  const n = byId.get(id);
  const f = n.callFrame;
  const k = `${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.lineNumber + 1}`;
  agg.set(k, (agg.get(k) ?? 0) + c);
}
console.log('CPU self top (% of samples):');
for (const [k, c] of [...agg].sort((a, b) => b[1] - a[1]).slice(0, 45)) console.log((100 * c / total).toFixed(1).padStart(5), k);
if (process.argv[3]) {
  const h = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
  const a2 = new Map();
  const walk = (n) => {
    const f = n.callFrame;
    const k = `${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.lineNumber + 1}`;
    a2.set(k, (a2.get(k) ?? 0) + n.selfSize);
    n.children.forEach(walk);
  };
  walk(h.head);
  console.log('\nAlloc self top (MB sampled):');
  for (const [k, c] of [...a2].sort((a, b) => b[1] - a[1]).slice(0, 35)) console.log((c / 1048576).toFixed(1).padStart(7), k);
}
