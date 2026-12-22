import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** 12/23 병합: 챕터 2 원 공격은 띠 예고 갈래로 먼저 빠져나가서, 위험 지대 지속 피해(lingerHit)를 그 갈래에서도 불러야 함 */
describe('챕터 2 원 공격 띠 예고 갈래', () => {
  it('성벽 판정과 위험 지대 지속 피해를 모두 부른다', () => {
    const src = readFileSync('src/scenes/GameScene.ts', 'utf8');
    const from = src.indexOf('const own = this.defense?.circleWarn?.(act);');
    expect(from).toBeGreaterThan(0);
    const branch = src.slice(from, src.indexOf('const warn = this.add.circle', from));
    expect(branch).toContain('patternHit!(act, e, dmg)');
    expect(branch).toContain('lingerHit?.(act.x, dmg, e)');
  });
});
