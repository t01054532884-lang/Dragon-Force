// 함수별 포함 시간(그 함수 아래에서 보낸 샘플 비율): node scripts/perf/inclusive.mjs x.cpuprofile [최소%]
import fs from 'node:fs';
const p = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const min = Number(process.argv[3] ?? 1);
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const parent = new Map();
for (const n of p.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
const lab = (n) => `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`;
const inc = new Map();
let busy = 0;
for (const s of p.samples) {
  const n0 = byId.get(s);
  const nm = n0.callFrame.functionName;
  if (nm === '(idle)' || nm === '(program)') continue;
  busy++;
  const seen = new Set();
  let cur = s;
  while (cur != null) {
    const k = lab(byId.get(cur));
    if (!seen.has(k)) {
      seen.add(k);
      inc.set(k, (inc.get(k) ?? 0) + 1);
    }
    cur = parent.get(cur);
  }
}
console.log('busy samples', busy, 'of', p.samples.length);
for (const [k, c] of [...inc].sort((a, b) => b[1] - a[1])) if ((100 * c) / busy >= min) console.log(((100 * c) / busy).toFixed(1).padStart(5), k);
