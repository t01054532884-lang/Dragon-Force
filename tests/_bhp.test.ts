import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { CH2_DIFF, CH2_EASY_BHP, CH2_HARD, CH2_HP_CURVE, DEFENSE_STAGE_TUNE, ch2Stage } from '../src/data/chapter2';
import { ENEMIES } from '../src/data/enemies';
import { STAGES, difficulty, earlyEase, pace, rankHpMult } from '../src/data/stages';
// defense.ts DEF_TUNE 값(바뀌면 같이): defenseHpMult 1.24 · defenseBossHpMult 1 · defenseMidHpMult 0.6 · defenseEliteHpMult 0.65 · keepEliteHp 0.7
const T = { hp: 1.24, boss: 1, mid: 0.6, elite: 0.65, keep: 0.7 };
it.skipIf(!process.env.OUT)('bhp(측정용: OUT=파일 경로를 줄 때만)', () => {
  const out: Record<string, { final: number; mid: number[]; elite: number[] }[]> = { easy: [], hard: [] };
  for (const d of ['easy', 'hard'] as const) for (let n = 1; n <= 20; n++) {
    const st = ch2Stage(n, d);
    const sid = st.stageId;
    const hpMult = difficulty(sid).hp * earlyEase(sid) * T.hp * CH2_HP_CURVE[n - 1] * CH2_DIFF[d].enemyHp * (d === 'hard' ? CH2_HARD.hp[n - 1] : 1);
    const tune = DEFENSE_STAGE_TUNE[n];
    const row = { final: 0, mid: [] as number[], elite: [] as number[] };
    for (const w of st.waves) for (const b of w.bosses) {
      const s = STAGES.find((x) => x.id === b.stageId)!;
      const keep = b.rank !== 'boss' && !!ENEMIES[b.kind]?.keep;
      const hp = ENEMIES[b.kind].hp * hpMult * rankHpMult(s, b.rank) * (b.rank === 'boss' ? pace(s.id).bossHp * (b.phase1Only ? T.mid : T.boss) : pace(s.id).eliteHp) * (b.hpMult ?? 1)
        * (b.rank !== 'boss' ? T.elite : 1) * (keep ? T.keep : 1) * (tune?.hp?.[b.kind] ?? 1);
      if (b.rank === 'boss' && !b.phase1Only) row.final = Math.max(row.final, hp);
      else if (b.rank === 'boss') row.mid.push(Math.round(hp));
      else row.elite.push(Math.round(hp));
    }
    row.final = Math.round(row.final);
    out[d].push(row);
  }
  writeFileSync(process.env.OUT!, JSON.stringify(out));
  console.log('ok', out.easy[0].final, out.easy[1].final, CH2_EASY_BHP[0]);
});
