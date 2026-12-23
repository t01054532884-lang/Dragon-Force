import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { ch2Stage } from '../src/data/chapter2';
it.skipIf(!process.env.OUT)('roles(측정용)', () => {
  const out: Record<string, { final: string[]; mid: string[]; elite: string[] }[]> = { easy: [], hard: [] };
  for (const d of ['easy', 'hard'] as const) for (let n = 1; n <= 20; n++) {
    const r = { final: [] as string[], mid: [] as string[], elite: [] as string[] };
    for (const w of ch2Stage(n, d).waves) for (const b of w.bosses) (b.rank !== 'boss' ? r.elite : b.phase1Only ? r.mid : r.final).push(b.kind);
    out[d].push(r);
  }
  writeFileSync(process.env.OUT!, JSON.stringify(out));
});
