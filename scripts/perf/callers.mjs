// 어떤 함수(자기 시간)가 어디서 불렸는지: node scripts/perf/callers.mjs x.cpuprofile texImage2D [깊이]
import fs from 'node:fs';
const p = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const name = process.argv[3];
const depth = Number(process.argv[4] ?? 8);
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const parent = new Map();
for (const n of p.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
const cnt = new Map();
for (const s of p.samples) cnt.set(s, (cnt.get(s) ?? 0) + 1);
const lab = (n) => `${n.callFrame.functionName || '(anon)'}:${n.callFrame.lineNumber + 1}`;
const agg = new Map();
let tot = 0;
for (const [id, c] of cnt) {
  const n = byId.get(id);
  if (n.callFrame.functionName !== name) continue;
  tot += c;
  const chain = [];
  let cur = parent.get(id);
  while (cur != null && chain.length < depth) {
    chain.push(lab(byId.get(cur)));
    cur = parent.get(cur);
  }
  const k = chain.join(' < ');
  agg.set(k, (agg.get(k) ?? 0) + c);
}
console.log(name, 'samples', tot, 'of', p.samples.length);
for (const [k, c] of [...agg].sort((a, b) => b[1] - a[1]).slice(0, 15)) console.log(c, k);
