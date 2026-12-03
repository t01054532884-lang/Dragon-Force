// 특정 함수(포함) 아래에서 자기 시간이 많은 함수: node scripts/perf/under.mjs x.cpuprofile collideObjects:114885 [긴 프레임만 ms]
import fs from 'node:fs';
const p = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const target = process.argv[3];
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const parent = new Map();
for (const n of p.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
const lab = (n) => `${n.callFrame.functionName || '(anon)'}:${n.callFrame.lineNumber + 1}`;
const agg = new Map();
const agg2 = new Map();
let tot = 0;
for (const s of p.samples) {
  const st = [];
  let cur = s;
  while (cur != null) {
    st.push(lab(byId.get(cur)));
    cur = parent.get(cur);
  }
  const i = st.indexOf(target);
  if (i < 0) continue;
  tot++;
  agg.set(st[0], (agg.get(st[0]) ?? 0) + 1);
  // target 바로 아래 2~4단계 경로
  const path = st.slice(Math.max(0, i - 4), i).reverse().join(' > ');
  agg2.set(path, (agg2.get(path) ?? 0) + 1);
}
console.log(target, 'samples', tot);
for (const [k, c] of [...agg].sort((a, b) => b[1] - a[1]).slice(0, 20)) console.log(((100 * c) / tot).toFixed(1).padStart(5), k);
console.log('-- paths');
for (const [k, c] of [...agg2].sort((a, b) => b[1] - a[1]).slice(0, 20)) console.log(((100 * c) / tot).toFixed(1).padStart(5), k);
