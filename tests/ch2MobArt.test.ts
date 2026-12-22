/**
 * 챕터 2 몬스터 그림 읽기 목록(2팀 12/22, 관리자팀 요청): 쉬움·어려움 1~20단계에서 판에 나오는 몬스터 그림이 빠짐없이 읽히는지.
 * 1팀이 단계 조합(역할별 종류 · 엘리트 · 보스 · 상황 엘리트)을 바꿔도 이 테스트는 그대로 통과해야 한다
 * — 기대값을 조합 데이터에서 직접 모아 비교하므로 숫자를 적어 두지 않는다.
 */
import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: {} }));

import { CH2_DIFFS, bomberKind, ch2Stage } from '../src/data/chapter2';
import { ENEMIES, type EnemyKind } from '../src/data/enemies';
import { ART_FILES } from '../src/ui/art';
import { ch2MobArtKeys } from '../src/ui/ch2MobArt';

/** 판에 나올 수 있는 종류: 역할별 목록 + 웨이브의 엘리트·보스 + 상황 엘리트 + 자폭형 + 그 종류가 소환하는 것 */
function expectedKinds(n: number, diff: (typeof CH2_DIFFS)[number]): Set<string> {
  const st = ch2Stage(n, diff);
  const out = new Set<string>();
  const add = (k: string) => {
    if (out.has(k)) return;
    out.add(k);
    const def = ENEMIES[k as EnemyKind] as unknown as { summon?: { kind?: string }; patterns?: { t?: string; kind?: string }[] } | undefined;
    if (def?.summon?.kind) add(def.summon.kind);
    for (const p of def?.patterns ?? []) if (p.kind) add(p.kind);
  };
  for (const list of Object.values(st.kinds)) for (const k of list) add(k);
  for (const w of st.waves) {
    for (const b of w.bosses) add(b.kind);
    for (const s of w.sits ?? []) if (s.elite) add(s.elite.kind);
  }
  add(bomberKind(n));
  return out;
}

describe('챕터 2 몬스터 그림 읽기', () => {
  for (const diff of CH2_DIFFS) {
    it(`${diff} 1~20단계: 나오는 몬스터 그림이 모두 읽기 목록에 있음`, () => {
      for (let n = 1; n <= 20; n++) {
        const st = ch2Stage(n, diff);
        const keys = new Set(ch2MobArtKeys(st));
        keys.add(`art-${ENEMIES[bomberKind(n)].texture}`); // 자폭형은 DefenseMobs.preloadKeys가 따로 읽음
        const missing = [...expectedKinds(n, diff)]
          .filter((k) => ENEMIES[k as EnemyKind])
          .map((k) => `art-${ENEMIES[k as EnemyKind].texture}`)
          .filter((key) => ART_FILES[key] && !keys.has(key));
        expect(missing, `${diff} 2-${n}`).toEqual([]);
        expect(keys.size, `${diff} 2-${n} 읽을 그림 없음`).toBeGreaterThan(1);
      }
    });

    it(`${diff}: 조합에 있는 몬스터 종류는 모두 적 표에 있음`, () => {
      for (let n = 1; n <= 20; n++) {
        const unknown = [...expectedKinds(n, diff)].filter((k) => !ENEMIES[k as EnemyKind]);
        expect(unknown, `${diff} 2-${n}`).toEqual([]);
      }
    });
  }
});
