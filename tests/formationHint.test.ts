import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// 두 파일 모두 Phaser를 불러서 테스트에서 직접 import하지 않고 글자로 읽음
const src = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

describe('편대 화면 자리 배율 안내', () => {
  it('옆 칸 % 글자(SUB_DMG_PCT)가 전투의 보조 피해 배율(DEF_TUNE.subDmg)과 같다', () => {
    const pct = Number(/export const SUB_DMG_PCT = (\d+);/.exec(src('scenes/FormationScene.ts'))?.[1]);
    const sub = Number(/\n\s*subDmg: ([\d.]+),/.exec(src('dev/defense.ts'))?.[1]);
    expect(pct).toBeGreaterThan(0);
    expect(pct).toBe(Math.round(sub * 100));
  });
});
